# Revisão de interface: os dezesseis jogos

Feita pelas fotos, celular e telão, em 31/12/2026. Os nomes entre parênteses são arquivos de `fotos/<id>/`. As fotos `23` a `40` do Impostor e `13` a `20` do Termômetro são da pasta antiga, `E:\repos\jogos-de-festa\fotos\`. Contraste e medidas em px saíram das cores e tamanhos do CSS, por conta, não de aparelho. Quando um achado veio só do código, está dito.

Gravidade: **[T]** trava, **[A]** atrapalha, **[D]** detalhe. Segredo grande na tela entrou como [A], e não [T], porque o jogo não o entrega: depende de o vizinho olhar.

No geral, a base é boa: uma frase por tela, botão principal embaixo, ninguém fica sem saber o que espera. O que falta é quase sempre o mesmo: o momento forte (vitória, erro, revelação) tem o peso de um título qualquer, e o telão é um celular ampliado com metade vazia.

## Conjunto e base

Resolvem-se uma vez, em `public/base.css` e `public/sala.js`.

- **[A] B1. O fim não comemora.** O fim padrão é "Fim de jogo" e uma lista, sem dizer quem ganhou (duelo `11-fim`, `11-fim-telao`; impostor `21-fim`; lorota `6-fim`). Outros já dizem "Beto ganhou" (sintonia, camelo). Correção: em `fim()`, título "Fulano ganhou" ("Fulano e Beltrana empataram"), num bloco cheio na cor da pessoa, com os pontos; lista a partir do segundo, com a posição. No telão, o bloco ocupa a metade de cima. Jogo de grupo segue com `telas.fim` próprio.
- **[A] B2. "Sua vez" quase igual a "Vez de Beto".** Muda uma linha de título (camelo `02-vez` e `02-espera-inteira`; fileira `06-comeca` e `09-espera`). Quem estava conversando não nota. Correção: quando `V.d.vez===V.eu`, a base põe uma classe `minha` no `main`, e o topo vira uma faixa cheia em `--j`, com texto branco. Todas as cores de jogo dão pelo menos 5,4:1 com branco.
- **[A] B3. A vibração da base só dispara quando muda a etapa**, não quando a vez passa dentro dela (`sala.js`, linha 51; lido no código). Oito jogos chamam a vibração por conta própria; os outros oito não. Correção: guardar a vez anterior na base e vibrar quando ela virar a minha. Depois, tirar as cópias dos jogos para não vibrar duas vezes.
- **[A] B4. Segredo tratado de cinco jeitos.** Impostor e Quem Foi? escondem atrás de um toque; Sem Combinar, Escala da Vergonha, Termômetro (dono da dica), Uma Dica e Espiões deixam aberto. Correção: um componente `h.segredo(html)`, "Toque para ver", que se fecha sozinho em 4 s, ao rolar e ao tocar em outra coisa. Exceção: Sem Combinar, em que esconder atrapalharia a jogada; lá basta diminuir.
- **[A] B5. O aviso preto cobre nome do jogo, relógio e Menu por 4 s**, e às vezes repete o que o cartão logo abaixo já diz (crime `15-errado`, `18-fim`, `27-testemunha`). Correção: `#aviso{inset:60px 16px auto}`, abaixo do topo, e o Quem Foi? deixa de mandar aviso quando já há cartão com carimbo.
- **[A] B6. Telão colado no alto, com 40 a 80% vazio** (umadica `03-telao`, `06-telao`; mind `06-telao`; termometro `12-juntos-fim-telao`; duelo escrever; fogos `03-telao`). Correção: em `main.telao`, o miolo depois do topo centralizado na altura (`margin-block:auto`), e título de 3em quando a tela só tem título, frase e gente. Vale também um piso: nada abaixo de 2,5% da altura (18 px em 720).
- **[A] B7. Botão desabilitado ilegível: 2,0 a 2,7:1**, e muitos deles carregam a instrução: "Toque num espaço da fila" (fatos), "Faltam 3 pessoas" (topten), "Já vi e escondi" (impostor). Correção: `button:disabled{opacity:1;background:#e4e6e9;border-color:transparent;color:var(--cinza)}`, que dá 5,0:1. Conferir os jogos que têm regra própria (fogos `button.op`).
- **[A] B8. "Tirar Fulano" fica no menu entre "Seguir" e "Encerrar"**, em links empilhados, para quem criou a sala (umadica `12-menu`, fileira `25-menu`). Pelo código, o toque tira na hora; não testei. Correção: um botão só, "Tirar alguém", que abre a lista e pergunta "Tirar Beto?".
- **[D] B9. Placar de cada jeito.** Sem ganho da rodada no Duelo (`07-placar`), "+5" colado ao nome no Lorota, coluna cinza no Impostor, tabela na Fileira. Correção: `h.ranking(ganhos)` com três colunas fixas: nome, "+3" na cor do jogo, total em negrito.
- **[D] B10. A espera tem quatro formas:** "Faltam:" só com quem falta (impostor), "Falta 1 pessoa." (fatos), "Esperando quem falta" (lorota), nomes tracejados (os demais). Correção: em todos, "Faltam 2 pessoas" e `h.gente` com todos, cheio para quem foi e tracejado para quem falta. O tracejado funciona bem e não depende de cor.
- **[D] B11. O mesmo gesto com nomes diferentes.** Mandar texto é "Enviar", "Mandar", "Responder" ou "Entregar"; avançar é "Continuar", "Próxima" ou "Próximo duelo", ora cheio, ora contornado; "Voltar" é botão no Fogos e link nos outros. Correção: "Enviar" para texto; para avançar, o destino ("Próxima rodada", "Ver o placar"), sempre cheio e embaixo; voltar sempre link. Manter os verbos que são do jogo ("Baixar", "Travar", "Soltar").
- **[D] B12. "Esperando quem criou a sala." no pé do telão no fim** (umadica `14-telao`, termometro `12-juntos-fim-telao`) não serve a ninguém. Correção: trocar por "<Nome> pode começar outra" ou tirar.

