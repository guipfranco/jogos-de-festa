# Revisão: Impostor, Lorota, Espiões e Quem Foi?

Revisado em 31/12/2026. O que foi feito:
- Partidas pelo servidor local (`servidor(0)`), com um WebSocket por pessoa, telão e alguém entrando no meio: Impostor com 3 e 15, Lorota com 3 e 10, Espiões com 4 e 16, Quem Foi? com 4, 6 e 12.
- Telas reais no Edge em 360 x 640, com 3 ou 4 celulares e telão, mais as fotos que já existiam.
- Simulações com as próprias regras. "Ao acaso" quer dizer que ninguém pensa: serve de piso, não de previsão.
- Testes do projeto para os quatro jogos e a base: todos passam.

Nas partidas pelo servidor, procurei a palavra, o mapa, os papéis e a solução nos dados do telão, de quem chegou no meio e de quem não podia saber: nada vazou. Os pontos das partidas jogadas saíram certos.

Contagem: 1 Trava, 9 Atrapalha, 8 Detalhe.

## Vale para os quatro (base)

### Trava
**B1. Com gente acima do máximo, o botão de começar fica apagado e nada diz por quê.**
- Prova: Lorota (máximo 10) com 11 pessoas, no Edge. O pé da tela de quem criou a sala mostra só "Todo mundo entrou, começar" desbotado e "Trocar de jogo". Os outros leem "Esperando quem criou a sala".
- Também acontece depois do fim: quem chega no meio conta na próxima partida. No Espiões com 16 mais um atrasado, "Jogar de novo" não abriu a partida. Ali o servidor manda o motivo, que vira um aviso de 4 segundos.
- Onde: `public/sala.js:32` só escreve a frase quando falta gente (`n<i.min`), mas desliga o botão nos dois casos.
- Correção: escrever "Este jogo vai até 10 pessoas. Tire 1 ou troque de jogo." no mesmo lugar. Se der, deixar o excedente assistindo.

### Atrapalha
**B2. O telão do lobby não mostra as regras.**
- Prova: o texto do telão na Lorota tem nome, resumo, código, pessoas e "Esperando quem criou a sala". No celular, as regras ficam abaixo do QR e da lista de pessoas (`fotos/crime/01-lobby.png`: com 4 pessoas aparece só a primeira frase).
- Efeito: ninguém consegue ler as regras juntos, que é a hora em que todos olham para a TV.
- Onde: `public/sala.js:30` (`telao?''`).
- Correção: mostrar as frases do `como` no telão quando a sala tiver o mínimo de gente.

## Impostor (The Chameleon)
**Veredito:** funciona, é rápido e quase não tem tempo morto. O ponto fraco é o impostor saber só a categoria, bem menos do que no original.

