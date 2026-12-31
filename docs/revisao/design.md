# Revisão de game design (31/12/2026)

Nenhum achado "Trava". O maior problema do conjunto é de dose: partidas compridas demais para mesa cheia, em jogos que são bons na metade do tamanho.

## Como ler
- **[medido]**: saiu de robôs jogando nas regras de verdade (`testes/ajuda.js`), de 120 a 3.000 partidas por linha, ou de conta sobre as regras. Exceção: o número de Quanto de Você usa só a função `ficam()`, com a colocação das setas simulada por mim.
- **[estimado]**: tempo em minutos. Usa o número de jogadas e etapas das regras e segundos por ação que eu supus (abaixo). Ninguém cronometrou gente.
- **[julgamento]**: opinião de designer, sem medida.

Os robôs não falam, não riem e não leem a cara dos outros. Servem para comparar opções entre si, não para prever a taxa de vitória de uma mesa real. Não abri navegador: telas foram lidas no código.

Segundos supostos: dizer uma palavra 8; escrever uma resposta curta 45, uma frase de Duelo 75 para as duas; votar 15 a 20; ler um resultado 8 a 12; desenhar 75; vez em jogo de cartas 18 a 30; pensar uma dica de Espiões 75, palpitar 45; discutir no Impostor 90, no Quem Foi? 150 por rodada. "Ocioso" é a parte do tempo sem tocar, falar, nem ouvir algo que lhe interesse.

| Jogo | 4 pessoas | 6 | Cheia | Ocioso (4 / 6 / cheia) |
|---|---|---|---|---|
| Impostor, 3 rodadas | 9 min | 10 | 14 (15) | 8% / 7% / 5% |
| Duelo | 7 | 9 | 14 (12) | 25 / 20 / 13 |
| Lorota | 14 | 15 | 15 (10) | 19 / 18 / 18 |
| Uma Dica | 6 | 9 | 15 (10) | 30 / 26 / 24 |
| Termômetro | 5 | 8 | 21 (16) | 42 / 43 / 43 |
| Espiões | 18 | 18 | 18 (16) | 74 / 74 / 74 |
| Quem Foi? | 12 | 12 | 12 (12) | 15 / 15 / 15 |
| Telefone Rabiscado | 8 | 13 | 20 (12) | 16 / 13 / 9 |
| Pensei Igual | 10 | 11 | 11 (8) | 24 / 23 / 22 |
| Escala da Vergonha | 15 | 19 | 24 (9) | 26 / 23 / 19 |
| Quanto de Você | 13 | 18 | 23 (8) | 42 / 49 / 53 |
| Jegue na Frente | 16 | 16 | 16 (8) | 69 / 77 / 81 |
| Sem Combinar | 4 a 11 | 4 a 9 | 4 a 8 (8) | perto de 0 |
| Fogos às Cegas | 32 | não cabe | 32 (5) | 75 / - / 80 |
| Apagão, missão 1 | 8 | não cabe | 8 (5) | 65 / - / 69 |
| Fileira | 40 | não cabe | 54 (5) | 75 / - / 80 |

Fileira supõe 20 s por vez e o número de vezes do robô (120 com 4, 161 com 5). O robô pega muito da mesa e deve alongar a rodada; gente pode levar a metade. Em jogos de vez (Fileira, Fogos, Apagão, Jegue), "ocioso" conta toda a vez alheia, mesmo a que interessa olhar.