Contraste do resto: cinza da base sobre o fundo dá 5,9:1, bom. Cor nunca é a única pista nos jogos em que importa (camelo, fogos, espiões, fios usam forma ou símbolo). Não há modo escuro; o fundo claro é bem visível no escuro, mas é forte. Não é urgente.

**Personalidade.** Têm cara própria: Jegue na Frente, Telefone Rabiscado, Quem Foi?, Fogos às Cegas, Fileira, Termômetro, Espiões, Pensei Igual e, em parte, Apagão e Quanto de Você. São a mesma tela branca com outro tom de botão: Duelo, Impostor, Lorota e, em parte, Uma Dica e Sem Combinar. Não é preciso ilustrar: basta um objeto por jogo, como o termômetro é no Termômetro.

## Jegue na Frente (camelo)

Um dos melhores: a pista e os jegues são o jogo, e dá para entender sem ler.

- **[A] C1.** O resultado do dado é uma frase média sob "Vez de Dani" (`06-rolou`), embora seja o que todos querem ver. Correção: por uns 2 s, o título passa a ser o acontecido, "Azul andou 3", com o dado grande.
- **[A] C2.** No telão, 30 a 40% de baixo fica vazio com a pista pequena (`02-telao`, `07-telao`, `08-telao`). Correção: a pista ocupa a altura que sobra; apostas numa faixa embaixo.
- **[D] C3.** Letra miúda: 11 e 13 px no celular, detalhes do fim no telão (`16-telao-fim`). Correção: piso de 14 px, e no fim só vencedor e três números por pessoa.

## Quem Foi? (crime)

Muita personalidade, e o carimbo de ERRADO é ótimo. Sofre com quantidade.

- **[A] R1.** "Foi você" segue aberto em letra grande enquanto se escolhem as cartas, que ficam em cor cheia (`05-papel-culpa`, `07-escolhido`). Quem demora olhando o papel aberto se entrega. Correção: fechar o papel ao tocar a primeira carta.
- **[A] R2.** No telão com doze pessoas, as cartas ficam com cerca de 14 px em 720 (`21-doze-telao`). Numa TV de 43 polegadas a 3 m, é o limite de quem enxerga bem. Há espaço sobrando em cada quadro. Correção: usar a faixa vazia no pé de cada quadro, aumentar a letra das cartas para 2,6% da altura e mostrar das pistas só a opção marcada, como no celular.
- **[A] R3.** "Acusar" é o botão cheio desde que o perito ainda marca pistas (`10-pistas`), e a tentativa é uma só. Há tela de confirmação, então não trava. Correção: contornado durante as pistas; cheio só na conversa.
- **[A] R4.** No fim, o telão deixa metade vazia e o culpado aparece sem impacto (`19-fim-telao`). Correção: "Foi o Caio" gigante, com arma e vestígio como cartas grandes, e o resto embaixo.
- **[D] R5.** Rótulo das pistas no celular com 12 px (`15-errado`). Correção: 14 px.

