// Frases do Duelo. ___ é a lacuna. Fica no servidor: ninguém vê a lista antes da hora.
const geral = [
  // Almoço de domingo e família
  'A tia provou a maionese do almoço de domingo e só disse: “___”',
  'O vô levantou no meio do almoço de domingo para anunciar que ___',
  'O que não dizer quando a sogra pergunta se você quer repetir',
  'O que tem de verdade no pote de sorvete do congelador da vó?',
  'O pior assunto para puxar enquanto o churrasco não sai',
  'Toda família tem um tio que ___',
  'A vó criou um perfil no Instagram para postar só ___',
  'O melhor jeito de fugir da louça do almoço de domingo',
  'O segredo da farofa da família, revelado depois de 40 anos',
  'Por que o primo não vai ser chamado para o próximo churrasco?',
  'O pavê deste ano ficou diferente porque levou ___',
  'A mãe ligou cinco vezes seguidas. Era só para contar que ___',
  'A mãe avisou: “em casa a gente conversa”. Chegando em casa, ela ___',
  'O pai consertou a pia sozinho. Agora, quando abre a torneira, ___',
  'Com um pano de prato no ombro, a mãe é capaz de ___',
  'A visita disse “já vou indo” há duas horas. Como fazer ela ir?',
  'A tatuagem que a família inteira fez junta e já se arrependeu',
  // Grupo do WhatsApp
  'A mensagem que fez metade da família sair do grupo do WhatsApp',
  'O novo nome do grupo da família depois da briga do Natal',
  'A tia mandou um áudio de 11 minutos. Resumo: ___',
  'O vô aprendeu a mandar áudio. Todo dia, às seis da manhã, ele ___',
  'A pior mensagem para mandar por engano no grupo do trabalho',
  '“Bom dia, grupo! Hoje acordei ___”',
  '“Esta mensagem foi apagada.” O que estava escrito?',
  'A corrente avisa: mande para dez pessoas ou ___',
  'O recado que a professora mandou no grupo dos pais às onze da noite',
  // Rodoviária e viagem
  'O aviso do motorista no meio de uma viagem de ônibus de 14 horas',
  'O pior lanche para abrir dentro de um ônibus fechado',
  'O pão de queijo da rodoviária custa 38 reais porque vem com ___',
  'O passageiro da poltrona 12 não para de ___',
  'Achados e perdidos da rodoviária: ninguém veio buscar ___',
  'O que a família esqueceu em casa e só percebeu depois de 300 km?',
  '“Já estamos chegando”, disse o pai. Na verdade, ___',
  'A pior frase para ouvir do motorista de aplicativo logo que você entra',
  'A pousada levou uma estrela. A avaliação dizia só: “___”',
  '“Pousada pé na areia.” O que a foto não mostrava?',
  'O GPS mandou virar à direita e a família foi parar em ___',
  // Padaria, feira, mercado, restaurante
  'O novo sabor de coxinha que vai dar fila na padaria',
  'A padaria perdeu todos os clientes quando começou a vender ___',
  'A confeitaria entendeu errado e escreveu no bolo: “___”',
  'O pedido mais estranho que já fizeram na barraca de pastel',
  'O grito do feirante que vendeu tudo em cinco minutos',
  'Depois do carro do ovo, agora passa na sua rua o carro que vende ___',
  'O que o moço do carro do ovo disse com o alto-falante ligado sem querer?',
  'Promoção do mercado: compre um frango assado e leve grátis ___',
  'O mercadinho não vende fiado, mas aceita pagamento em ___',
  'A plaquinha mais sincera que um restaurante por quilo poderia ter',
  'O pior sabor de pizza para pedir sem consultar a mesa',
  'Brigadeiro gourmet de 22 reais: chocolate belga com ___',
  'O camelô jura que o relógio de 20 reais também ___',
  'O rodízio expulsou um cliente. O que ele fez?',
  'O que não dizer quando o garçom traz a conta',
  'O melhor elogio para uma comida que você não conseguiu engolir',
  // Amigo-secreto
  'O pior presente de amigo-secreto de até 50 reais',
  '“O meu amigo-secreto é uma pessoa que ___”',
  'O que dizer ao abrir o terceiro par de meias da noite',
  'O vale-presente mais inútil do mundo: vale um ___',
  // Natal e réveillon
  'A promessa de ano-novo que não chega viva ao dia 2',
  'A simpatia da vizinha para o réveillon: à meia-noite, você tem que ___',
  'Cueca amarela chama dinheiro. Cueca xadrez chama ___',
  'Pulei as sete ondinhas. Na oitava, ___',
  'Os fogos do condomínio duraram nove segundos e acabaram em ___',
  'O que o Papai Noel do shopping faz no intervalo?',
  'O peru estava caro. Na ceia deste ano, a família serviu ___',
  'A uva-passa cansou de ser criticada. O que ela respondeu?',
  // Condomínio e vizinhos
  'O aviso que apareceu hoje no elevador do prédio',
  'A multa mais absurda que um condomínio já deu foi por ___',
  'A reunião de condomínio durou quatro horas por causa de ___',
  'O que o vizinho de cima faz às três da manhã?',
  'Depois do que aconteceu sábado, o síndico proibiu ___ na piscina',
  'O que o porteiro sabe sobre você e nunca contou?',
  'O interfone tocou à meia-noite. Era o porteiro avisando que ___',
  'No mural do prédio: “Troco vaga de garagem por ___”',
  'A pior frase para quebrar o silêncio num elevador lotado',
  // Trabalho e escola
  'A desculpa mais absurda para um atraso, e o chefe acreditou',
  'O pior jeito de responder “qual é o seu maior defeito?” numa entrevista',
  'O que vazou na reunião on-line com o microfone aberto?',
  'O parabéns no escritório acabou em confusão porque ___',
  'O motivo mais estranho para pedir folga numa terça-feira',
  'O que não dizer quando te pegam cochilando no trabalho',
  'O bilhete na agenda dizia: “Mãe, hoje o seu filho ___”',
  'O trabalho da feira de ciências que esvaziou a escola em dois minutos',
  '“O cachorro comeu a lição” já cansou. Qual é a desculpa nova?',
  // Serviços e consertos
  'A última frase que você quer ouvir do dentista, de boca aberta',
  'O cabeleireiro virou a cadeira para o espelho e disse: “___”',
  'O que está escrito de verdade naquela receita que ninguém consegue ler?',
  'O pedreiro prometeu acabar na sexta. Na sexta, ele ___',
  'O que segura esta casa em pé é fita-crepe e ___',
  'O técnico da internet vem “entre 8h e 18h”. Onde ele está agora?',
  'O telemarketing desligou na sua cara. O que você disse?',
  'Para segunda via, digite 1. Para ___, digite 2.',
  'As letras miúdas do contrato da academia dizem que você ___',
  'O pior slogan para uma autoescola',
  // Festas, casamento e música
  'O que o padrinho não devia ter contado no discurso do casamento?',
  'A pista do casamento esvaziou quando o DJ tocou ___',
  'A noiva jogou o buquê e quem pegou foi ___',
  'O celular tocou no meio do casamento. Qual era o toque?',
  'O tema de festa infantil que nenhuma criança pediu',
  'O mágico da festa infantil foi embora mais cedo porque ___',
  'O nome da dupla sertaneja que só canta sobre boleto',
  'O refrão que vai grudar neste verão: “Vem, ___”',
  'O nome do bloco de Carnaval para quem quer dormir cedo',
  'A fantasia de Carnaval feita cinco minutos antes de sair de casa',
  'Olha a chuva! É mentira! Olha ___! É verdade!',
  'O correio elegante mais estranho da festa junina: “___”',
  'Acabou o dinheiro da pescaria da quermesse. O prêmio agora é ___',
  'O melhor jeito de sair de uma festa sem dar tchau para ninguém',
  // Bichos
  'O vira-lata caramelo deu entrevista e revelou que ___',
  'O gato convocou uma reunião com a família. Qual é a pauta?',
  'A primeira frase que o papagaio da vizinha aprendeu',
  'O que a capivara pensa enquanto todo mundo tira foto dela?',
  'O nome perfeito para uma galinha que manda na casa',
  'A barata voou. Qual é o plano?',
  'O que o pernilongo cochicha no seu ouvido de madrugada?',
  // Jornal, novela e TV
  'O título de uma novela das nove que se passa numa fila de banco',
  'No último capítulo da novela, todo mundo descobre que o mordomo ___',
  'Manchete do jornal do bairro: “Morador é flagrado ___”',
  'Previsão do tempo: sol de manhã e ___ no fim da tarde',
  'A modalidade olímpica em que o Brasil levaria ouro sempre',
  'Reality novo: doze pessoas trancadas numa casa com um só ___',
  'O narrador de futebol foi narrar um casamento. Na hora do beijo: “___”',
  'Filme de terror brasileiro: chegou visita e tinha acabado ___',
  // Dentro de casa
  'O que tem na gaveta da cozinha onde se joga de tudo?',
  'Na lata de biscoito não tinha biscoito nem linha de costura. Tinha ___',
  'O remédio da vó para qualquer coisa: chá de boldo com ___',
  'Acabou a luz. Quinze minutos depois, a família já estava ___',
  'Para que serve a bicicleta ergométrica, além de pendurar roupa?',
  'O chuveiro só tem duas temperaturas: lava de vulcão e ___',
  'A senha do wi-fi que dá vergonha de ditar para a visita',
  'Onde o controle remoto estava esse tempo todo?',
  'A frase que ninguém devia bordar numa almofada',
  // Praia, rua e cidade
  'Na praia: “Olha o mate, olha o queijo coalho, olha ___!”',
  'O guarda-sol saiu voando e só parou quando acertou ___',
  'O pior nome para um barco de passeio',
  'A cidadezinha que se orgulha de ter a maior estátua de ___ do Brasil',
  'O museu mais chato do Brasil é dedicado a ___',
  'A lenda urbana que só existe no seu bairro',
  'O superpoder mais inútil para quem pega ônibus lotado',
  'A frase de para-choque que faz o trânsito parar para ler',
  'O conselho que o taxista dá sem ninguém pedir',
  'A fila do banco andou rápido hoje porque alguém ___',
  // Avulsas
  'O que você diria, cara a cara, para um boleto vencido?',
  'Horóscopo sincero de hoje: “Evite ___”',
  'A cartomante olhou as cartas, respirou fundo e disse: “___”',
  'O gênio da lâmpada só tinha um desejo no estoque: ___',
  'O disco voador pousou em Minas. A primeira coisa que o ET pediu foi ___',
  'O aplicativo que ninguém pediu: ele avisa toda vez que ___',
  'O que não responder quando perguntam “notou algo diferente em mim?”',
  'A melhor desculpa para não ajudar na mudança do amigo',
  'O pior brinde para dar numa festa de 15 anos',
];