## Os dez ajustes, em ordem de efeito
1. **Lembrar o conteúdo usado entre uma noite e outra.** A lista do que já saiu fica na sala (`S.usadas`, `nucleo.js`), e a sala some 6 h depois (`worker.js` linhas 4 e 90). Na festa seguinte, uma partida de Lorota depois de uma só já jogada tem 62% de chance de repetir alguma pergunta; depois de duas, 87% [conta]. Em Lorota, repetir mata a pergunta: a pessoa sabe a verdade. Guardar no celular de quem cria a sala e mandar ao criar a próxima.
2. **Escala da Vergonha: 3 rodadas de padrão com 6 ou mais, 5 com 4 ou 5.** As vidas param em 8 (`jogos/topten/regras.js` linha 42), mas os erros crescem com a mesa. Com um ordenador razoável (erro típico de 1,5 na escala), a mesa vence 87% com 4 pessoas, 52% com 6 e 18% com 8. Com 3 rodadas: 97% com 6 e 90% com 8 [medido]. Cai de 19 para 11 min com 6 [estimado].
3. **Termômetro: padrão "Todos juntos" até 8 pessoas.** No modo atual, cada um arrasta em silêncio; no outro, a mesa discute para onde vai o ponteiro. É a opção que já existe; muda só o padrão [julgamento].
4. **Impostor: 5 rodadas de padrão, e 2 impostores sugeridos com 10 ou mais.** Em 3 rodadas, 3,5 de 6 pessoas e 7,3 de 10 nunca são impostoras. Com 10 pessoas e 60% de votos certos, um impostor só é pego em 94% das vezes; com dois, 66% [medido].
5. **Fileira: 2 rodadas de padrão com 4 ou 5.** "Uma por pessoa" dá 120 e 161 vezes [medido com robô]. Mesmo que gente leve metade, passa de 20 min para um jogo que ainda está sendo aprendido.
6. **Telefone Rabiscado: votar uma vez só, no fim, ou baixar o voto de 45 s para 20 s** (`VOTAR`, `jogos/rabisco/regras.js` linha 6); e "Até 4" com 9 ou mais. Com 12, abrir os cadernos leva uns 14 dos 20 min, e o voto interrompe a risada doze vezes [estimado].
7. **Alguém lê em voz alta em Duelo e Lorota.** As telas de voto não pedem leitura; todos leem em silêncio no próprio celular. Uma linha, "Alguém leia as respostas em voz alta", e o voto do Duelo de 20 s para 30 s (`VOTAR`, `jogos/duelo/regras.js` linha 5). É onde está a piada [julgamento].
8. **Espiões: padrão de 16 palavras e 120 s por etapa.** São 5 dicas em vez de 8 [medido], e sem limite de tempo a mesa espera uma pessoa só pensar. Quem conhece liga 25.
9. **Quanto de Você: 5 perguntas de padrão, e frases do fim conforme o tamanho da mesa.** Setas postas ao acaso já rendem 60% dos pontos com 4 pessoas e 47% com 8 [medido]; a tela diz "Vocês se conhecem bem" a partir de 70%. O elogio sai quase de graça. Contar "filas perfeitas" no placar resolve melhor que a porcentagem.
10. **Lorota: última pergunta vale o triplo; Duelo: bônus de unanimidade só com 3 votos ou mais.** Em Lorota com 6, quem já liderava vence 60% com o dobro e 49% com o triplo. Em Duelo com 4, só dois votam, e voto ao acaso já dá o bônus em 48% dos duelos (13% com 6) [medido]. Em `jogos/duelo/regras.js` linha 60, trocar `seus.length > 1` por `> 2`.

## Jogo a jogo

### Impostor
**Veredito: o melhor abre-noite da coleção; precisa de mais rodadas e de 5 pessoas.**
1. A graça é a dica suspeita e a acusação. Uma ou duas por rodada; a primeira em cerca de 1 min.
2. Quase ninguém espera: ouvir as dicas é o jogo.
3. Ótimo olho no olho. O celular só guarda a palavra e recebe o voto.
4. Sem jogada dominante clara. Votar ao acaso favorece o impostor: com 6, ele é pego em 9% das vezes e faz 1,83 ponto por rodada contra 0,27 dos outros. Com 60% de votos certos, inverte: 0,82 contra 1,05 [medido].
5. Quem lidera antes da última (contando empates) vence 82% com 3 rodadas [medido]. O placar pouco importa aqui. Quem não foi impostor nunca disputou os 2 pontos.
6. **Atrapalha**: 3 rodadas é pouco (ajuste 4). Ideal 5 a 8. Com 3 morre: são dois votos, qualquer divergência salva o impostor. Acima de 10, com um impostor, a volta de dicas passa de 80 s e ele quase sempre cai.
7. 300 palavras no geral: dezenas de partidas. O que varia é a gente.