## Duelo (duelo)

Funciona, mas é o mais genérico, justo no jogo que vive de aplauso.

- **[A] D1.** A revelação solta autor, votos e pontos de uma vez, numa caixa lilás clara, com autor e pontos pequenos (`06-revelar-1-telao`). Correção: três tempos de 1 s cada: votos caindo em cada lado; a vencedora vira bloco cheio em `--j`; autor em letra de título com "+pontos".
- **[A] D2.** Não parece duelo: duas caixas brancas iguais. Correção: no telão, a tela dividida ao meio, uma resposta de cada lado, letra que enche a metade.
- **[A] D3.** Na final com doze, o celular de 360 px rola 1338 px para votar e 2009 px para ver o resultado, de 640 visíveis (`14-doze-final-votar-360`, `15-doze-final-revelar-360`); o telão passa da tela, 745 de 720 (`15-doze-final-revelar-telao`). Correção: respostas em lista compacta; no resultado, as três primeiras grandes e "ver todas".
- **[D] D4.** O telão durante a escrita é um título e metade vazia. Correção: resolvida por B6.

## Espiões (espioes)

Sólido: padrão além da cor, confirmação com o nome da palavra, telão claro.

- **[A] E1.** Para dar a dica é preciso rolar até o número e o botão (`dica`, `dica-16`: 816 px de altura em 640). Correção: palavra, número e "Dar a dica" num rodapé fixo, com o mapa rolando atrás.
- **[A] E2.** O mapa secreto fica aberto na tela do espião enquanto o time escolhe ao lado dele (`palpite-mapa`). Correção: fora da hora de dar a dica, mapa atrás de "Ver o mapa".
- **[A] E3.** Acerto e armadilha não têm momento no telão (`fim-telao`). Correção: a palavra tocada cresce por 1,5 s na cor revelada; armadilha enche a tela.
- **[D] E4.** Palavras em fonte condensada pequena no celular. Correção: em 360 px, trocar a grade de cinco colunas por quatro quando couber na altura.

## Quanto de Você (fatos)

Bem pensado, e a abertura seta por seta tem suspense de verdade.

- **[A] F1.** Na hora de escolher o lugar, a própria resposta some até tocar num espaço (`06-escolher-1`), e quem espera a vê (`07-espera-1`). Correção: logo sob a pergunta, "Sua resposta: 3 anos".
- **[A] F2.** Os espaços são faixas tracejadas de 10 px que parecem divisória (`10-ajuste-dono`). O alvo real tem 46 px, está certo; falta parecer alvo. Correção: enquanto nada foi escolhido, um "+" centralizado de 24 px em cada faixa.
- **[D] F3.** "5 pontos de 8" e "Total do grupo: 5 de 8" dizem o mesmo na primeira pergunta (`18-resultado`). Correção: total só da segunda em diante.
- **[D] F4.** Lista miúda no fim do telão, 0,62em (`22-fim-telao`). Correção: 0,8em e só as cinco últimas.

## Fileira (fileira)

Bonito e com resposta imediata ("Esse serve"). As bandeirinhas são a cara do jogo.

- **[A] L1.** Quando nada vence, o botão grande de baixo é "Baixar", apagado, e a única saída é um "Pegar" pequeno no meio (`15-nada-vence`, `16-mao-comprida`, `12-responder-360`). A bandeira inteira é tocável, 60 por mais de 85 px, mas não parece. Correção: nesse caso, trocar "Baixar" por dois botões grandes, "Pegar o 6 da esquerda" e "Pegar o 6 da direita".
- **[D] L2.** Bandeira e argola sem legenda com três ou mais pessoas (`06-comeca`); a dupla tem (`27-dupla`). Correção: uma linha de legenda na primeira rodada.
- **[D] L3.** O telão usa pouco do espaço (`10-telao`). Correção: a mesa ocupa 55% da altura, não 41%.