const adulto = [
  // Encontro e namoro
  'O que não dizer no primeiro encontro, depois de duas caipirinhas',
  'A pior frase para dizer ao acordar do lado de alguém',
  'A mensagem que você mandou para o ex às duas da manhã',
  'O apelido carinhoso que acaba com qualquer clima',
  'A foto de perfil que garante zero match no aplicativo',
  'No aplicativo: “Procuro alguém que goste de vinho, viagem e ___”',
  'O encontro estava ótimo até a hora em que chegou ___',
  'O namoro só durou um fim de semana porque um dos dois ___',
  'A cantada que só funciona na fila do pastel',
  'O pior lugar para dar de cara com o ex',
  'O que responder quando a tia encontra a gaveta da mesinha de cabeceira?',
  'A desculpa para a marca no pescoço que não convenceu ninguém',
  'O status de relacionamento que está faltando nas redes',
  // Casal
  'O motel ficou famoso por causa da suíte temática de ___',
  'O que o casal esqueceu no motel e teve vergonha de ir buscar?',
  'O que não gritar na hora H',
  'A luz estava baixa, o clima perfeito, e a caixinha de som tocou ___',
  'O casal resolveu apimentar a relação com ___',
  'A sogra abriu a gaveta errada e encontrou ___',
  'Primeira noite na casa dos sogros. De madrugada, todo mundo acordou com ___',
  'O vizinho reclamou do barulho. O que vocês estavam fazendo?',
  'O striptease parou no meio porque ___',
  'A posição inventada por quem tem dor nas costas se chama ___',
  'O que o casal jurou nunca contar para os filhos?',
  'As crianças dormiram. Finalmente os dois vão poder ___',
  'O bilhete deixado no travesseiro dizia só: “___”',
  'O pedido de casamento desandou quando o anel ___',
  'Voto de casamento sincero: “Prometo te amar mesmo quando você ___”',
  'A roupa íntima da sorte tem estampa de ___',
  'O produto da sex shop que nem a vendedora sabe explicar',
  'O título do filme picante mais brasileiro de todos os tempos',
  '“Não é nada disso que você está pensando!” Então o que era?',
  'A massagem relaxante ficou estranha quando ___',
  'Na praia de nudismo só tem uma regra: é proibido ___',
  // Bar, festa e ressaca
  'O bar fechou, ninguém queria ir embora e a gente resolveu ___',
  'O nome do drinque que o bar parou de servir depois de sábado',
  'Tomei um copo de catuaba e acordei ___',
  'A ressaca está tão forte que dá para ouvir ___',
  'O garçom já sabe: na terceira dose, você começa a ___',
  'O conselho amoroso que só se ouve no bar às quatro da manhã',
  'A despedida de solteiro acabou às sete da manhã em ___',
  'O after acabou quando alguém teve a ideia de ___',
  'A pior aposta para perder numa mesa de bar',
  // Firma
  'E-mail do RH depois da festa da firma: “Lembramos que é proibido ___”',
  'Na festa da firma, bastaram duas cervejas para o estagiário contar que ___',
  'O print que não podia ter caído no grupo da família',
];