### Duelo
**Veredito: o mais engraçado por minuto; pronto para festa, desde que alguém leia em voz alta.**
1. Um momento por duelo: 8 com 4 pessoas, 12 com 6, 24 com 12, mais a final. O primeiro vem depois de escrever, perto de 1 min e meio.
2. Escrever tem limite de 90 s para duas frases. Quem é rápido espera uns 25 s. Os dois autores não votam no próprio duelo.
3. **Atrapalha**: ninguém é convidado a ler (ajuste 7).
4. Não há estratégia além de ser engraçado. Reconhecer o amigo e votar nele é possível; não medi.
5. **Atrapalha** com 4: bônus sai por acaso (ajuste 10). A virada é boa: a final vale um terço dos pontos, e com 6 quem liderava vence 49% [medido].
6. Ideal 5 a 8. Com 3 a regra já muda e funciona pior: vota-se em duas respostas. Com 9 ou mais, sugerir 1 rodada: são 24 duelos com 12.
7. 150 frases: 11 partidas com 6 sem repetir, 6 com 12, mais os pacotes. As respostas mudam, então repetir pesa menos que em Lorota.

### Lorota
**Veredito: sólido e fácil de explicar; o risco é o conteúdo, que se queima ao ser usado.**
1. A mentira que derruba alguém: 1 a 3 por pergunta, 8 perguntas. A primeira em cerca de 1 min e meio.
2. Uns 15 min em qualquer tamanho. Espera curta, quase toda enquanto os outros escrevem.
3. A revelação uma a uma é boa e faz a sala reagir. Falta a leitura em voz alta das opções.
4. Achar a verdade vale 2 e enganar vale 1 por pessoa: numa mesa grande, mentir bem rende mais; numa de 3 ou 4, saber a verdade domina. Aceitável.
5. Última pergunta com pouco peso (ajuste 10).
6. Ideal 5 a 8. Com 3 há três mentiras, algumas do próprio jogo, e enganar rende pouco. O padrão de 8 é bom; 5 para a primeira da noite.
7. **Atrapalha**: 74 perguntas, 9 partidas, sem pacote temático e com repetição entre salas (ajuste 1). É o conteúdo que mais precisa crescer.

### Uma Dica
**Veredito: suave e simpático; bom para misturar gerações, fraco para levantar a sala.**
1. A graça é a dica repetida que some e o palpite absurdo. Uma por rodada; a primeira em cerca de 1 min.
2. Quem adivinha espera quase 1 min olhando para nada; com 10 pessoas, isso acontece uma vez em 15 min.
3. A conferência em grupo e o "segure a cara" criam conversa. O palpite devia ser dito em voz alta antes de digitado: bastaria a frase "Diga em voz alta e escreva".
4. A dica óbvia some, a obscura não ajuda: tensão certa.
5. Cooperativo, sem perdedor.
6. "Uma volta" dá 3 rodadas com 3 pessoas (curto demais) e 10 com 10. Ideal 5 a 7. Com 3, duas dicas por pessoa salvam.
7. 369 palavras no geral: folga grande.

### Termômetro
**Veredito: ótima ideia que o padrão atual deixa silenciosa.**
1. A revelação: uma por pessoa. A primeira em cerca de 1 min.
2. **Atrapalha**: enquanto alguém pensa na dica, ninguém faz nada, e essa etapa não tem limite (`prazo` null em `proxima`). Com 16, são 21 min com 43% de espera [estimado].
3. No modo "Cada um por si", cabeça baixa (ajuste 3).
4. Deixar o ponteiro sempre no meio rende 1,03 ponto por rodada, contra 2,01 de quem erra 18 em média quadrática; esse robô vence 2% com 6 [medido]. Sem atalho.
5. Quem dá a dica ganha a média dos outros: justo.
6. Ideal 4 a 8. Acima de 10, uma dica por pessoa é longo; os "Todos juntos" com 16 vira briga de quem segura o ponteiro.
7. 135 escalas; 22 partidas com 6. A mesma escala com outra pessoa é outra rodada.

### Espiões
**Veredito: grande jogo, mas não é jogo de festa barulhenta; oferecer curto e com tempo.**
1. A graça é o time ligar errado, e a armadilha. A primeira em 2 ou 3 min.
2. **Atrapalha**: quem não dá dica fica uns 74% do tempo sem ação própria [estimado]: a vez do outro time e a espera da própria dica. Sem limite por padrão.
3. A discussão do time é em voz alta e a marcação no celular ajuda.
4. Dicas maiores encurtam: de 8,2 para 5,8 dicas por partida quando a dica cobre três palavras. A armadilha encerra 28% das partidas com 75% de acerto por toque [medido, erros ao acaso]: final dramático frequente.
5. Quem está atrás pode arriscar dica grande: virada existe.
6. Padrão de 25 sem limite é para quem já joga (ajuste 8). Ideal 6 a 8. Com 4 não há discussão, só um adivinhando. Acima de 10, parte do time assiste.
7. 864 palavras: praticamente infinito.