## Apagão (fios)

A ideia do prédio que se apaga é ótima, mas o quadro é denso e o momento é pequeno.

- **[A] A1.** Muita coisa de uma vez para quem joga pela primeira vez: janelas, régua de números, legenda, fileiras, ponto, ferramentas (`vez`). Correção: na vez da pessoa, a régua e a legenda recolhem para uma linha, "Ver o quadro", e sobem as fileiras.
- **[A] A2.** Errar não pesa no telão (`errou-telao`), e o prédio do fim é pequeno e cortado (`fim-telao`, `fim-apagao`). Correção: o prédio vira o fundo do telão inteiro; cada erro apaga uma janela grande; no fim, tudo acende ou tudo escurece.
- **[D] A3.** Fios de 21 a 23 px de largura (`vez`). O primeiro toque abre a fileira grande, com 46 px, então dá para jogar. Correção: a fileira inteira com moldura de botão, para deixar claro que se toca nela primeiro, e o título "toque numa fileira".
- **[D] A4.** O nome do jogo é igual ao título da derrota, e "ímp" vem abreviado com 10 px. Correção: derrota "Ficou tudo escuro"; "ímpar" por extenso na fileira aberta.

## Fogos às Cegas (fogos)

Personalidade forte e o céu do final é o melhor fim em grupo. O meio é contido demais.

- **[A] G1.** Soltar a carta certa vira uma linha cinza, "Dani soltou" (`08-soltou`, `08-telao`). Correção: no telão, o fogo daquela cor abre grande por 1,5 s; no celular, a linha ganha o tamanho de título.
- **[A] G2.** Soltar e Descartar lado a lado, sem volta e com o mesmo tamanho (`08-consulta`). Correção: empilhar, Soltar cheio em cima e Descartar abaixo, com 16 px entre eles; o botão diz a carta, "Soltar a carta 1".
- **[A] G3.** Telão 40% vazio, com uma legenda miúda e permanente (`03-telao`). Correção: colunas até o pé da tela; legenda só até a primeira carta.
- **[D] G4.** Os erros são "×××" cinza fraco (`08-consulta`), e cartas fora da dica caem para 1,8:1. Correção: três rojões, cheios ou riscados; opacidade mínima de 0,5.

## Impostor (impostor)

O melhor tratamento de segredo da casa, e a revelação mais apagada.

- **[A] I1.** "Zé é o impostor" tem o mesmo tamanho e a mesma cor de "Fulano começa" (`12-revelacao`, `13-revelacao-telao`). É o ápice do jogo. Correção: "O impostor era…" por 2 s, sozinho no centro, e então o nome enchendo a tela sobre a cor do jogo.
- **[A] I2.** "Já vi e escondi" fica apagado sem dizer o porquê. Correção: enquanto a palavra está à vista, o botão diz "Esconda a palavra primeiro"; ou tocar em esconder já conta como visto e o botão some.
- **[A] I3.** Uma combinação inválida de impostores é aceita e só recusada em "Começar" (`22-dois-recusa`). Correção: apagar a opção com "a partir de 5 pessoas".
- **[D] I4.** Metade da tela vazia durante a conversa, sem nada do jogo. Correção: a pessoa da vez em letra gigante, no celular e no telão.

## Lorota (lorota)

Texto ótimo, tela genérica, e a revelação joga fora o suspense.

- **[A] O1.** A mentira aparece com autor, enganados e pontos juntos (`3-mentira-1-telao`). Correção: primeiro a frase e quem caiu; 1,5 s depois, "É mentira de Beto" num carimbo grande.
- **[A] O2.** A verdade é uma caixa contornada, quase igual às mentiras (`4-verdade-0-telao`). Correção: cartão cheio em `--j`, texto branco, "A verdade" em letra de título.
- **[A] O3.** Um toque só escolhe e não tem volta, com até onze botões a 6 px um do outro (`2-escolher`). Correção: tocar marca; um botão no pé confirma, "É esta". Ou deixar mudar até todos responderem.
- **[D] O4.** "A lorota que mais enganou" é o melhor do fim e fica abaixo dos botões no celular (`6-fim`). Correção: subir para logo depois do vencedor.

