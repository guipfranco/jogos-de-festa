# Escala da Vergonha, Quanto de Você, Jegue na Frente e a jornada da sala

Revisado em 31/12/2026, no servidor local. Edge a 360x640 e telão a 1280x720. Os meus roteiros e fotos ficaram na pasta temporária, `C:\Users\guilh\AppData\Local\Temp\claude\831a6479dbf102b5\55f2f6ab-aafe-5035-aa2e-0b0868db5c54\scratchpad\novos-e-sala` (`camelo.mjs`, `base.mjs`, `ritmo.mjs`, `jornada.mjs`, `jornada2.mjs`, `conexao.mjs`, fotos em `f\`).

Contagem: 2 Trava, 10 Atrapalha, 5 Detalhe. Os dois Trava são da sala; nenhum é dos três jogos.

## Jornada comum

**Veredito:** entrar pelo QR, recarregar, chegar no meio e voltar funcionam. O que falta é orientar quem criou a sala: o que cabe no grupo, por que o botão não deixa começar e onde ligar a TV.

### Trava

**1. Gente demais para o jogo: o botão de começar apaga e nada diz por quê.**
- Prova: sala com 7 pessoas, Trocar de jogo, Fogos às Cegas (até 5). O botão fica desativado e o rodapé mostra só "Todo mundo entrou, começar" e "Trocar de jogo". O limite não aparece em lugar nenhum da sala, nem na lista de troca.
- Onde: `public/sala.js:32` só tem frase para `n<i.min`; `public/sala.js:68` lista os jogos sem número de pessoas.
- Correção: frase "Este jogo vai até 5, vocês são 7", e na lista de troca mostrar "2 a 5" e deixar por último, apagados, os que não servem ao grupo.

**2. Conexão que morre calada deixa a tela velha por mais de um minuto e meio, sem aviso.**
- Prova: `conexao.mjs` põe um intermediário entre o celular e o servidor e para de repassar só o WebSocket, sem fechá-lo. Outra pessoa começa a partida e o celular recebe o evento de tela acesa. A partida só apareceu depois de 104 s, sem nenhum aviso. Recarregar a página resolveu na hora.
- Por quê: ao acender a tela, `public/sala.js:62` só reconecta se `readyState>1`, e a conexão morta ainda diz que está aberta. A linha 56 espera de 35 a 50 s para fechar, e a linha 60 ainda espera o navegador confirmar o fechamento. Pelo código, um toque nesse intervalo também não explica nada: vai com a tela antiga, o servidor responde "passou" e a linha 11 cala esse erro.
- Limite da prova: é simulação. Num celular de verdade o sistema muitas vezes derruba a conexão e a volta é rápida. Falta testar com aparelho.
- Correção: ao acender a tela, mandar um ping e, sem resposta em 2 s, abandonar a conexão e abrir outra sem esperar o `onclose`; no erro "passou", reconectar.

### Atrapalha

**3. A lista de dezesseis jogos não ajuda a escolher, e o campo do código fica no fim dela.**
- Prova: em 360x640 cabem quatro jogos e um pedaço por tela. O campo "Já tem uma sala?" está a 2.242 px do topo, três telas e meia abaixo.
- A lista diz quantas pessoas, no fim do resumo, em letra comum. Não diz quanto dura, se é todos juntos ou cada um por si, nem o clima (falar alto, desenhar, pensar quieto). A segunda linha, em negrito, é "Tipo The Chameleon", que só ajuda quem conhece o original.
- Onde: `public/index.html:10`.
- Correção: código no topo; pergunta "Quantos vocês são?" que filtra a lista; em cada jogo, uma linha "3 a 15 pessoas, 15 min, falando". O "Tipo ..." continua, em letra menor.

**4. Ninguém descobre o telão.**
- Prova: na sala de quem criou não há menção a TV. O botão "Usar este aparelho como telão" só existe na tela de entrar (`public/sala.js:27`), que quem criou a sala nunca vê. O `?telao` não aparece escrito em lugar nenhum.
- Correção: na sala, uma linha "Tem TV? Abra nela <endereço>/s/ABCD e toque em Usar como telão".

**5. Quem toca em "telão" no próprio celular não tem como desfazer.**
- Prova: na tela de entrar, o botão fica logo abaixo de "Entrar". Depois do toque, a página tem zero botões, com letra minúscula em 360 px. Recarregar não desfaz, e abrir de novo o endereço da sala na mesma aba também não. Só uma aba nova resolve.
- Onde: `public/sala.js:5` guarda a escolha na aba; a linha 24 tira o Menu no telão.
- Correção: no telão, um botão discreto "Sair do telão", que chama o `LOC.telao` já existente.

**6. Trocar de jogo apaga as opções, inclusive os pacotes.**
- Prova: com "Réveillon e verão" ligado na Escala da Vergonha, trocar para Quanto de Você volta para só "Geral". Escolher de novo o mesmo jogo também zera. Numa noite com vários jogos, a pessoa religa os pacotes toda vez, ou não percebe que voltaram ao geral.
- Onde: `nucleo.js:63`. Os ids dos pacotes são iguais em todos os jogos.
- Correção: guardar `pacotes` na sala ao trocar, e as demais opções por jogo.

**7. No fim da partida, quem criou a sala não consegue mudar opções nem tirar gente.**
- Prova: na tela de fim há só "Jogar de novo" e "Trocar de jogo", e o Menu só tem "Fechar". Com 9 pessoas no Jegue na Frente (entraram durante a partida), "Jogar de novo" responde "Este jogo vai até 8 pessoas." e não há como tirar a nona ali. A saída é escolher o mesmo jogo em "Trocar de jogo", o que apaga as opções (achado 6).
- Onde: `public/sala.js:34` e `:67`.
- Correção: terceiro botão no fim, "Voltar para a sala", que chama a ação `lobby`, já existente.

**8. O botão de começar fica quase duas telas abaixo.**
- Prova: com 3 pessoas no Jegue na Frente, está a 1.271 px do topo, numa tela de 640. Com 17 pessoas, a 2.268 px. As regras inteiras ficam entre os nomes e as opções.
- Onde: `public/sala.js:28-32`.
- Correção: rodapé fixo com "Começar" (os jogos já usam `.pe fixo`) e as regras recolhidas em "Como se joga" para quem criou a sala.

**9. O menu esconde o que é urgente e encerra a partida num toque.**
- Prova: com 8 pessoas no Jegue na Frente, o menu tem 1.696 px numa janela de 598. "Seguir sem esperar quem falta", que é o que se procura quando a mesa travou, vem depois das regras e do placar. No fim da pilha, "Encerrar e voltar para a sala" acabou a partida sem perguntar. "Tirar Fulano" usa o mesmo caminho de um toque só (visto no código).
- Onde: `public/sala.js:67`.
- Correção: ações de quem criou a sala no topo, "Tirar alguém" recolhido, e confirmação em Encerrar e Tirar.

**10. Quem perde a página não consegue voltar como a mesma pessoa.**
- Prova: "Pessoa 3" abre a sala em outro navegador e usa o mesmo nome: "Já tem alguém com esse nome. Use outro." Com outro nome, entra só para assistir, e a antiga continua na partida, com a mesa esperando por ela. Acontece ao trocar de aparelho, usar aba anônima ou abrir o QR por um aplicativo com navegador próprio.
- O caso de quem criou a sala é parecido: ao tocar em voltar, cai em `/?jogo=camelo`, com o botão "Criar sala" e nenhum caminho para a sala aberta. Quem não percebe cria outra. Reabrir o endereço da sala funciona e mantém o comando.
- Onde: `nucleo.js:49`; `public/index.html:8-10`.
- Correção: se o dono do nome está sem sinal, oferecer "Sou eu, voltar" com o ok de quem criou a sala; no início, "Voltar para a sala ABCD" quando o aparelho tem uma guardada.

### Detalhe

- **Telão com sala cheia:** com 17 pessoas, a tela de espera tem 838 px em 720 e os últimos nomes ficam cortados. O QR e o código continuam visíveis. Afeta Impostor, Termômetro e Espiões. Correção: diminuir a letra dos nomes acima de 12 pessoas (`public/base.css:24`).
- **Nomes só de emoji:** depois do primeiro, qualquer outro é recusado como repetido, porque `normal()` deixa os dois vazios (`nucleo.js:49`). Correção: comparar o texto original quando o resultado for vazio.
- **Voltar na página do jogo:** no início, o botão voltar do celular sai do site em vez de voltar à lista, porque escolher um jogo não entra no histórico (`public/index.html:12`; só li o código). Correção: `history.pushState`.

## Escala da Vergonha (`topten`)

**Veredito:** está bom. Em três segundos se sabe o número, o tema e o que fazer, e o erro aparece explicado na linha de quem errou.

- **Mínimo, mesa cheia e quem chega no meio:** com 9 pessoas, quem ordena não recebe número. Quem chega no meio vê o tema, quem vai ordenar e o aviso de que entra na próxima. O telão mostra tudo o que é público.
- **Tempo morto:** pouco. Enquanto uma pessoa ordena, as outras acompanham a fila se formando.
- **Fidelidade:** boa. Cinco rodadas, uma ficha por pessoa, uma perdida a cada número menor que o anterior; de 4 a 8 quem ordena também responde, com 9 não. Confere com [Gus&Co](https://gusandco.net/2020/06/30/top-ten-jeu-critique/) e [Ludum](https://www.ludum.fr/jeu-dambiance/top-ten-621). As vidas são no máximo 8, também com 9 pessoas, e não vi prejuízo nisso.
- **Detalhe:** a tela não diz quem fala primeiro nem quem é o próximo; mostra só quem falta. Com 8 pessoas isso pode virar fala por cima. Não testei com gente. Correção: destacar um nome por vez, sem obrigar a ordem.

## Quanto de Você (`fatos`)

**Veredito:** está bom de entender e de jogar, com um veredito que se contradiz na hora de abrir as setas.

### Atrapalha

**11. A tela acusa uma pessoa e no fim risca outra.**
- Prova: a fila abre 9, 1, 2, 3. No 1 aparece "Quebrou a ordem". No fim, o 1 fica e o 9, que tinha passado, é riscado. O ponto está certo; o que muda é quem levou a culpa.
- Frequência: em filas sorteadas com erro moderado de posição (`base.mjs`), isso atinge 6% das perguntas com 4 pessoas, 18% com 6 e 34% com 8. O número depende de quanto a turma erra.
- Onde: `jogos/fatos/regras.js:116-117` e `public/jogos/fatos/telas.js:51`.
- Correção: trocar "Quebrou a ordem" por "É menor que o anterior. Uma das setas vai sair." e só apontar quem sai no resultado.

### O resto

- **Tempo morto:** as setas entram uma por vez, como no original. Quem espera vê a fila, a própria resposta e quem vem depois.
- **Fidelidade:** boa. Oito perguntas, quem começou pode mudar só a própria seta, abertura da menor para a maior, empate vale, um ponto por seta que fica ([RulesPal](https://rulespal.com/fun-facts/rulebook)). No original o grupo escolhe quais setas tirar quando há mais de um jeito; aqui o jogo escolhe. Não muda os pontos. "Ficar de fora desta" é acréscimo nosso e ajuda.

## Jegue na Frente (`camelo`)

**Veredito:** as contas estão certas e a tela é clara. O ponto fraco é a espera com a mesa cheia.

- **Conferidor próprio:** `camelo.mjs` guarda a casa e a altura de cada bicho e o extrato de cada pessoa, sem usar o cálculo do jogo. Rodou 8.000 partidas sorteadas, 4.000 em cada edição, com 3 a 8 pessoas: 185.724 dados, 40.729 etapas e 13.015 paradas em placa, 1.353 delas de bode. Pilhas, classificação, casas livres para placa, moedas de cada etapa e moedas finais bateram em todas. Isso inclui 338 perdas perdoadas de quem não tinha moeda, 3.188 trocas de bode e 5 corridas encerradas por bode saindo pela largada.
- **Fidelidade:** boa, conferida com o [RulesPal](https://rulespal.com/camel-up/rulebook): fichas 5, 3, 2 e 2 com os bodes, prêmio de 8 para o primeiro acerto da corrida, ninguém abaixo de zero, placa invertida para os bodes, corrida que acaba também na contramão, e a etapa seguinte começa por quem vem depois do último dado.

### Atrapalha

**12. Com 8 pessoas, cada uma joga umas cinco vezes na partida inteira.**
- Prova: em 1.500 partidas sorteadas por tamanho de mesa (`ritmo.mjs`), a partida tem cerca de 41 jogadas com qualquer número de gente. Dá 13 por pessoa com 3 jogadores, 8 com 5 e 5 com 8. A 10 s por jogada, estimativa minha, são 70 s parado entre uma vez e outra; no limite padrão de 60 s, até 7 minutos.
- Isso vem do original, que traz para 6 ou mais pessoas uma variante de parcerias de aposta ([RulesPal](https://rulespal.com/camel-up/rulebook)). Nós não temos.
- Correção: com 6 ou mais, começar com 30 s por vez; depois, avaliar as parcerias.

### Detalhe

- Na primeira vez da pessoa há quatro caminhos na tela (rolar, apostar na etapa, corrida toda, placa). "Rolar um dado" está em destaque e já basta para jogar, mas "Pôr a placa, +1 por parada" não diz o que a placa faz antes do toque. Correção: "empurra ou devolve quem parar".

## O que não consegui verificar

- Celular de verdade: tela que apaga, iPhone, leitura do QR pela câmera e vibração. O achado 2 vem de simulação.
- O endereço publicado, por regra. A queda e a volta no Cloudflare podem diferir do servidor local.
- Quanto dura uma partida com gente, e se as perguntas e os temas têm graça na mesa.
- Os PDFs oficiais do Top Ten não abriram em texto; usei resenhas e resumos. Para Camel Up e Fun Facts usei a transcrição do RulesPal, não o livreto da editora.
- Os percursos visuais dos três jogos vieram em boa parte das fotos já existentes em `fotos/`, de hoje à tarde. No navegador percorri a jornada da sala, o começo e o fim do Jegue na Frente e as etapas de tema, fala e ordem da Escala da Vergonha com 9 pessoas.