### Atrapalha
**I1. O impostor joga com muito menos informação do que no original.**
- Original: a carta de tema com 16 palavras fica à vista de todos, inclusive do Chameleon ([Geeky Hobbies](https://geekyhobbies.com/the-chameleon-2017-rules), [Wikipedia](https://en.wikipedia.org/wiki/The_Chameleon_(party_game))). Ele não sabe qual é a palavra, mas consegue dar uma dica que serve para várias.
- Aqui: ele recebe "Objetos", com cerca de 60 palavras possíveis. As 8 opções só aparecem depois de ele ser pego.
- A ordem é sorteada, então ele abre a rodada em 1 de cada 3 vezes com 3 pessoas e em 1 de cada 5 com 5, sem ter ouvido dica nenhuma.
- Conclusão minha, não medida com gente: falar primeiro só com a categoria quase entrega o impostor.
- Onde: `jogos/impostor/regras.js:77-80`.
- Correção: nova opção em "O impostor recebe", e talvez a padrão: a categoria e 16 palavras à vista de todos, com o palpite saindo dessas 16.

**I2. "O voto é secreto", e a tela seguinte mostra quem votou em quem.**
- Prova: a votação diz "Conversem antes. O voto é secreto."; a revelação mostra "Ana, 2 votos, de Beto, Caio".
- Onde: `public/jogos/impostor/telas.js:32` e `:20`.
- Correção: "Conversem antes. Os votos aparecem quando todos votarem." Mostrar os votos é bom, porque explica o ponto extra.

**I3. Na votação some a carta, e a conversa acontece nessa tela.**
- Prova: na tela de votação não há cartão, ordem nem categoria. O servidor manda só `ordem` e `votaram`. Quem esqueceu a palavra não tem como rever, e perguntar em voz alta o denuncia.
- "Todos falaram, votar" é de qualquer pessoa, vale com um toque e não tem volta. Um toque cedo demais tira a carta de todo mundo.
- Onde: `jogos/impostor/regras.js:83` e `telas.js:29-32`.
- Correção: manter o cartão tapado e a categoria na votação.

### Detalhe
- **I4. Empate salva o impostor.** No original, o dealer desempata. Simulei cada inocente acertando o voto em 40% das vezes e votando ao acaso no resto. Com 4 pessoas ele escapa em 49% das rodadas, e em 21% de todas as rodadas o que o salva é um empate do qual ele faz parte. Com 6 pessoas e 2 impostores, são 58% e 33%. A regra é clara e está escrita. Se nos testes ele escapar demais, uma segunda votação só entre os empatados resolve.
- **I5. Com vários pacotes ligados, as 8 opções denunciam o pacote certo.** Metade vem do pacote da palavra. Chutando dentro do pacote mais numeroso, o acerto vai de 12,5% para 17% com 3 pacotes e 21% com 5. Com 1 ou 2 pacotes não muda. Onde: `public/jogos/impostor/comum.js:14`. Correção: dividir as opções por igual entre os pacotes ligados.

Diferença proposital e boa: o ponto a mais para quem votou certo.

## Lorota (Fibbage)
**Veredito:** o melhor dos quatro para quem nunca jogou. A tela diz o que fazer, todos agem juntos e fica claro de onde veio cada ponto.

### Atrapalha
**L1. A verdade pode aparecer duas vezes, e quem escolhe a "errada" perde o ponto.**
- Prova: na pergunta dos cartões amarelo e vermelho, uma pessoa escreve "semáforo de trânsito". As opções saem "Semáforo" e "Semáforo de trânsito". Quem escolhe a segunda lê que é mentira, não pontua, e o autor ganha 1.
- Também foram aceitos como mentira: "mensalidade do curso", "ateu convicto", "não acreditava em Deus", "rinoceronte fêmea", "fazer cocô no chão", "fazer o número dois", "ouvir a si próprio", "lixo reciclado", "os pés delas" (borboletas), "cadela" (a taça de 1966).
- Onde: `jogos/lorota/regras.js:64` só compara a resposta inteira com a lista.
- Correção: recusar também quando a resposta contém todas as palavras da verdade ou de um item curto de `tambem`, e incluir os casos acima na lista.

**L2. Quem trava na hora de inventar não tem ajuda.**
- Original: há o botão "Lie For Me", que oferece duas mentiras e vale menos pontos ([busca com trecho da Wikipedia sobre Fibbage](https://wikipedia.com/wiki/Fibbage); [resenha do CogConnected](https://cogconnected.com/review/fibbage-the-hilarious-bluffing-party-game-xbox-one-review-lying-has-never-been-so-much-fun/)). Li os trechos na busca, não as páginas inteiras.
- Aqui: o campo vazio e 60 segundos. Quem não escreve fica sem mentira naquela pergunta e só pode pontuar achando a verdade.
- Correção: um botão "Me dá uma ideia" que use as mentiras prontas da pergunta (já há 3 em cada), valendo metade ou nada.

### Detalhe
- **L3. "Essa é a verdade!" para coisa que não é.** Acontece com "gorjeta" (propina em Portugal), "comunista" (Guaraná Jesus) e "flores" (bandeira do Turcomenistão). A pessoa procura essa resposta depois e não acha. Correção: trocar a frase por "Perto demais da verdade. Invente outra."
- **L4. Com 10 pessoas a revelação é longa.** Com voto ao acaso, são 7 revelações por pergunta em média e até 10, de até 12 segundos cada: cerca de 1 min 15 s por pergunta se ninguém tocar em "Continuar". Qualquer pessoa pode adiantar, então não trava. Se arrastar nos testes, juntar numa tela só as mentiras que enganaram uma pessoa.

Diferenças que não pioram: até 10 pessoas em vez de 8, 2 pontos e 1 ponto em vez de 1000 e 500, e só a última pergunta em dobro (no original, a segunda rodada dobra e a final triplica, segundo [player.me](https://player.me/?p=8864)).

## Espiões (Codenames)
**Veredito:** fiel, com o mapa bem protegido e a grade legível em 360 px. O risco é a espera, sobretudo com a mesa cheia.

### Atrapalha
**E1. Sem relógio por padrão, 15 de 16 pessoas esperam uma só, e não há como apressar.**
- Prova: com 16 pessoas e a configuração padrão, a etapa da dica não tem prazo e só uma pessoa age. Com jogo perfeito, de 2 palavras por vez, foram 8 vezes até o fim, ou seja, 8 esperas dessas no mínimo.
- A única saída é "Seguir sem esperar quem falta", no menu de quem criou a sala. Conferi: ela tira a vez do time e passa ao rival, sem avisar antes.
- Original: a ampulheta é opcional, e qualquer jogador pode virá-la quando alguém demora ([regras](https://officialgamerules.org/game-rules/codenames/)).
- Onde: `public/jogos/espioes/info.js:9`.
- Correção: um botão "Apressar", de qualquer pessoa, que liga 60 segundos naquela etapa. Mais simples: deixar 120 s como padrão.

### Detalhe
- **E2. Dica zero permite um palpite só.** A tela diz "Até 1 palavra" e a vez passa depois de um acerto. No original, zero libera palpites sem limite ([regras](https://officialgamerules.org/game-rules/codenames/)), e é isso que dá sentido a ela. Onde: `jogos/espioes/regras.js:100` e `:132`. Correção: tratar 0 como sem limite.
- **E3. Dá para parar sem abrir nenhuma palavra.** O original exige ao menos um palpite. Aqui o "Parar por aqui" foi aceito logo após a dica. Correção: só liberar depois da primeira palavra aberta.
- **E4. A tela de fim diz "Acharam todas as suas palavras" mesmo quando foi o rival que abriu a última.** Reproduzido. Onde: `public/jogos/espioes/telas.js:45`. Correção: "Fulano abriu a última palavra das Listras."

Qualquer pessoa do time confirma sozinha, até a armadilha, contra a sugestão dos outros. É igual ao original, onde vale o toque, e o passo de marcar antes de confirmar já evita acidente. Não é defeito.

## Quem Foi? (Deception: Murder in Hong Kong)
**Veredito:** muito fiel e bem resolvido no celular, com o melhor telão dos quatro. O problema está no fim da partida, que o lado do crime consegue apressar.

### Atrapalha
**C1. A pessoa culpada ajuda a encerrar o caso, e o caso encerrado é vitória dela.**
- Prova: com 4 pessoas, a culpada e mais uma tocaram em "Seguir" nas três rodadas. A partida acabou com vitória do crime e nenhuma tentativa usada. Bastam 2 de 3. Com 6 pessoas bastam 3 de 5, e dois deles podem ser a culpada e o cúmplice.
- O botão da última rodada diz só "Encerrar 0/2", ao lado de "Acusar", sem contar que encerrar dá a vitória ao crime.
- O relógio faz o mesmo: com 12 pessoas, as três rodadas zeraram e o crime venceu com 11 tentativas na mão. Quem estiver montando a acusação perde a chance.
- Original: o jogo também acaba na terceira rodada, mas cada um tem a sua fala antes, e nenhum botão deixa o culpado encurtá-la ([livro de regras](https://rulespal.com/deception-murder-hong-kong/rulebook)).
- Onde: `jogos/crime/regras.js:50`, `:56` e `:37`.
- Correção: na última rodada, trocar "Encerrar" por uma etapa final de 60 s em que cada um toca "Acusar" ou "Desisto", encerrando quando todos responderem.

**C2. As regras do lobby não dizem quem ganha se ninguém acertar.**
- Prova: as cinco frases falam de rodadas, tentativa única, cúmplice e testemunha. Nenhuma diz que o crime vence quando acabam as rodadas ou as tentativas. Também falta dizer o que o cúmplice e a testemunha sabem.
- Onde: `public/jogos/crime/info.js:2-6`.
- Correção: na frase 5, "Se ninguém acertar até a terceira rodada, o crime vence." Na 6, "O cúmplice sabe quem foi. A testemunha sabe os dois nomes, mas não qual é qual."

### Detalhe
- **C3. O tempo de conversa não cresce com a mesa.** São 3 minutos com 4 ou com 12 pessoas. No original, cada investigador fala cerca de 30 segundos. Com 11 à mesa isso dá 5 min 30 s; aqui são 16 segundos por pessoa. Correção: 30 s por pessoa, com mínimo de 2 min, como opção padrão.

Equilíbrio, chutando tudo: a mesa acerta em 5% a 6% das partidas com 4 cartas, 8% a 10% com 3 e 3% a 5% com 5, em qualquer tamanho de mesa. Chute não resolve o caso, e o padrão de 4 está bom. Com 6 pessoas, a culpada acha a testemunha no chute em 1 de cada 3 vezes; com 12, em 1 de cada 9. É assim também no original, com a mesma quantidade de papéis.

Diferenças boas: todos escolhem uma arma e um vestígio, então ninguém precisa fechar os olhos, e dá para acusar já na primeira pista.

## O que não consegui verificar
- Graça, barulho e ritmo com gente de verdade. Os tempos de espera vêm dos prazos e do número de etapas, não de cronômetro.
- Se as pistas do perito levam mesmo à solução: a simulação só mede chute.
- Se 30 segundos bastam para ler 11 opções na Lorota. No Edge em 360 x 640 a lista coube sem rolar, com frases de até 40 letras.
- Os fatos da Lorota: não reabri as fontes.
- O modo de um celular só do Impostor: li o código, não joguei.
- O livro oficial do Codenames em PDF não abriu; usei um site de regras.
