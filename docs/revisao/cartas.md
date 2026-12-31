# Revisão: Fogos às Cegas, Apagão, Sem Combinar e Fileira

Feita em 31/12/2026. Resultado: 0 Trava, 6 Atrapalha, 6 Detalhes.

As regras dos quatro estão certas. O que falta é explicação para quem nunca jogou e um ajuste de dificuldade no Apagão com 5 pessoas.

## Como foi conferido
- **Conferidor próprio**, escrito a partir das regras publicadas, sem usar funções dos jogos. Ele joga em paralelo com o motor e compara o estado a cada jogada: 4.800 partidas de Fogos, 4.000 de Fileira, 2.800 de Sem Combinar e 4.800 de Apagão, em todos os números de pessoas, níveis e missões. **Nenhuma divergência.** Para saber se ele acusa erro, estraguei sete regras no conferidor, uma por vez (bônus do 5, última volta, desempate, pontuação, fim da rodada, prêmios, contagem de erro): acusou as sete.
- **Robôs** para estimar a dificuldade. São modelos de gente, não gente: servem para comparar opções entre si, não como taxa real.
- **Navegador**, em 360 x 640: toques no Sem Combinar, derrota no Fogos, começo do Apagão e chegada no meio em Fogos, Apagão e Fileira. O resto das telas foi visto pelas fotos de `fotos/`; as do Apagão ainda têm o nome antigo, "Gambiarra".
- Os 48 testes que já existiam passam.

## Fogos às Cegas (`fogos`)
**Bom e fiel; falta uma informação essencial para o iniciante.** As regras do lobby quase bastam.

### Atrapalha
1. **Nenhum lugar diz quantas cartas existem de cada número** (três 1; dois 2, 3 e 4; um 5 só).
   - Prova: não aparece em `public/jogos/fogos/info.js` nem em `telas.js`. O baralho está em `jogos/fogos/regras.js:9`.
   - Efeito: a pessoa descarta um 5 sem saber que a cor acabou ali, e a lista de descarte não ajuda, porque falta o total.
   - Correção: pôr a frase nas regras e "1 1 1 2 2 3 3 4 4 5" junto do descarte ou no detalhe da carta.
2. **Quem perde não vê a jogada que causou a derrota.**
   - Prova: soltei cartas até o terceiro erro. A tela pula direto para "O terceiro erro acendeu a caixa inteira", sem dizer quem soltou nem qual carta, no celular e na TV. O dado já chega à tela em `d.reg`; `fim` (`telas.js:81`) não usa.
   - No fim do baralho também não há explicação do motivo (só leitura).
   - Correção: mostrar a última jogada no fim e, se for o caso, "O baralho acabou e todos jogaram a última vez".
3. **O relógio joga fora a carta mais antiga, mesmo que o grupo acabe de apontá-la como 5.**
   - Prova: com 60 s por vez, apontei um 5 na posição 1 e deixei o tempo estourar: 39 casos, 39 vezes o 5 foi descartado. É `jogos/fogos/regras.js:73`. "Seguir sem esperar" passa pelo mesmo código.
   - Só acontece com tempo ligado (o padrão é sem limite) ou com "Seguir".
   - Correção: descartar a mais antiga sem dica; só se todas tiverem dica, a mais antiga.

### Fidelidade
Iguais ao original: mão de 5 cartas (2 e 3 pessoas) ou 4 (4 e 5), 8 dicas, dica nunca vazia, 5 devolve uma dica menos com as dicas cheias, proibido descartar com as dicas cheias, derrota no terceiro erro e uma última vez para todos, inclusive quem comprou a última carta. Diferenças boas: o aparelho guarda o que as dicas já disseram, e há um nível com 10 dicas.

### Dificuldade
Média de pontos, 300 partidas por caso. "Novato" só solta com certeza; "combinado" confia que a carta apontada serve.

| Nível | Estilo | 2p | 3p | 4p | 5p |
|---|---|---|---|---|---|
| Iniciante (de 25) | novato | 19,7 | 19,1 | 18,1 | 16,7 |
| Normal (de 25) | novato | 19,0 | 18,1 | 17,2 | 15,9 |
| Normal (de 25) | combinado | 19,7 | 20,7 | 20,9 | 20,6 |
| Sexta cor (de 30) | combinado | 22,9 | 24,7 | 24,6 | 24,9 |