// Pacotes que a sala liga e desliga. Frase nova entra no fim: a sala guarda posições.
const lista = t => t.trim().split('\n');
export const PACOTES = {
  geral,
  reveillon: lista(`
Dez, nove, oito… Alguém errou a contagem e gritou: “___”
O brinde da meia-noite ficou estranho quando o cunhado agradeceu por ___
A cartomante previu para o ano que vem: muita saúde e pouco ___
A retrospectiva do seu ano em três palavras
Este ano eu prometo parar de ___
O que o vizinho estourou à meia-noite, já que não tinha rojão?
A simpatia nova: guarde ___ na carteira e não falta dinheiro o ano todo
O champanhe era tão barato que o rótulo avisava: “___”
Resolução de ano-novo do cachorro da casa
O que o ano velho deixou escrito no bilhete de despedida?
O pior lugar para estar quando dá meia-noite
Todo mundo de branco, e a tia chegou vestida de ___
O pedido feito na primeira ondinha que se realizou errado
O ventilador quebrou em pleno janeiro. A família sobreviveu graças a ___
Férias em família: no terceiro dia, já estava todo mundo ___
A foto da virada seria linda se não fosse ___ no fundo
O que sobra na geladeira no dia 1º e ninguém tem coragem de abrir?
O discurso do vô antes da ceia começou com: “___”
Este verão está tão quente que o asfalto ___
O calendário do açougue deste ano veio com a foto de ___
Na academia, dia 2 de janeiro, o aluno novo perguntou: “___”
O drone da festa escreveu no céu, sem querer: “___”
Entrei no mar de roupa branca e saí ___
A lentilha dá sorte. Já a farofa dá ___
A pior surpresa para encontrar dentro do panetone
A previsão mais fácil de acertar para o ano que vem
O motivo da primeira briga do ano, à meia-noite e quinze
Dia 1º. Abri os olhos e do meu lado estava ___
`),
  praia: lista(`
O salva-vidas apitou desesperado. O que ele viu?
A garrafa chegou à areia com um bilhete dentro: “___”
O castelo de areia ganhou o concurso porque tinha ___
O siri entrou na sunga e ___
O que o tubarão disse quando viu a excursão chegando?
O sorveteiro da praia inventou o picolé de ___
A família levou para a praia: cadeira, isopor, sombrinha e ___
O passeio de barco prometia golfinhos. Só apareceu ___
A pior coisa para achar enterrada na areia
O bronzeado saiu com o formato de ___
A placa na entrada da praia avisa: “Cuidado com ___”
Aluga-se casa de praia. O anúncio esqueceu de contar que ___
A sereia largou o mar para trabalhar com ___
O que tem no isopor daquele senhor que não deixa ninguém chegar perto?
Alguém gritou “olha a onda!” e a tia perdeu ___
O pirata moderno não procura ouro, procura ___
Trancinha na praia: 20 reais. Com ___, sai por 30
Três anos numa ilha deserta. Quando foi salvo, o náufrago só pediu ___
A gaivota roubou o pastel e ainda ___
O protetor solar fator 200 é feito de ___
O instrutor de surfe olhou para mim e disse: “___”
A regra nova do frescobol: quem deixa cair a bolinha tem que ___
Por que o caranguejo anda de lado?
O nome do quiosque que ninguém tem coragem de frequentar
Fim da viagem: além de areia, o que veio na mala?
O polvo tem oito braços e usa todos eles para ___
A água estava tão gelada que ___
O vendedor de óculos escuros garante que com eles dá para ver ___
`),
  saopaulo: lista(`
O aviso no alto-falante do metrô: “Senhores passageiros, ___”
O que o paulistano faz quando sobra um minuto livre?
Preso no trânsito há três horas, o motorista começou a ___
Uma pizzaria foi multada por pôr ___ na pizza
O apartamento tem 12 metros quadrados, mas vem com ___
A pessoa vestida de estátua viva na Avenida Paulista só se mexeu quando ___
Em São Paulo fez sol, frio, chuva e ___, tudo antes do almoço
A startup recebeu milhões para criar um aplicativo de ___
O que gritaram no vagão lotado que fez todo mundo descer?
A capivara do rio Pinheiros mandou uma carta para a cidade: “___”
Fila de duas horas num domingo de manhã. O que estão vendendo?
O sanduíche de mortadela do Mercadão agora vem com ___
A frase que encerra qualquer reunião na hora
O estagiário apertou o botão errado e a firma inteira ___
O novo rodízio não é de carro nem de pizza: é de ___
Aluga-se vaga de garagem na Vila Madalena. Aceita-se ___
O que se acha na 25 de Março que não existe em nenhum outro lugar?
O grafite mais fotografado da cidade mostra ___
O helicóptero do trânsito informa: a marginal parou por causa de ___
O garçom da cantina cantou parabéns e depois ___
O vizinho do 142 reclamou, por escrito, de ___
Exposição de arte moderna: a obra principal é ___ no meio da sala
O que o motoboy já entregou e nunca vai esquecer?
O café custa 24 reais porque o barista ___
O turista foi atravessar a Avenida Paulista e acabou ___
“Estou chegando”, disse o paulistano. Onde ele estava?
O crachá abre a porta, a catraca e, por engano, ___
O nome do prédio de luxo mais exagerado da cidade
`),
  minas: lista(`
O mineiro disse que é “logo ali”. O que tem no caminho?
O mineiro chama tudo de trem, menos ___
O ET de Varginha voltou só para buscar ___
O segredo do pão de queijo da avó não é o queijo, é ___
A vaca parou de dar leite e começou a dar ___
O fantasma do casarão de Ouro Preto assusta os turistas com ___
O mineiro desconfiou da visita porque ela não quis ___
No fundo do tacho de doce de leite, acharam ___
O galo da fazenda foi demitido por ___
O garimpeiro procurou ouro a vida inteira e achou ___
O padre parou a missa para perguntar: “___”
A comadre só foi pedir uma xícara de açúcar e saiu com ___
O causo que o compadre jura que é verdade
A placa na porteira do sítio: “Entre, mas ___”
Caiu do carro de boi no meio da ladeira: ___
O que o mineiro responde quando não quer responder?
O prêmio da rifa da quermesse deste ano
O fogão a lenha está aceso desde 1950 e já cozinhou até ___
A festa da cidadezinha de 900 habitantes é a Festa Nacional de ___
Na roça, a internet só pega quando alguém ___
A vizinha espiou pela janela e viu ___
O jeito mineiro de dizer que a comida está ruim
O queijo ficou curado quando ___
A dupla caipira brigou por causa de ___
O cavalo chegou sozinho em casa trazendo ___
O mineiro foi ao mar pela primeira vez e perguntou: “___”
A placa da estrada de terra: “Daqui a 5 km, ___”
Todo mundo na cidade sabe, mas ninguém fala: o dono da venda ___
`),
  adulto,
};
