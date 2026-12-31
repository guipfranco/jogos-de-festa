// Ordens por pacote e tipo de gesto. O começo da frase vem de TIPOS (public/jogos/finge/tipos.js): aqui fica só o resto.
// Boa ordem divide a roda: se todos fizerem o mesmo, quem finge não tem chance. Ordem nova entra no fim da lista: a sala guarda posições.
const l = t => t.trim().split('\n');
export const PACOTES = {
  geral: {
    mao: l(`
já fingiu que não viu alguém na rua
já comeu coisa que caiu no chão hoje ou ontem
já chorou vendo comercial
dormiu de meia esta semana
já respondeu “estou chegando” sem ter saído de casa
tem mais de mil fotos no celular
já quebrou alguma coisa e botou a culpa em outro
sabe de cor o CPF de outra pessoa
já dormiu no cinema
já usou a mesma toalha por mais de duas semanas
tem medo de barata que voa
já mandou mensagem para a pessoa errada
come a pizza começando pela borda
já fingiu que o microfone estava com defeito
já entrou no carro de um desconhecido por engano
prefere o frio ao calor
já repassou um presente que ganhou
sabe trocar um pneu
já ficou de castigo na escola
põe o feijão por cima do arroz
já saiu de casa com a roupa do avesso
conversa com bicho como se fosse gente
já perdeu um voo ou um ônibus de viagem
já cantou em karaokê
tem uma gaveta que não abre direito de tão cheia
já mentiu a idade
já pediu comida e disse que cozinhou
usa despertador com mais de três horários
já ficou preso num elevador
já riu num momento em que não podia
já stalkeou alguém desta roda
sabe assobiar com os dedos
já quebrou um osso
come fruta com sal
já ganhou alguma coisa em rifa ou bingo
já passou um dia inteiro de pijama este mês
já foi embora de uma festa sem se despedir
lê o final do livro ou procura o fim do filme antes
já cortou o próprio cabelo e se arrependeu
tem planta em casa que está mais morta do que viva
já ligou para a própria casa só para ouvir a voz de alguém
deixa mensagem sem responder por mais de três dias
já fez aula de dança
acredita em horóscopo, nem que seja um pouco
já esqueceu o nome de alguém no meio da apresentação
`),
    cabeca: l(`
você canta no chuveiro?
você acha que dirige melhor do que a média?
você sobreviveria uma semana sem celular?
você acredita em extraterrestre?
você já leu mensagem no celular de outra pessoa?
você toparia ser famoso?
você comeria um inseto por cem reais?
você devolve o carrinho do supermercado no lugar?
você gosta de coentro?
você já fingiu estar doente para faltar?
você dorme com alguma luz acesa?
você moraria sozinho numa ilha por um ano?
você lava a louça assim que acaba de comer?
você acha que abacaxi combina com pizza?
você já deu nome a um objeto?
você saltaria de paraquedas amanhã?
você confia na previsão do tempo?
você confere se trancou a porta mais de uma vez?
você já ensaiou uma conversa no espelho?
você dividiria a sobremesa sem reclamar?
você já chorou por causa de futebol?
você acha que ganharia uma discussão com a sua mãe?
você viajaria com todo mundo desta roda por um mês?
você gosta de surpresa no seu aniversário?
você já achou dinheiro na rua e ficou com ele?
você sabe onde está a sua carteira de vacinação?
você passaria uma noite numa casa mal-assombrada?
você pula os anúncios sem olhar o que é?
você já se arrependeu de um corte de cabelo este ano?
você aceitaria saber a data em que vai morrer?
`),
    dedos: l(`
quantos cafés você tomou hoje?
de 0 a 10, quanto você está com fome agora?
de 0 a 10, quanto você cozinha bem?
quantas vezes você já se mudou de casa?
de 0 a 10, como foi a sua semana?
quantos pares de sapato você usa de verdade?
de 0 a 10, quanto você é ciumento?
quantas horas você dormiu esta noite?
quantas séries você começou e largou este ano?
de 0 a 10, quanto você dança bem?
quantos copos de água você já bebeu hoje?
de 0 a 10, quanto a sua casa está arrumada agora?
quantos países você já visitou, contando o Brasil?
quantas pessoas desta roda você chamaria para uma mudança?
de 0 a 10, quanto você é pontual?
quantos primos você tem, até 10?
de 0 a 10, qual é a sua tolerância à pimenta?
quantas vezes você já caiu de bicicleta?
quantos quilos você acha que pesa a sua cabeça?
de 0 a 10, quanto você confia na sua memória?
quantos minutos você leva no banho, até 10?
de 0 a 10, quanto você sabe guardar segredo?
quantos ovos você comeria no café da manhã, com muita fome?
quantos aplicativos de comida ou transporte você tem no celular?
de 0 a 10, quanto você é mandão?
quantos dias por semana você queria trabalhar?
de 0 a 10, quanto você entende de futebol?
quantas vezes você apertou soneca hoje ou ontem?
de 0 a 10, quanto você era bagunceiro na escola?
quantos filhos é o número certo para uma família?
quantos brigadeiros você comeria agora, até 10?
de 0 a 10, quanto você está com sono agora?
quantas pessoas desta roda já viram você chorar?
quantos idiomas você consegue usar para pedir uma cerveja?
de 0 a 10, quanto você tem medo de altura?
quantas canecas sujas haveria no seu quarto num dia ruim?
de 0 a 10, quanto você gostou do último filme que viu?
quantos travesseiros você usa ou abraça para dormir?
de 0 a 10, quanto você é competitivo?
quantas vezes por semana você come fora ou pede comida?
quantos grupos de mensagem você tem no silencioso, até 10?
de 0 a 10, quanto você gosta de segunda-feira?
quantos dias você aguentaria sem tomar banho num acampamento?
quantos celulares você já quebrou ou perdeu?
de 0 a 10, quanto você é bom de dar conselho?
quantos sachês de ketchup existem na sua casa, até 10?
de 0 a 10, quanto você canta bem?
quantas músicas inteiras você sabe tocar em algum instrumento?
quantos minutos você espera um amigo atrasado antes de reclamar, até 10?
de 0 a 10, qual seria a sua chance num apocalipse zumbi?
`),
    apontar: l(`
quem sobreviveria mais tempo numa floresta
quem chegaria atrasado ao próprio casamento
quem você chamaria para esconder um tesouro
quem ganharia um programa de culinária
quem choraria primeiro num filme triste
quem daria o melhor presidente do condomínio
quem fala mais alto ao telefone
quem você queria ao lado num voo de dez horas
quem gastaria primeiro um prêmio da loteria
quem é mais parecido com a própria mãe
quem adotaria dez gatos
quem se perderia com o mapa na mão
quem venceria uma queda de braço nesta roda
quem conseguiria ficar um dia inteiro sem falar
quem você deixaria escolher a sua roupa
quem viraria amigo do garçom em cinco minutos
quem abriria um negócio esquisito que daria certo
quem tem a risada mais contagiante
quem já deve ter sido confundido com famoso
quem dormiria primeiro numa maratona de filmes
quem contaria a melhor história de terror
quem você ligaria às três da manhã com um problema
quem tem a mala mais pesada numa viagem de dois dias
quem saberia consertar a pia
quem mais demora para escolher no cardápio
quem seria o chefe de uma quadrilha de filme
quem falaria com o ET primeiro
quem decoraria a letra de uma música em um dia
quem tem mais cara de quem foi representante de turma
quem ficaria famoso sem querer num vídeo
quem você escolheria como parceiro num concurso de dança
quem tem mais planilhas do que precisa
quem compraria uma coisa inútil só porque estava barata
quem daria um ótimo dublador de desenho
quem conseguiria convencer um guarda de trânsito
quem tem a melhor memória para fofoca
quem moraria num motor-home
quem levaria um jogo de tabuleiro a sério demais
quem come mais rápido
quem escreveria um livro sobre a própria vida
quem é a pessoa mais difícil de acordar
quem seria o último a sair da festa
quem você deixaria cuidar da sua casa por um mês
quem inventaria a melhor desculpa em dois segundos
quem tem mais jeito com criança
quem ganharia de você no videogame
quem descobriria um segredo primeiro
quem faria amizade na fila do banco
quem você mandaria falar com o síndico
quem parece estar pensando em comida agora
`),
    careta: l(`
quem sentiu um cheiro estranho no elevador
quem recebeu a conta do restaurante
quem ganhou um presente de que não gostou
quem está tentando lembrar um nome
quem ouviu o próprio áudio
quem mordeu um limão achando que era laranja
você quando o despertador toca
você na foto do documento
quem viu o ex do outro lado da rua
quem está segurando o espirro
quem finge que entendeu a piada
quem achou dinheiro no bolso
quem pisou numa peça de montar
quem ouve “precisamos conversar”
você quando a internet cai
quem está de dieta e viu um bolo
quem levou bronca e quer rir
quem está ouvindo a mesma história pela quinta vez
um vilão de novela com um plano novo
quem acabou de mandar mensagem para a pessoa errada
quem tomou um susto com o preço
quem está orgulhoso demais do próprio almoço
quem entrou na água gelada
quem perdeu o ônibus por um segundo
quem está com sono numa reunião
quem abriu a geladeira e esqueceu por quê
um gato que não quer colo
quem está tentando ler sem óculos
`),
  },
  reveillon: {
    mao: l(`
já dormiu antes da meia-noite na virada
já cumpriu uma promessa de ano-novo até dezembro
já guardou semente de uva ou de romã na carteira
prefere Réveillon em casa a Réveillon na rua
já passou a virada trabalhando ou viajando
`),
    cabeca: l(`
você escolhe a cor da roupa pensando no que quer do ano?
você gosta de fogos com barulho?
você faria um mergulho gelado à meia-noite?
você come uva-passa no arroz sem reclamar?
`),
    dedos: l(`
quantas promessas de ano-novo você já quebrou, até 10?
de 0 a 10, que nota você dá para o seu último ano?
quantas ondas você pularia de verdade antes de cansar?
quantos dias depois da virada você ainda come a sobra da ceia?
de 0 a 10, quanto você está animado com o ano que vem?
`),
    apontar: l(`
quem vai abandonar a academia primeiro em janeiro
quem estoura a champanhe em cima dos outros
quem vai ter o ano mais agitado
quem chora na contagem regressiva
quem acordaria às seis no dia primeiro
`),
    careta: l(`
quem brindou com espumante quente
quem está esperando a ceia desde as nove
quem recebeu o abraço da meia-noite de um desconhecido
quem acordou no dia primeiro com o vizinho furando a parede
`),
  },
  praia: {
    mao: l(`
já perdeu o chinelo no mar
já levou caldo na frente de todo mundo
passa protetor mais de uma vez no mesmo dia
já fez xixi no mar
prefere piscina a mar
`),
    cabeca: l(`
você come camarão de vendedor ambulante?
você entra no mar gelado sem pensar?
você dorme na canga sem medo de queimar?
você já enterrou alguém na areia?
`),
    dedos: l(`
quantos milhos ou queijos coalho você come num dia de praia?
de 0 a 10, quanto a areia no pé incomoda você?
quantas horas seguidas você aguenta debaixo do sol?
de 0 a 10, quanto você nada bem?
quantos dias de praia você teve no último ano, até 10?
`),
    apontar: l(`
quem leva a casa inteira para a praia
quem fica amigo do dono da barraca
quem volta vermelho feito pimentão
quem faria o melhor castelo de areia
quem passaria o dia todo dentro d’água
`),
    careta: l(`
quem engoliu água do mar
quem pisou na areia do meio-dia
quem viu a gaivota levar o pastel
quem sentiu uma coisa encostar no pé dentro da água
`),
  },
  saopaulo: {
    mao: l(`
já dormiu e perdeu a estação do metrô
já foi à Paulista num domingo sem motivo nenhum
põe purê no cachorro-quente
já ficou mais de duas horas parado no trânsito
sai de casa com guarda-chuva mesmo com sol
`),
    cabeca: l(`
você fica parado do lado direito da escada rolante?
você encara fila de uma hora por um restaurante da moda?
você toparia morar em cima de um bar na Augusta?
você acha que garoa conta como chuva?
`),
    dedos: l(`
quantas linhas de metrô e trem você consegue dizer agora?
quantos pastéis de feira você comeria num sábado?
de 0 a 10, quanto o trânsito estraga o seu humor?
quantas estações do ano cabem num dia de São Paulo?
de 0 a 10, quanto você entende o mapa do metrô?
`),
    apontar: l(`
quem diz “dez minutinhos” e está em Osasco
quem se perderia na estação da Sé
quem sairia da 25 de Março com mais sacolas
quem conhece todas as padarias do bairro
quem andaria a Paulista inteira a pé conversando
`),
    careta: l(`
quem viu a porta do metrô fechar na cara
quem foi espremido no trem das seis
quem descobriu o preço do estacionamento
quem saiu de camiseta e o tempo virou
`),
  },
  minas: {
    mao: l(`
come queijo com goiabada pelo menos uma vez por mês
já repetiu o almoço só para não fazer desfeita
já chamou alguma coisa de trem hoje ou ontem
sabe a diferença entre tutu e feijão-tropeiro
já tomou banho de cachoeira no inverno
`),
    cabeca: l(`
você toma café depois das oito da noite?
você acredita quando um mineiro diz que é logo ali?
você saberia fazer pão de queijo sem receita?
você trocaria a praia por uma cachoeira?
`),
    dedos: l(`
quantos pães de queijo você come de uma vez, até 10?
de 0 a 10, quanto você gosta de quiabo?
quantas ladeiras de Ouro Preto você subiria sem parar?
de 0 a 10, quanto você é desconfiado?
quantos cafezinhos você aceita numa visita só?
`),
    apontar: l(`
quem puxaria conversa com a cidade inteira numa praça
quem comeria o doce de leite direto do pote
quem ficaria uma hora se despedindo no portão
quem viveria feliz num sítio sem internet
quem negociaria melhor o preço de um queijo
`),
    careta: l(`
quem abriu o pote de sorvete e achou feijão
quem comeu demais e ouviu “só mais um pouquinho”
quem subiu a ladeira e lembrou que esqueceu a chave
quem quer contar a fofoca, mas prometeu que não conta
`),
  },
  adulto: {
    mao: l(`
já mandou mensagem para ex depois de beber
já beijou alguém cujo nome não sabe
já saiu de um encontro inventando uma desculpa
já ficou com alguém do trabalho ou da faculdade
já foi pego no flagra
`),
    cabeca: l(`
você beijaria alguém desta roda?
você mandaria um nude com o rosto aparecendo?
você já fingiu que estava dormindo para escapar de sexo?
você voltaria com algum ex?
`),
    dedos: l(`
quantas pessoas você já beijou numa noite só, até 10?
de 0 a 10, quanto você se acha bom de cama?
de 0 a 10, quanto você está com vontade de beijar hoje?
quantos aplicativos de paquera você já teve?
quantos encontros você espera antes de levar alguém para casa?
`),
    apontar: l(`
quem tem as histórias mais picantes
quem paquera sem perceber
quem você levaria para uma casa de swing só por curiosidade
quem tem mais cara de santo sem ser
quem teria o melhor perfil num aplicativo de paquera
`),
    careta: l(`
quem ouviu o vizinho fazendo sexo
quem está tentando ser sexy e não consegue
quem abriu uma foto inesperada no meio do almoço
quem acordou e não lembra o nome de quem está ao lado
`),
  },
};