Há espaço para melhorar sem frustrar. O robô não esquece nem se distrai: gente faz menos. São de 55 a 85 jogadas, partida longa para festa.

## Apagão (`fios`)
**Bom, com a melhor progressão dos quatro; com 5 pessoas as missões 5 e 7 são um paredão.**

### Atrapalha
4. **Não está escrito que as fileiras dos outros também estão em ordem crescente, da esquerda para a direita.**
   - Prova: a regra 1 (`public/jogos/fios/info.js`) diz "Cada pessoa vê só os próprios fios, em ordem crescente", que se lê como sendo sobre os próprios. A tela da pista e a da vez não falam disso.
   - Efeito: essa é a base de toda a dedução. Sem ela, a primeira partida vira chute.
   - Correção: "Toda fileira vai do menor para o maior, da esquerda para a direita, inclusive as dos outros", na regra 1 e na tela da pista.
5. **A dificuldade salta com 5 pessoas.** Vitórias em 200 partidas por caso, com um robô que erra um pouco a conta e não usa ferramentas:

| Missão | 2p | 3p | 4p | 5p |
|---|---|---|---|---|
| 1 | 98% | 99% | 100% | 100% |
| 2 | 91% | 89% | 95% | 96% |
| 3 | 75% | 72% | 78% | 67% |
| 4 | 67% | 60% | 59% | 56% |
| 5 | 57% | 39% | 38% | 24% |
| 6 | 47% | 38% | 33% | 26% |
| 7 | 45% | 19% | 14% | 5% |
| 8 | 16% | 9% | 9% | 8% |

   - O robô do projeto (`jogos/fios/simula.mjs`), que calcula tudo e usa ferramentas, também cai na missão 7: 68% em 2 pessoas e 32% em 5, igual à missão 8 (33%).
   - Com 5 pessoas, então, a 7 é tão difícil quanto a última ou mais, e a 5 fica no nível da 6 no meu robô (no do projeto, 71% contra 64%).
   - Correção: na missão 7, mais um erro de folga com 4 e 5 pessoas; na 5, um a mais com 5. Depois, medir de novo.

### Detalhe
- Quando a pessoa tem dois fios iguais, o aplicativo escolhe qual deles vira a pista e qual é ligado (`regras.js:56` e `:60`). A posição dá informação aos outros, então a escolha seria uma jogada a mais. Só leitura.
- Trocar de jogo e voltar perde a missão em que o grupo estava, porque as opções voltam ao padrão (`nucleo.js:63`). Só leitura.

### Fidelidade
Iguais: quatro fios de cada número, duas fileiras por pessoa em 2 e para quem começa em 3, pista inicial azul, ligar sozinho só com todos os que restam (2 ou 4), ferramenta que destrava com dois fios do número, dois fios apontados com um desencapado não explodem e ninguém fica sabendo qual era. Diferenças boas: ferramentas só na própria vez (no original, quase todas valem a qualquer hora) e desencapados abertos sozinhos no fim.

## Sem Combinar (`mind`)
**Muito bom: a tela some e as pessoas se olham. As regras do lobby bastam para jogar.**

### Atrapalha
6. **Por meio segundo depois de cada carta, o toque é engolido sem nenhum sinal.**
   - Prova, com dois celulares de verdade no navegador: toques 150, 200, 300, 350, 420 e 450 ms depois de a mesa mudar foram ignorados, sem aviso e com o botão parecendo ativo; 650 e 700 ms valeram. É `public/jogos/mind/telas.js:27` e `:49`.
   - Efeito: quem tem o 13 e vê sair o 12 toca na hora, acha que baixou, e a mesa espera ou erra. Não é raro: com 16 cartas na mesa, 1 em cada 5 pares seguidos é de números colados.
   - A trava tem motivo (o toque que já estava a caminho). Correção: reduzir para uns 250 ms e deixar o botão visivelmente apagado enquanto ela dura.

### Detalhe
- O lobby não diz como se vence (completar todas as fases) nem que algumas fases dão vida ou estrela.

### Fidelidade
Iguais: 12, 10 e 8 fases e 2, 3 e 4 vidas para 2, 3 e 4 pessoas; uma estrela no começo; estrela nas fases 2, 5 e 8 e vida nas 3, 6 e 9; teto de 5 vidas e 3 estrelas; um erro custa uma vida só, por mais cartas menores que haja; estrela só com todos de acordo. Falta o modo às cegas, extra do original para quem já venceu: não faz falta agora. De 5 a 8 pessoas é variação nossa.

