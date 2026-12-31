# Revisão dos textos

Li item por item os `conteudo.js` de lorota, duelo, fatos, topten, termometro, espioes, crime, rabisco, sintonia e umadica, e o `palavras.js` do impostor. Os textos de tela (`info.js`, `telas.js`, `sala.js`, `index.html`, mensagens de erro) eu li extraídos por um roteiro, sem abrir a sala: não vi nada disto numa tela.

**Veredito:** o material está bom e dá para jogar. Nenhum **Trava**. Nos 74 fatos do `lorota`, um está errado (a vaca, linha 70) e alguns têm explicação desatualizada ou forte demais.

Gravidade: **[A]** Atrapalha, **[D]** Detalhe. Quase tudo aqui é julgamento de leitura; fato conferido traz a fonte.

**Ao aplicar:** troque no lugar, sem apagar nem mover linha (a sala guarda posições). As trocas entram dentro das aspas ou da crase que já existem. Nos arquivos com `|`, a troca traz a linha inteira.

## jogos/lorota/conteudo.js

Forte. As 74 verdades foram conferidas na internet; 73 se sustentam, com as ressalvas abaixo.

- **[A] Linha 70, fato errado.** O Guinness noticiou a Viatina-19 em 7/8/2023, não em 2024, e ela já não é a mais cara: o recorde atual no Guinness é da Carina FIV do Kado (R$ 24,06 milhões, 22/11/2024). A resposta "vaca" continua certa, por isso não é Trava, mas a frase é falsa num jogo que vive da verdade. Fontes: [notícia de 2023](https://www.guinnessworldrecords.com/news/2023/8/worlds-most-expensive-cow-sold-for-an-astronomical-price-in-brazil-756554), [recorde atual](https://www.guinnessworldrecords.com/world-records/70813-most-expensive-cow-sold-at-auction).
  - Frase atual: `Em 2024, o Guinness confirmou como a mais cara do mundo uma brasileira avaliada em R$ 21 milhões. É uma ____.`
  - Troca: `Em 2023, o Guinness registrou como a mais cara do mundo uma brasileira avaliada em R$ 21 milhões. Era uma ____.`
  - Explicação atual: `É a Viatina-19, uma nelore nascida em Goiás. O recorde veio num leilão de 2023.`
  - Troca: `Era a Viatina-19, uma nelore nascida em Goiás. Desde então, outra nelore brasileira já bateu o recorde.`
  - Fonte: trocar pela notícia de 2023 acima.
- **[A] Linha 40, a frase entrega a resposta.** Pergunta "o homem que criou a lata de Pringles", e a resposta é "lata de Pringles".
  - Atual: `O homem que criou a lata de Pringles pediu que suas cinzas fossem enterradas numa ____.`
  - Troca: `Fredric Baur, inventor de uma embalagem famosa no mundo todo, pediu que suas cinzas fossem enterradas numa ____.`
- **[A] Linha 55, história contada como fato.** A caixa de sapatos é relato famoso; não achei documento firme.
  - Atual: `Durante a Segunda Guerra, um dirigente italiano escondeu a taça...`
  - Troca: `Conta-se que, durante a Segunda Guerra, um dirigente italiano escondeu a taça da Copa do Mundo debaixo da cama, numa ____.`
- **[D] Linha 9, explicação desatualizada.** A lei foi revogada no fim de 2025, segundo a imprensa ([A Tarde](https://atarde.com.br/brasil/lei-que-proibia-melancia-ha-130-anos-e-revogada-entenda-1373811)); a fonte atual diz que ela continua valendo.
  - Atual: `Achavam que a fruta transmitia febre amarela. A lei ficou esquecida por mais de 130 anos.`
  - Troca: `Achavam que a fruta transmitia febre amarela. A lei só foi revogada em 2025.` Trocar também a fonte.
- **[D] Linha 23, explicação desatualizada.** Desde março de 2026 a pesca com botos é patrimônio do Brasil ([Jornal do Comércio](https://www.jornaldocomercio.com/jornal-cidades/2026/03/1240434-praticada-no-rs-pesca-com-botos-e-reconhecida-como-patrimonio-pelo-iphan.html)).
  - Atual: `A parceria é patrimônio cultural de Santa Catarina.`
  - Troca: `A parceria é patrimônio cultural do Brasil desde 2026.`
- **[D] Linha 22, a fonte não fala em cavalo.** Ela cita motos e viaturas.
  - Atual: `Eles atravessam pântano e alagado, onde viatura e cavalo não passam.`
  - Troca: `Eles atravessam campo alagado, onde viatura e moto não passam.`
- **[D] Linha 66.** `Arqueólogos acharam` → `Pesquisadores acharam`.
- **[D] Mentiras prontas repetidas entre perguntas**; quem vê duas vezes desconfia:
  - Linha 13: `'jumento'` → `'galo'`
  - Linha 22: `'jumentos'` → `'cabras'`
  - Linha 26: `'avestruzes'` → `'jacarés'`
  - Linha 56: `'coveiro'` → `'padeiro'`
  - Linha 59: `'receitas de bolo'` → `'bolos decorados'`

## jogos/duelo/conteudo.js

Forte: a maioria das frases abre para respostas bem diferentes.

- **[A] Linha 16, resposta quase única (bronca).** `O que a mãe quer dizer com “em casa a gente conversa”?` → `A mãe avisou: “em casa a gente conversa”. Chegando em casa, ela ___`
- **[A] Linha 231, só cabe palavrão.** `A retrospectiva do seu ano em uma palavra que não pode ser dita na ceia` → `A retrospectiva do seu ano em três palavras`
- **[D] Linha 49, encaixe torto.** `Já teve o carro do ovo. Agora, na sua rua, passa o carro ___` → `Depois do carro do ovo, agora passa na sua rua o carro que vende ___`
- **[D] Linha 152.** O Museu Nacional existe e pegou fogo em 2018; não é a piada. `O museu mais chato do Brasil: Museu Nacional ___` → `O museu mais chato do Brasil é dedicado a ___`
- **[D] Linha 192, poucas saídas.** `Primeira noite na casa dos sogros. De madrugada, a cama ___` → `Primeira noite na casa dos sogros. De madrugada, todo mundo acordou com ___`
- **[D] Linha 255, só concorda com homem.** `Acordei no dia 1º abraçado com ___` → `Dia 1º. Abri os olhos e do meu lado estava ___`
- **[D] Linha 291.** Dentro do pacote de São Paulo soa estranho. `A pizzaria de São Paulo foi multada por pôr ___ na pizza` → `Uma pizzaria foi multada por pôr ___ na pizza`
- **[D] Linha 194.** `strip-tease` → `striptease`, como nos outros jogos.
- **[D] Linha 182, pacote errado.** `O que responder quando a tia pergunta “e os namoradinhos?”` está no adulto e não é adulta; o topten (linha 23) já tem o tema. → `O que responder quando a tia encontra a gaveta da mesinha de cabeceira?`
- **[D] Três frases de sete ondinhas** (69, 240, 250). Linha 250: `Pulei só três ondinhas porque ___` → `Entrei no mar de roupa branca e saí ___`

## jogos/fatos/conteudo.js

Médio. As perguntas de hábito são boas. Enfraquecem as que quase todo mundo responde 0 ou 1.

Todos dariam quase o mesmo número:
- **[A] Linha 121.** `Quantas malas você leva para uma semana de viagem? | mala/malas | 0-10` → `Quantas peças de roupa você leva para uma semana de viagem? | peça/peças | 0-100`
- **[A] Linha 168.** `Quantas vezes você pede para repetir antes de fingir que entendeu? | vez/vezes | 0-20` → `Quantas vezes por dia você abre a geladeira sem querer nada? | vez/vezes | 0-50`
- **[A] Linha 172.** `Quantas vezes você já fez prova para tirar carteira de motorista? | vez/vezes | 0-20` → `Quantos quilômetros você andaria a pé para não pagar um táxi? | km | 0-50`
- **[D] Linhas 145 (televisão), 146 (autógrafos) e 243 (águas-vivas):** muitos zeros. Dá para manter.

Frases tortas:
- **[D] Linha 103.** `Quantas embaixadinhas é o seu recorde, no chute? | ...` → `Qual é o seu recorde de embaixadinhas? | embaixadinha/embaixadinhas | 0-5000`
- **[D] Linha 252.** `Quantas pessoas é o seu recorde numa casa de praia? | ...` → `Qual é o seu recorde de gente dormindo na mesma casa de praia? | pessoa/pessoas | 0-80`
- **[D] Linha 269.** `Quanto você já pagou de estacionamento mais caro em São Paulo? | ...` → `Qual foi o estacionamento mais caro que você já pagou em São Paulo? | R$ | 0-500`
- **[D] Linha 225.** `Quantos amigos secretos você já fez num fim de ano só? | ...` → `De quantos amigos-secretos você já participou num fim de ano só? | amigo-secreto/amigos-secretos | 0-15`
- **[D] Linha 213, uva e lentilha não se contam igual.** `Quantas uvas ou lentilhas você come na virada para dar sorte? | ...` → `Quantas colheres de lentilha você come na virada? | colher/colheres | 0-50`
- **[D] Linha 174, parece perguntar quantos anos faltam.** `Quantos anos você espera viver? | ...` → `Até que idade você espera viver? | ano/anos | 40-150`
- **[D] Linha 317.** `Quantos amigos de amigos seus você já pegou? | ...` → `Quantos amigos dos seus amigos você já pegou? | pessoa/pessoas | 0-100`
- **[D] Linha 299, idade mínima baixa demais.** Só o intervalo: `5-60` → `10-60`
- **[D] Linhas 283, 284 e 289.** Pôr aspas na expressão: `“uai”`, `“trem”`, `“logo ali”`. Sem elas a frase tropeça.
- **[D] Linha 281, quase igual à 149.** `Em quantas cachoeiras de Minas você já entrou? | ...` → `Quantos minutos dura uma despedida no portão em Minas? | minuto/minutos | 0-300`

## jogos/topten/conteudo.js

Forte. As pontas são mesmo opostas e quase sempre engraçadas.

- **[A] Linhas 151, 144 e 115 puxam a pessoa a dizer número**, e a regra proíbe dizer o seu:
  - 151: `Quantas pessoas couberam no apartamento da temporada?|Um quarto para cada um|Dormi dentro do armário` → `Como coube todo mundo no apartamento da temporada?|Um quarto para cada um|Dormi dentro do armário`
  - 144: `O preço do pastel no quiosque|Pago sorrindo|Parcelo em doze vezes` → `Sua reação ao preço do pastel no quiosque|Pago sorrindo|Parcelo em doze vezes`
  - 115: `Como você conta de dez a zero? Faça uma parte.|Sussurrando|Acordo o outro lado do mundo` → `Como você grita “feliz ano novo”? Mostre.|Sussurrando|Acordo o outro lado do mundo`
- **[D] Linha 135.** `Dou para ver do espaço` → `Dá para me ver do espaço`

## jogos/termometro/conteudo.js

Médio. Os opostos simples funcionam; os temáticos são mais fracos.

Pontas que não estão na mesma escala:
- **[A] Linha 38.** `['Não caberia numa geladeira', 'Mora na geladeira']` → `['Nunca vai à geladeira', 'Mora na geladeira']`
- **[A] Linha 66.** `Não cabe na mala|Primeira coisa que vai na mala` → `Esqueço de pôr na mala|Primeira coisa que vai na mala`
- **[A] Linha 52.** `Começa em 1º de janeiro|Fica para o ano que vem` → `Começo no dia 1º|Enrolo até dezembro`

Difícil dar dica para o meio:
- **[D] Linha 112.** `Tempo firme|Quatro estações num dia só` → `Programa de dia de sol|Programa de dia de garoa`
- **[D] Linha 130.** `Logo ali|Logo ali, mas em Minas` → `Dá para ir a pé|Melhor levar lanche para o caminho`
- **[D] Linha 101.** `Trânsito de domingo|Trânsito de véspera de feriado` → `Vale enfrentar trânsito|Não vale nem atravessar a rua`
- **[D] Linha 122.** `Entrega em dez minutos|Entrega que esfria no caminho` → `Péssimo de pedir por entrega|Ótimo de pedir por entrega`
- **[D] Linha 84.** `Castelo que a onda leva|Castelo que vira ponto turístico` → `Some na primeira onda|Dura o verão inteiro`
- **[D] Linha 87.** `Bronzeado discreto|Bronzeado de camarão` → `Vai bem na sombra|Só presta no sol`

- **[D] Escalas repetidas.** Preço: linhas 8, 32, 85 e 119. Barulho: 7, 31, 60, 108 e 137. Também há muitos "ruim / ótimo". Não estraga uma partida; vale variar nas próximas levas.

## jogos/crime/conteudo.js

Bom. Armas e vestígios são variados e todos têm até 18 letras.

- **[A] Linha 40, falta causa para as armas de frio** (Freezer do porão, Picolé gigante, Gelo seco, Ar no 16). Este painel aparece em toda partida. `Choque ou calor` → `Choque/calor/frio` (com barra: a vírgula separa as opções da lista).
- **[A] Painéis que quase não ajudam a separar as armas:** 49 Clima, 57 Que ocasião, 58 Quem era a vítima, 59 Motivo, 70 Quem ouviu falar. Se vários caem juntos, quem dá a pista fica sem o que dizer. Trocar ao menos os dois piores:
  - 58: `p('Quem era a vítima', 'Síndico, Parente distante, Chefe, Vizinho barulhento, Celebridade, Turista')` → `p('Onde se compra', 'Farmácia, Mercado, Papelaria, Loja de ferragem, Feira, Não se compra')`
  - 70: `p('Quem ouviu falar', 'O porteiro, O grupo da família, A imprensa, O cachorro, A rua inteira, Ninguém')` → `p('Peso', 'Pena, Celular, Tijolo, Mochila cheia, Geladeira, Não se pesa')`
- **[D] Linha 9.** `Ar no 16` → `Ar-condicionado`
- **[D] Linha 29.** `Shampoo no fim` → `Xampu no fim`
- **[D] Linha 28.** `Seringa de tempero` → `Conta-gotas`

## jogos/sintonia/conteudo.js

A lista mais fraca: várias categorias são tão amplas que ninguém coincide.

- **[A] Amplas demais:**
  - 193: `Música que não sai da cabeça` → `Música que toca em todo casamento`
  - 208: `Pessoa famosa para convidar para jantar` → `Apresentador ou apresentadora de televisão`
  - 241: `Coisa que lembra o Brasil` → `Comida que lembra o Brasil`
  - 48: `Coisa que deixa qualquer um feliz` → `Coisa que se faz na folga`
  - 64: `Coisa que se diz ao telefone` → `Palavra que se diz ao atender o telefone`
  - 194: `Música que todo mundo canta errado` → `Música que todo mundo sabe de cor`
  - 200: `Filme que faz chorar` → `Filme de animação que faz chorar`
- **[D] Categorias de frase** (o que a mãe grita, o que o tio fala, mentiras) rendem riso, mas pouca coincidência. Eu manteria e não faria mais delas.
- **[D] Linha 98, quase igual à 99.** `O que se esconde na geladeira` → `O que sempre tem na porta da geladeira`
- **[D] Linha 80.** `Comida que criança não gosta` → `Comida de que criança não gosta`

## jogos/rabisco/conteudo.js

Forte: cenas concretas, dá para desenhar.

- **[A] Linha 81, regional e obscura** ("bexiga" nem sempre é balão). `Palhaço no velório da bexiga` → `Palhaço chorando por um balão estourado`
- **[D] Linha 86.** `Pastel com vento dentro voando` → `Pastel de vento voando`
- **[D] Linha 103.** `Churrasqueira pegando a chuva inteira` → `Churrasco embaixo de chuva`
- **[D] Linha 104.** `Brigadeiro roubado antes do parabéns` → `Alguém roubando brigadeiro antes do parabéns`
- **[D] Linha 52.** `Vampiro na fila do protetor solar` → `Vampiro passando protetor solar`
- **[D] Linha 56.** `Bruxa com a vassoura no conserto` → `Bruxa levando a vassoura ao mecânico`
- **[D] Linha 97.** `Pizza com sabor de sapato` → `Pizza de sapato`

## jogos/espioes/conteudo.js

Forte.

- **[D] Linha 75, `fogos` (réveillon) e `fogo` (geral, linha 9) podem cair na mesma grade.** `fogos` → `estalinho` (9 letras, igual às maiores da lista).

## jogos/umadica/conteudo.js

Forte.

- **[D] Linha 9.** `Pérola` está entre as fáceis e é difícil → `Canguru`
- **[D] Linha 45.** `Compadre` é difícil de adivinhar. Dá para manter.

## public/jogos/impostor/palavras.js

Forte. As duas primeiras palavras da linha são o par; as outras são vizinhas para o palpite.

Pares parecidos demais: as dicas saem iguais e a mesa não acha o impostor. As trocas só mudam a ordem ou as vizinhas.
- **[A] Linha 62.** `Sítio|Fazenda|Haras|Pomar|Pesqueiro` → `Sítio|Casa de praia|Fazenda|Haras|Pesqueiro`
- **[A] Linha 110.** `Fogos de artifício|Rojão|Bombinha|Balão de São João|Show de drones` → `Fogos de artifício|Show de drones|Rojão|Bombinha|Balão de São João`
- **[A] Linha 118.** `Esperança|Otimismo|Fé|Confiança|Alegria` → `Esperança|Fé|Otimismo|Confiança|Alegria`
- **[D] Linha 81.** `Samba|Pagode|Bossa nova|Chorinho|Axé` → `Samba|Bossa nova|Pagode|Chorinho|Axé`
- **[D] Linha 133.** `Guarda-sol|Barraca de praia|Tenda|Toldo|Guarda-chuva` → `Guarda-sol|Guarda-chuva|Barraca de praia|Tenda|Toldo`

Só para saber (as categorias do geral vieram dos Papelitos e foram **aprovadas pelo Guilherme em 28/12/2026**; não mexer sem perguntar):
- **[D] Linha 8.** Ronco, Bocejo e Soluço estão em "Atividades e profissões".
- **[D] Linha 4.** `Benjamim` é regional; em muitos lugares é "T" ou "tê".

## Telas

Claras, sem erro de português fora estes.

- **[A] `public/jogos/fileira/info.js`, linha 8.** Não se entende o que vale ponto. `Cada vez que sobrar vale 1 ponto.` → `Cada pegada que você não usar vale 1 ponto.`
- **[D] Mesma linha.** `Em 2 pessoas não há dobradinha` → `Com 2 pessoas não há dobradinha`
- **[D] `public/jogos/topten/info.js`, linha 5.** `Cada uma inventa` → `Cada pessoa inventa`

## Entre os jogos

- **[D] Grafia desigual.** Unificar em `ano-novo` (a festa), mantendo `feliz ano novo` na saudação: topten 108 e 121, termometro 33, sintonia 61, fatos 218, 220 e 230. Fatos 219 e termometro 58 falam do ano que começa e ficam como estão. Unificar em `amigo-secreto`: fatos 85 e 225, topten 19, termometro 30, sintonia 20.

## Duplicatas (roteiro rodado)

Comparei sem acento, maiúscula nem pontuação: 308 frases do duelo, 302 perguntas do fatos, 206 temas do topten, 271 escalas do termometro, 1239 palavras do espioes, 618 do umadica, 124 armas e 207 vestígios do crime, 239 cenas do rabisco, 248 categorias do sintonia, 74 fatos do lorota, 593 palavras e 161 pares do impostor.

- Repetida exata dentro do mesmo jogo: nenhuma, nem entre pacotes.
- Quase iguais: as citadas acima (`fogo`/`fogos`, cachoeiras, geladeira).
- No lorota, nenhuma mentira pronta é igual à verdade.

## Pacote, peso e cópia

- Nada pesado fora do adulto e nada que humilhe alguém ou algum grupo. Só uma frase no pacote errado (duelo 182).
- Não reconheci carta copiada de jogo comercial. Dois pontos para saber, os dois de memória:
  - Termometro: opostos genéricos como Gelado/Pelando, Liso/Áspero e Cheira mal/Cheira bem também existem no Wavelength.
  - Crime: a estrutura dos painéis (causa sempre presente, local, clima, duração, estado do corpo) lembra a do Deception. As opções são próprias.

## Listas fortes e fracas

- **Fortes:** umadica, rabisco, topten, espioes, impostor, duelo e lorota (depois de corrigir a vaca).
- **Médias:** crime (os painéis; as cartas são boas), fatos (perguntas de zero; as de São Paulo e Minas deixam de fora quem não é de lá) e termometro (temáticos e escalas repetidas).
- **Mais fraca:** sintonia.

## O que não consegui verificar

- Nada foi jogado: "difícil" e "ampla demais" são julgamento de leitura.
- Não encontrei as listas completas do Wavelength e do Deception para comparar carta a carta.
- Procurei por palavra-chave se as trocas principais repetem item existente, mas não passei todas no roteiro de duplicatas nem vi se cabem na tela. Rode os testes depois de aplicar.
- `lorota`: não abri o PDF indicado como fonte de Pindamonhangaba e de Tianguá (confirmei os dois em outras fontes). Não achei o ato oficial que revogou a lei da melancia, só a imprensa. Nas páginas indicadas não vi os "dois quintos de segundo" do Big Ben, o nome "Urubu Avisa", nem a pandorga como palavra do Rio Grande do Sul.
- `public/jogos/rabisco/desenho.js`: só vi os rótulos dos botões.