### Quem Foi?
**Veredito: o prato principal da noite; o que mais faz a mesa se acusar.**
1. Pista torta, acusação e a revelação do culpado. Várias por partida; a primeira pista em cerca de 1 min e meio.
2. Uns 12 min em qualquer tamanho. Só o perito trabalha durante as seis marcações; as pistas saem uma a uma, e dá para conversar.
3. Excelente. O celular mostra as cartas; o resto é conversa.
4. Acusar às cegas na primeira pista acerta 5% a 7% em qualquer tamanho [medido]. Mas cada acusação errada é pública: se as pistas deixam 8 soluções plausíveis, 3 tentativas cobrem 38% com 6 pessoas, e 9 tentativas cobrem todas com 12 [conta]. Mesa grande pode vencer varrendo.
5. Por time, sem placar que importe. O culpado que acha a testemunha no chute: 33% com 6, 20% com 8 [conta].
6. Ideal 7 a 9. Com 4 há 2 tentativas e nenhum papel extra: morno. Com 10 ou mais, sugerir 5 cartas de cada.
7. 124 armas dão 6 partidas com 6 antes de repetir, mas a combinação é sempre nova.

### Telefone Rabiscado
**Veredito: a maior gargalhada garantida; enxugar a abertura dos cadernos com mesa grande.**
1. A graça fica toda no fim: com 6, só depois de uns 6 min. É o jogo que mais demora a pagar, e o que paga mais: 6 cadernos de 7 páginas.
2. Quase sem espera na produção. Na abertura, todos assistem juntos.
3. Cabeça baixa na primeira metade, sala inteira rindo na segunda. O dono do caderno vira a página: bom, faz dele o narrador.
4. Voto no amigo não tem defesa, e não importa.
5. Pontuação decorativa. Certo assim.
6. **Atrapalha** com 9 ou mais (ajuste 6). Ideal 5 a 8. Com 3 a pessoa revê o próprio caderno.
7. 239 frases, 3 oferecidas por pessoa: 13 partidas com 6. As frases próprias da mesa não acabam.

### Pensei Igual
**Veredito: rápido e simpático; funciona com quem se conhece, e um casal combinado o quebra.**
1. A dupla que escreveu o mesmo: algumas por categoria, 6 categorias. A primeira em cerca de 1 min e meio.
2. Cerca de 11 min; escrever três respostas tem 60 s.
3. Escrita em silêncio, revelação boa. "Conferir" gera discussão saudável sobre o que é igual.
4. Escrever as três mais óbvias é sempre o melhor contra gente que faz o mesmo: quem foge para o meio vence 3% ou menos com 6 [medido, popularidade suposta]. O prêmio de dupla (3 pontos) não chega a mudar a escolha, porque não dá para mirar em uma pessoa só. Dois combinados fora do jogo fazem 90 pontos contra 40 dos outros: não é achado para corrigir, só para saber.
5. Linhas e colunas dão alguma virada; não medi.
6. Ideal 4 a 6. Com 8, sobram poucas duplas (cerca de 11% a 22% das respostas).
7. 248 categorias, duas oferecidas por vez: 20 partidas.

### Escala da Vergonha
**Veredito: o melhor da leva para rir em voz alta; o padrão pune mesa grande.**
1. Cada resposta é uma piada: 6 por rodada com 6 pessoas. A primeira em menos de 1 min. Melhor razão de graça por minuto junto com Duelo.
2. Longo no padrão: 19 min com 6 e 24 com 9.
3. Exemplar: fala-se tudo, o celular só guarda o número.
4. Sem atalho: ordem ao acaso perde sempre [medido].
5. **Atrapalha**: vidas com teto (ajuste 2).
6. Ideal 5 a 7. Com 4 é fácil demais (87%). Com 9, quem ordena não responde e a mesa quase sempre perde.
7. 101 temas, dois oferecidos por rodada: 10 partidas no padrão. O mesmo tema com outro número é outra piada.

