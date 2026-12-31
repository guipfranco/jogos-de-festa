# Robustez

Revisão de 31/12/2026, nos dezesseis jogos, só no servidor local. **Veredito:** as regras dos jogos aguentam a festa. Nenhum jogo travou, vazou segredo, perdeu ponto ou deixou entrar HTML. Os problemas estão na conexão do celular (`public/sala.js`), no aviso de quem sumiu (`worker.js`) e em dois campos de texto (Duelo e Lorota).

Contagem: 1 Trava, 6 Atrapalha, 6 Detalhe.

## Como foi provado
Roteiros próprios em `C:\Users\guilh\AppData\Local\Temp\claude\831a6479dbf102b5\55f2f6ab-aafe-5035-aa2e-0b0868db5c54\scratchpad\rob\` (pasta temporária, some com a limpeza do Windows).

| Roteiro | O que faz |
|---|---|
| `macaco.mjs` | 28 partidas por jogo com jogadas válidas, lixo, HTML, `__proto__`, saídas, pausas e prazos. Depois de cada evento que muda a sala, desenha as telas de todos e compara com uma cópia regravada do estado. |
| `segredo.mjs` | 14 partidas por jogo. Em cada etapa, troca só o que a pessoa (ou o telão) não pode saber e exige que o aparelho receba exatamente o mesmo. |
| `saidas.mjs` | Tira cada pessoa em cada etapa, com e sem pausa, até abaixo do mínimo. Numa parte sorteada dos casos, joga até o fim sem usar "Seguir". |
| `duplo.mjs` | Repete cada toque aceito, da mesma pessoa e de outra. |
| `rede.mjs` | `local.js` de verdade: todos caem e voltam em 60 etapas, quem criou some e outro assume, toques simultâneos, lixo no corpo e no WebSocket. |
| `cf.mjs`, `cfjogos.mjs`, `cfborda.mjs` | O `worker.js` real dentro de uma imitação do Durable Object, dormindo e acordando entre os eventos. Não é a Cloudflare. |
| `nav.mjs`, `nav2.mjs` | Edge de verdade, por `comSala`, com um intermediário que corta a rede. |

## Base (vale para todos os jogos)

### Trava
**1. Conexão que morre sem aviso congela a tela por mais de um minuto.** `public/sala.js:55-62`
- Prova (`nav2.mjs`, D): Impostor, conexão antiga muda, rede nova funcionando. Toquei "Já vi e escondi": o servidor aceitou, a tela não mudou e não houve aviso. Só andou depois de **103 s**. O celular só desconfia após 35 s sem resposta (conferindo a cada 15 s); aí chama `w.close()` e espera o navegador confirmar, o que no Edge levou mais 60 s.
- Devia: voltar em poucos segundos. Enquanto isso a pessoa não sabe que é a vez dela, e a mesa espera. Recarregar a página resolve, mas nada diz isso.
- Ressalva: medido no Edge do PC. Um celular que percebe a troca de rede pode fechar a conexão antes; não testei em aparelho.
- Correção: ao desistir, chamar `liga()` na hora, sem esperar o `onclose`; ao voltar para a página e depois de cada ação aceita, exigir sinal em uns 3 s.

### Atrapalha
**2. Quem some sem fechar a conexão continua aparecendo como presente.** `worker.js:4, 59, 108`
- Prova (`cfborda.mjs`, 2): Top Ten, o celular de quem criou emudece. Em 10 minutos, nenhum aviso novo aos outros, que continuam vendo a pessoa conectada. "Assumir a sala" só apareceu quando alguém recarregou a página. A regra dos 50 s existe, mas só é conferida quando outra coisa acontece.
- Se só faltava essa pessoa e a etapa não tem prazo, ninguém descobre por quê, e "Seguir" é só de quem criou. No `local.js` é igual ou pior: não há regra de sinal.
- Ressalva: simulado. A Cloudflare acaba derrubando a conexão morta; não medi em quanto tempo.
- Correção: marcar um alarme para `SEM_SINAL` depois do último aviso e avisar de novo se alguém sumiu.

**3. O celular pode ficar com duas conexões, e a sala recusa a partir de 80.** `public/sala.js:60, 62`, `worker.js:132`
- Prova (`nav2.mjs`, C): com 80 ms de atraso, cair e desbloquear a tela deixou **6 conexões para 3 celulares**. Não passou disso em quatro repetições: a sobra morre na queda seguinte. O `onclose` e o `visibilitychange` religam cada um por si.
- Prova (`cfborda.mjs`, 3, simulado): com 10 pessoas, 70 conexões mortas ainda não percebidas bastam para a sala recusar todo mundo com "A sala está cheia". Um aparelho só, sem entrar na sala, também enche. O celular recusado tenta de novo a cada segundo, sem aviso (isto só li).
- Correção: fechar a conexão anterior em `liga()`; no servidor, ao entrar uma conexão com o mesmo token, fechar as antigas dela.

**4. Toque sem rede não dá sinal nenhum.** `public/sala.js:9`
- Prova (`nav.mjs`, H): rede muda, toquei em "Começar" e em 12 s não apareceu aviso. O `fetch` não tem limite de tempo e, enquanto espera, o mesmo botão é ignorado calado.
- Correção: `AbortSignal.timeout(8000)` no `fetch`, com o aviso "Sem conexão" que já existe.

**5. No fim da partida não dá para tirar ninguém, e "Jogar de novo" pode ser recusado.** `public/sala.js:67`, `nucleo.js:70`
- Prova (`nav.mjs`, G): Fileira com 5, uma sexta pessoa entra no meio para assistir. No fim, "Jogar de novo" responde "Este jogo vai até 5 pessoas." e o menu não tem "Tirar". A saída é "Trocar de jogo" e escolher o mesmo, o que ninguém adivinha. Pelo mesmo motivo, quem já foi embora entra na partida seguinte.
- Correção: mostrar "Tirar" e "Voltar para a sala" no menu também no fim.

### Detalhe
- **`local.js` devolve 500 onde o `worker.js` diz "Mensagem inválida"** (corpo `null` ou JSON quebrado). A sala segue.
- **Objeto com `toString` falso dá 500** em `texto()`, `Number()` e `+m.x` (Impostor, Duelo, Uma Dica, Espiões, Fatos, nome ao entrar). Só atinge quem mandou, e o estado não muda.
- **Dois nomes sem letra latina são "iguais"**: com "😀" na sala, "李" é recusado, porque `normal()` devolve vazio para os dois.
- **O limite de 10 salas por minuto conta tentativas inválidas**: dez cliques com nome vazio, feitos fora da página, bloqueiam o Wi-Fi inteiro por um minuto. Entrar em sala não tem limite: 15 pessoas do mesmo IP entraram sem problema.

## Jogos

**Duelo:** regras boas, um defeito na tela.
- **Atrapalha 6. A resposta da partida anterior volta escrita.** `public/jogos/duelo/telas.js:10, 49-50`; `jogos/duelo/regras.js:72`. Prova (`nav.mjs`, A): respondi "RESPOSTA DA PARTIDA UM", acabei a partida, "Jogar de novo": o campo abriu com esse texto em outra frase. O rascunho é guardado por número da frase, que recomeça do 1. Se a pessoa não notar, o envio automático do fim do tempo manda o texto velho (esta parte só li). Correção: apagar o rascunho ao enviar ou pôr a partida na chave.

**Lorota:** regras boas, perde texto.
- **Atrapalha 7. Acabou o tempo, a mentira digitada some.** `public/jogos/lorota/telas.js:13`. Prova (`nav2.mjs`, B): texto no campo sem tocar em "Mandar", tempo de 45 s; as opções vieram sem ele. Duelo, Uma Dica, Sintonia, Fatos e Rabisco têm envio automático; aqui não há. Correção: o mesmo envio 1 s antes do fim.
- Detalhe: "Essa é a verdade!" aparece quantas vezes a pessoa tentar, então quem insiste descobre a resposta e ainda vota nela.

**Crime:** bom. Detalhe: "Seguir" na conversa liga e desliga, então um segundo toque depois de a tela mudar desfaz o voto (`duplo.mjs`).

**Espiões:** bom. Quem assume as dicas no meio só recebe o mapa depois de tocar em "Ver o mapa".

**Impostor, Uma Dica, Termômetro, Fileira, Rabisco, Sintonia, Fogos, Fios, Top Ten, Mind, Fatos e Camelo:** bons, sem achado próprio. Rabisco é o que melhor trata o fim do tempo: dá 4 s extras e insiste no envio.

## Os seis pontos pedidos
1. **Queda e volta:** a pessoa volta no mesmo lugar em todas as etapas testadas, também com todos fora. Quem criou some e outro assume. O que falha é perceber a queda (1 a 4).
2. **Simultâneo:** nenhum toque repetido contou duas vezes. Os que mudam de novo são botões de ligar e desligar (Espiões e Crime). Resposta 1 ms antes do prazo vale; no instante do prazo, a etapa vira e o toque é recusado sem mensagem.
3. **Dados estranhos:** nada derrubou a sala, mudou o estado depois de recusado, nem virou HTML.
4. **Segredo:** nenhuma diferença nas etapas com segredo, para jogador, telão e quem assiste. Também não achei dedução por ordem, tamanho ou id.
5. **Saídas e pausa:** nenhuma etapa travou. Abaixo do mínimo a sala volta ao começo e zera os pontos, sem dizer por quê.
6. **`worker.js` e `local.js`:** ver abaixo.

## Só apareceria na Cloudflare
| Assunto | Situação |
|---|---|
| Dormir e acordar | Mesmo resultado nos dezesseis jogos (simulado). |
| Tamanho do estado | Maior caso: Rabisco com 12 e desenhos no limite, **506 KB**. Cabe em 2 MB, não caberia em 128 KB. A classe é criada com SQLite (`new_sqlite_classes`), cujo limite é 2 MB. Os outros ficam abaixo de 7 KB. |
| Alarmes | Os prazos vencem com a sala dormindo (simulado). |
| Sala abandonada | Apagada 6 h depois da última mudança, não da última visita: voltar às 5h50 sem tocar em nada não renova. Com gente conectada, continua (simulado). |
| Queda avisada | A Cloudflare espera 3 s para mostrar; o local mostra na hora. |
| Cota diária | Cada ação é uma gravação. No Termômetro "juntos", arrastar manda até uns 6 movimentos por segundo por pessoa. Só li; vale olhar o consumo depois de uma noite. |

## O que não verifiquei
- Celular de verdade (iPhone e Android): bloqueio de tela, troca de Wi-Fi para 4G, abas em segundo plano.
- A Cloudflare de verdade: tempo para derrubar conexão morta, limite por IP e cotas.
- Arrastar com o dedo durante uma queda (Termômetro, Rabisco, Fileira): os robôs usam as mesmas ações, não o gesto.
- Quem perde o acesso salvo (outro navegador, celular trocado) não retoma o lugar: entra com outro nome e espera a próxima partida. Li no código, não testei.