## Sem Combinar (mind)

O telão da pilha é excelente, e o toque é grande e claro. O problema é o tamanho do segredo.

- **[A] M1.** A carta tem 120 px de letra (`04-jogo`; 96 px em `12-oito`), num jogo em que mostrar é proibido. O vizinho lê sem querer. Correção: 52 px, no canto de cima do botão; o botão fica do mesmo tamanho.
- **[A] M2.** A vitória no telão divide a tela com uma caixa vermelha, "Menos uma vida" (`19-telao`). Parece derrota. Correção: no fim, só o resultado; a última jogada vira uma linha.
- **[A] M3.** "Fase completa" é um título com 80% de tela vazia (`06-passou`, `06-telao`). Correção: bloco cheio em `--j` com "Fase 3" enorme e as vidas.

## Telefone Rabiscado (rabisco)

O melhor. O caderno redesenhado ao vivo no telão, página a página, é o que um jogo de festa deve ser.

- **[A] P1.** No fim, os desenhos ficam pequenos no telão (`20-fim-telao`), e é a hora de rir de novo. Correção: um desenho por vez, grande, trocando a cada 4 s.
- **[D] P2.** Em 360 px, o topo quebra em duas linhas com o relógio (`05-desenhar`, `16-voto`). Correção: durante o desenho, só o código da sala no topo.
- **[D] P3.** "Entregar desenho" não tem volta e fica perto das ferramentas; a paleta encosta na borda (`06-desenhar-frase`). Correção: 16 px de respiro, e "Voltar a desenhar" enquanto alguém faltar.

## Pensei Igual (sintonia)

Muito bom: "Pensaram igual!" em cor cheia, no celular e no telão, é o modelo de revelação da casa.

- **[A] S1.** Letra pequena no telão de conferir quando a grade enche (`20-telao-conferir-cheio`). Correção: mostrar só a casa em conferência, grande, com a grade em miniatura ao lado.
- **[D] S2.** Palavras de 12 a 14 px na grade do celular (`04-teclado`). Correção: a casa escolhida mostra a palavra por inteiro no campo de cima, que já existe; na grade, mínimo de 14 px em duas linhas.

## Termômetro (termometro)

Muito bom: um objeto só, grande, que é ao mesmo tempo controle, resultado e identidade.

- **[A] T1.** Quem deu a dica fica com as faixas do alvo abertas enquanto os outros procuram ao lado (`06-juntos-dono`). Correção: faixas atrás de "Toque para ver".
- **[A] T2.** O fim abandona o termômetro: número e frase num telão vazio (`11-juntos-fim`, `12-juntos-fim-telao`). Correção: o termômetro sobe até a proporção de pontos, com a frase ao lado.
- **[D] T3.** "Travar" começa apagado sem dizer que é preciso arrastar (`14-cada-palpite`). Correção: "Arraste para marcar" até o primeiro movimento.
- **[D] T4.** Com quinze pessoas, os nomes na revelação do celular são miúdos (`19-cada-revela-360`). Correção: destacar o meu e os que fizeram 4; o resto só com a seta, já que a lista vem abaixo.

## Escala da Vergonha (topten)

Bom suspense ao virar cartas ("Sua vez. Mostre o número"). O segredo é que está exposto.

- **[A] N1.** O número secreto aparece três vezes: gigante (96 px), aceso na régua e em "nível 9" (`04-falar`), e continua na régua durante a espera (`05-falou`, `09-ordenar-espera`). Correção: "Toque para ver", uma vez só, e régua sem marca depois de "Já falei".
- **[A] N2.** Quando alguém quebra a ordem, o título já passou para "Agora, Fulano" e o erro é um "menor que o anterior" miúdo (`15-erro`, `15-telao-erro`). Correção: por 2 s, o título é "Beto estava fora de ordem" e a vida perdida pisca em tamanho grande.
- **[D] N3.** "Já falei" fica por cima da lista de nomes com muita gente (`04-falar`). Correção: nesta tela, "Faltam 7 pessoas" no lugar da lista.

## Uma Dica (umadica)

Claro e bem escrito; cada tela diz uma coisa só. Falta presença no telão.