### Quanto de Você
**Veredito: conversa excelente presa numa fila lenta.**
1. A graça é a revelação ("quantas vezes você já dormiu em reunião?") e a história que vem depois. Uma por pergunta; a primeira em cerca de 2 min.
2. **Atrapalha**: colocar é um por vez. Com 8, sete esperam cada seta, e são 23 min com 53% de espera [estimado].
3. O número abre assunto. Na revelação, uma linha "Conte a história do seu número" faria a sala falar [julgamento].
4. O acaso rende bem (ajuste 9). Quem põe por último tem mais informação; o primeiro pode ajustar: bom equilíbrio.
5. Cooperativo; a porcentagem não diz muito.
6. 5 perguntas na primeira vez. Ideal 5 a 6. Com 4 a fila quase se arruma sozinha.
7. 202 perguntas, 25 partidas; com o mesmo grupo, as respostas perdem a surpresa antes disso.

### Jegue na Frente
**Veredito: a melhor torcida da coleção, se a corrida estiver na TV; com 8, espera demais.**
1. O jegue de baixo que carrega o líder. Uns 25 dados por partida; o primeiro em segundos.
2. Umas 50 vezes por partida em qualquer tamanho, 17 por pessoa com 3 e só 6 com 8 [medido]. Com 8, passam-se mais de 2 min entre uma vez e outra [estimado].
3. O dado faz gritar. Sem TV, cada um olha a pista no próprio celular.
4. **Atrapalha** quem é novo: só rolar o dado perde sempre. Apostar no líder da etapa vence 89% contra três que só rolam; fazer a conta, 99% [medido]. A tela da vez podia dizer "Rolar rende 1. Apostar no líder rende até 5".
5. A aposta na corrida toda (8 moedas) dá virada, e fica em segredo até o fim: bom.
6. Ideal 4 a 5. Tempo de 60 s de padrão; 30 s com 6 ou mais.
7. Sem conteúdo que acabe. Os bodes renovam.

### Sem Combinar
**Veredito: cinco minutos de tensão que grudam; bom como pausa entre dois barulhentos.**
1. O suspiro quando a carta certa cai, e a carta 34 sobre a 33. Dezenas por partida; a primeira em 1 min.
2. Todo mundo atento o tempo todo.
3. O olho no olho é o próprio jogo, e a tela com um número só respeita isso. Sofre com barulho e bebida.
4. Contar segundos em silêncio funciona: com relógio interno muito igual (variação de 10%), a mesa vence de 52% a 75%; com 20%, 7% ou menos [medido]. A dificuldade ficou parecida entre os tamanhos, inclusive nos de 5 a 8, que são regra nossa.
5. Cooperativo.
6. Ideal 3 a 5. Não há opção a mexer. Com 8 funciona, mas basta um distraído.
7. Sem conteúdo que acabe; o grupo melhora e volta.

### Fogos às Cegas
**Veredito: ótimo jogo de mesa, errado para festa; deixar para noite de poucos.**
1. Satisfação, não riso. Uma carta certa a cada poucas vezes.
2. **Atrapalha**: umas 60 a 70 vezes por partida [medido], cerca de 32 min [estimado], sem relógio no padrão.
3. Todos olhando para baixo e proibidos de comentar.
4. Dar dica de carta jogável e soltar já faz de 14 a 18 pontos de 25 com robô simples [medido]: a curva é boa.
5. Cooperativo; a pontuação mede bem.
6. Padrão "Iniciante" na primeira vez. Ideal 3 ou 4. Morre com álcool.
7. Alta para quem gosta.

### Apagão
**Veredito: a escada de missões ensina bem; serve ao grupo de 3 a 5 que quer pensar junto.**
1. O corte arriscado que dá certo. Alguns por missão; o primeiro em 1 min.
2. 12 a 14 vezes na missão 1, 27 na 8 [medido]. Partidas curtas compensam a espera.
3. Pouca conversa, por regra. O risco compartilhado dá reação.
4. Robô que calcula vence 100% da missão 1, 95% ou mais até a 3, e cai para 38% a 55% entre a 6 e a 8 com 5 pessoas [medido]. Escada boa, com começo fácil de propósito.
5. Cooperativo; "Jogar de novo" abrir a missão seguinte é um acerto.
6. Padrão certo. Ideal 4.
7. Oito missões, umas 3 noites; o sorteio dos fios renova.