### Dificuldade
Vitórias em 1.500 partidas por caso, com ritmo pessoal e tremor crescentes:

| Grupo | 2p | 3p | 4p | 5p | 6p | 7p | 8p |
|---|---|---|---|---|---|---|---|
| Afinado | 87% | 88% | 95% | 97% | 98% | 99% | 99% |
| Médio | 31% | 22% | 26% | 37% | 31% | 50% | 40% |
| Cru | 2% | 0% | 1% | 1% | 1% | 2% | 1% |

A calibração de 5 a 8 ficou boa, um pouco mais fácil que a original em 7. O grupo cru perde, mas passa da metade das fases, o que dá vontade de tentar de novo.

## Fileira (`fileira`)
**Bom e fiel; a tela ensina melhor que as regras.** "Vence com…", o botão que só acende quando serve e "Nada na sua fileira vence a mesa" conduzem a primeira partida.

### Detalhe
- **Regras do lobby longas.** A segunda junta jogada, comparação e ficha num parágrafo só, e a quinta, de 2 pessoas, aparece para todos. Dá para jogar por causa da tela, mas pouca gente lê aquilo numa festa. Correção: quebrar a segunda em duas e mostrar a quinta só com 2 pessoas.
- **"Dobradinha" aparece embaixo de cada nome sem explicação** (vira "dobra" com 5 pessoas). Só a regra 3 explica.
- **A última rodada não diz quem venceu.** O fim é a lista de pontos; no empate (de 2% a 5% das partidas sorteadas) o original divide a vitória, e aqui a pessoa deduz pelos números iguais.

### Fidelidade
Iguais: baralho e mão por número de pessoas; mais cartas, depois iguais sobre sequência, depois a menor carta mais alta; empate não vence; fim quando todos os outros pegam em seguida; quem baixou por último não perde pela mão; dobradinha uma vez por rodada; uma rodada por pessoa. Em 2: três pegadas, continua jogando até baixar, cada pegada que sobra vale 1 ponto, e a segunda rodada usa as 22 guardadas. Uma fonte descreve o fim em 2 pessoas como "não pôde ou não quis"; aqui é só "não pôde", como nas outras.

Não é cooperativo, então não há taxa de vitória. Com jogadas sorteadas as rodadas terminam sempre.

## Outros detalhes
- Quem chega no meio vê "Você entra na próxima partida. Por enquanto, assista" e a mesa pública, sem carta de ninguém (visto em Fogos, Apagão e Fileira).
- As telas de TV vistas nas fotos mostram o público e são legíveis.

## O que não consegui verificar
- **Quantos erros o Bomb Busters permite por número de pessoas.** As fontes dizem só que o mostrador começa na posição do número de pessoas; os PDFs oficiais não abriram como texto. Aqui o apagão vem no 3º, 4º, 5º e 6º erro (2 a 5 pessoas). Vale olhar a caixa.
- Os manuais oficiais em PDF de Hanabi, The Mind e Scout também não abriram: a comparação usou resumos de terceiros, abaixo.
- Dificuldade com gente de verdade, e se o grupo respeita o silêncio.
- Chegada no meio em Sem Combinar no navegador (só li o código), rede ruim e celulares reais.
- Partida completa no navegador com cada número de pessoas: isso foi feito nas regras, não nas telas.

## Fontes
- Hanabi: https://officialgamerules.org/game-rules/hanabi-rules/ e https://en.wikipedia.org/wiki/Hanabi_(card_game)
- Bomb Busters: https://lehi-innovation.github.io/boardgame-rules/rules/bomb-busters/ e https://rulespal.com/bomb-busters/rulebook
- The Mind: https://www.geekyhobbies.com/the-mind-2018-card-game-rules-and-instructions-for-how-to-play/ e https://en.wikipedia.org/wiki/The_Mind_(card_game); prêmios por fase e tetos, pelo resumo de uma busca que citava https://cs.uwaterloo.ca/~dtompkin/archive/dtlib/base/The%20Mind.pdf (não consegui abrir o texto)
- Scout: https://gamerules.com/rules/scout/ e https://joventuts-magiques.github.io/games/scout-en