- **[A] U1.** A palavra fica em letra grande no celular de todos enquanto quem adivinha está ao lado, inclusive depois de já não ser preciso (`05-enviada`, `07-outros`). O aviso "Não olhe para o celular dos outros" admite o problema. Correção: depois de enviar, palavra atrás de "Toque para ver".
- **[A] U2.** O telão não mostra as dicas chegando nem sumindo, que é a graça (`03-telao`, `06-telao`). Correção: um cartão virado por pessoa ao enviar; na conferência, os anulados caem, ainda sem mostrar o texto, porque quem adivinha vê a TV.
- **[D] U3.** "Duda acertou" e "Não foi dessa vez" têm o mesmo peso (`09-valeu`, `08-errou`). Correção: no acerto, o cartão da palavra fica cheio em `--j`.

## O que não consegui verificar

- Nada foi visto em celular de verdade, com polegar, no escuro ou em TV a 3 m. Avaliei por foto e por medida.
- Movimento: as fotos são paradas. Onde o CSS tem animação (fatos, fios, fogos, rabisco, sintonia, termometro, topten), o momento pode ser melhor do que descrevo. Nos outros nove não achei `@keyframes`, mas pode haver movimento por código, como o jegue andando no telão.
- Impostor com quinze pessoas e em um celular só, e Termômetro no modo "cada um": só nas fotos antigas.
- Roteiros de foto que falham hoje: `testes/impostor.foto.mjs` (linha 36, duas vezes: espera um erro 400 que `navegador.mjs` já filtra) e `testes/termometro.foto.mjs` (tempo esgotado depois da foto 12). `testes/rabisco.foto.mjs` falhou uma vez e passou na seguinte.
- As fotos do Apagão ainda mostram o nome antigo, Gambiarra.

## As dez mudanças de maior efeito, em ordem

1. **Fim com vencedor** na base: "Fulano ganhou" em bloco cheio na cor da pessoa, telão cheio (B1). Uma mudança, melhora todos os jogos com placar por pessoa.
2. **Revelação em dois tempos** em Impostor, Duelo e Lorota: primeiro o fato, 1 a 2 s depois quem e quanto, enchendo a tela. O modelo já existe no Pensei Igual (I1, D1, O1, O2).
3. **Segredo que se esconde sozinho**, um componente só, para Escala da Vergonha, Termômetro, Uma Dica, Espiões e Quem Foi?; e carta menor no Sem Combinar (B4, N1, T1, U1, E2, R1, M1).
4. **"Sua vez" impossível de não ver**: faixa cheia no topo e vibração sempre que a vez virar (B2, B3).
5. **Telão que ocupa a TV**: miolo centralizado na altura, título maior, piso de 2,5% da altura (B6, R2, C2, G3).
6. **O acontecimento vira título por 2 s**: dado do Jegue, fogo solto, erro na Escala, armadilha nos Espiões, janela que apaga no Apagão (C1, G1, N2, E3, A2).
7. **Botão desabilitado legível**, de 2:1 para 5:1, sempre dizendo o que falta (B7, I2, T3).
8. **O botão grande é sempre a ação possível**: "Pegar" na Fileira, dica dos Espiões num rodapé fixo, "Acusar" contornado até a conversa (L1, E1, R3).
9. **Ação sem volta protegida**: confirmar a escolha no Lorota, separar Soltar e Descartar, "Tirar alguém" com pergunta (O3, G2, B8).
10. **Aviso preto abaixo do topo**, sem repetir o cartão (B5).

## Melhores e piores

**Melhores**
1. **Telefone Rabiscado**: o telão é o espetáculo, com desenho refeito ao vivo e suspense a cada página.
2. **Jegue na Frente**: a pista explica o jogo sozinha, com símbolo além da cor e muito humor sem enfeite.
3. **Pensei Igual**: a melhor revelação da casa e estado sempre claro. O Termômetro vem logo atrás.

**Piores**
1. **Duelo**: sem cara própria, revelação despejada de uma vez, fim sem vencedor e final com doze que rola três telas.
2. **Impostor**: o ápice do jogo é um título comum, com metade da tela vazia em volta; o fim é uma lista crua.
3. **Lorota**: o texto é ótimo, mas a verdade parece mais uma mentira, o suspense se perde e um toque errado não tem volta.

Os três piores funcionam. O que lhes falta é momento, e as mudanças 1 e 2 resolvem a maior parte.