### Fileira
**Veredito: a mais esperta das cartas, longa no padrão e difícil de aprender só pela tela.**
1. O grupo grande que limpa a mão. Um ou dois por rodada; o primeiro em poucos minutos.
2. Ver ajuste 5. Com 3 pessoas são só 13 vezes por rodada; com 4, 30 [medido com robô].
3. Mão que não pode ser rearrumada: olhos na tela por natureza.
4. Só pegar da mesa vence 0%. Planejar a mão vence 38% contra três que baixam o maior grupo (justo seria 25%) [medido]: premia habilidade sem esmagar.
5. Perde-se ponto por carta na mão; quem fica atrás arrisca na rodada seguinte.
6. Ideal 4. Com 2 é outro jogo.
7. Sem conteúdo que acabe.

## O conjunto
**Sobreposição.** Escala da Vergonha, Quanto de Você e Sem Combinar são todos "pôr em ordem juntos": na mesma noite, escolher um; o primeiro é o mais festivo. Uma Dica, Termômetro, Espiões e Pensei Igual são de associação de ideias: no máximo dois por noite. Duelo e Lorota são "escreva e vote": um no começo, outro bem depois. Impostor e Quem Foi? são de suspeita: o segundo é a versão longa do primeiro. Fogos e Apagão disputam a mesma mesa de 5; Apagão entra mais fácil.

**Cabem.** Com 6 pessoas, 13 dos 16; com 10, 8 (Impostor, Duelo, Lorota, Uma Dica, Termômetro, Espiões, Quem Foi? e Telefone Rabiscado).

**O que falta.**
- Corpo e voz: nenhum jogo manda levantar, imitar ou correr contra o relógio. Mímica em times, com três voltas da mesma lista (descrever, uma palavra, gesto), usaria um celular só, as palavras do Uma Dica e serviria para 10 ou mais. Não está na fila; eu poria em primeiro.
- Blefe de aposta, cara a cara: Skull ou Kakerlakenpoker, já na fila.
- Azar puro de 5 minutos: Flip 7, já na fila.
- Dos propostos, Concept e Spyfall somam pouco agora: sobrepõem associação e Impostor.

**Noite com 6 (cerca de 80 min de jogo).** Termômetro em "Todos juntos" (8), Escala da Vergonha com 3 rodadas (11), Telefone Rabiscado (13), pausa, Duelo (9), Quem Foi? duas vezes (24), Impostor com 5 rodadas (17).

**Noite com 10 (cerca de 80 min).** Impostor com 2 impostores (12), Duelo com 1 rodada (7), Telefone Rabiscado "Até 4" (13), pausa, Espiões com 16 palavras, duas partidas (20), Lorota (15), Quem Foi? com 5 cartas de cada (12).

A lógica das duas: abrir com regra que se explica em uma frase, rir cedo, pôr o que exige atenção no meio e fechar com o que se joga falando.

## Só dá para saber com gente
1. Alguém leu as respostas do Duelo em voz alta sem ninguém pedir?
2. Quanto tempo levou da sala criada até a primeira risada?
3. No Quem Foi?, a mesa conversou ou foi acusando por eliminação?
4. Em que jogo alguém largou o celular e foi buscar bebida no meio?
5. No Termômetro "Todos juntos", todos opinaram ou uma pessoa mandou no ponteiro?
6. Na Escala da Vergonha, a mesa perdeu vidas demais ou ficou fácil?
7. Quando acabou, pediram "mais uma"? De qual jogo?
8. No Jegue, os novatos entenderam que apostar rende mais que rolar?

## O que não verifiquei
- Tempo real de qualquer etapa e graça real de qualquer texto.
- Jogo em navegador, telão e celulares; outros revisores cobrem.
- Estratégias que dependem de fala: conluio, leitura de cara, dica combinada entre amigos.
- Voto no amigo em Duelo e Telefone Rabiscado; placas, bodes e apostas da corrida toda bem jogadas no Jegue.
- Em Pensei Igual e Escala da Vergonha, os números dependem de quanto eu supus que as pessoas erram; a comparação entre tamanhos de mesa é mais confiável que o valor.
