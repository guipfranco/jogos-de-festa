# Como fazer um jogo novo

Leia o `CLAUDE.md` inteiro (contrato e jeito das telas) e veja um jogo pronto parecido, com os testes dele.

## Regras da casa
- Só mexa em `jogos/<id>/`, `public/jogos/<id>/`, `testes/<id>.test.js` e `testes/<id>.foto.mjs`. O esqueleto já existe e está nos índices. Defeito na base se relata, não se corrige.
- Outros agentes trabalham na mesma pasta: nada de commit, stash, checkout ou publicação. `jogos/indice.js` importa todos os jogos, então crie o arquivo de conteúdo antes de importá-lo, para não derrubar os outros.
- O disco D deste PC falhou: não leia, não escreva e não tente consertar. O git do PATH fica lá. Prefira o PowerShell ao Bash.
- Mantenha 2 GB de memória livres. Um navegador por vez, por `comSala`; se estiver ocupado, tente depois. Encerre só os processos que abrir. Roteiros de checagem de mais ou menos um minuto.
- Confira as regras do original em fontes da internet e cite. O que não achar, decida e marque como invenção.

## O que a revisão dos primeiros dezesseis ensinou
- A graça tem de acontecer na sala, não na tela: peça em voz alta o que rende risada ("Alguém leia em voz alta").
- O primeiro momento engraçado chega em dois ou três minutos. Partida padrão de 10 a 20 minutos, também com a mesa cheia: conte o tempo por etapa e ajuste o padrão das opções.
- Ninguém fica parado muito tempo. Quem espera tem algo para ver ou palpitar.
- As regras do lobby dizem como se ganha, inclusive quem ganha se ninguém acertar.
- Mostre por que o ponto veio, e quem fez o quê, na hora em que aconteceu.
- Se um toque é ignorado ou recusado, a pessoa vê o motivo.
- A pessoa pode rever o próprio segredo quando precisa dele, sem que apareça para o vizinho de sofá.
- Relógio ligado por padrão onde uma pessoa segura as outras. Estourar o tempo faz a jogada menos ruim, não a pior.
- Se a tela diz "secreto", nunca mostre depois quem foi.
- Conteúdo que se gasta (pergunta com resposta) precisa de lista grande, pelo menos 150.
- Pacotes por `sorteiaPacotes`: geral, reveillon, praia, saopaulo, minas, adulto. Nada pesado fora do adulto, nada que humilhe alguém.

## Antes de terminar
`node --test testes/<id>.test.js testes/base.test.js` (partida inteira, pontuação, segredo em toda etapa, saída de gente em toda etapa, ação fora de hora, repetida ou estragada) e o roteiro de fotos em 360x640 e no telão 1280x720, com o mínimo e a mesa cheia. Olhe você mesmo as imagens e corrija o que estiver cortado ou confuso.

Relatório final curto, em português: o que foi verificado, o que não foi, regras encontradas (com fontes) e inventadas, duração estimada com mesa pequena e cheia, faixa ideal de pessoas, se a TV ajuda, decisões a confirmar, dez itens de amostra e defeitos da base.
