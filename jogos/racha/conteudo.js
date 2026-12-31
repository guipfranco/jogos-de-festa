// Dilemas do Racha a Sala. Fica no servidor: ninguém vê a lista antes da hora.
// Uma linha por dilema: texto com ____ | sugestão | sugestão | sugestão. Sempre dá para responder sim ou não, e é a lacuna que decide o voto.
// Item novo entra no fim do pacote: a sala guarda posições.
const lista = t => t.trim().split('\n').map(l => { const [frase, ...sug] = l.split(' | '); return { frase, sug }; });

export const PACOTES = {
  geral: lista(`
Você ganha um milhão de reais, mas pelo resto da vida tem que ____. Aceita? | dormir de sapato | avisar em voz alta toda vez que vai ao banheiro | almoçar todo dia às nove da manhã
Pagam cinco mil reais por mês para você nunca mais ____. Aceita? | comer queijo | ouvir música | usar elevador
Um desconhecido dá dez mil reais agora se você ____. Topa? | raspar as sobrancelhas | ficar um mês sem celular | entregar a ele a chave da sua casa por um dia
Você herda uma mansão, mas nela mora para sempre ____. Fica com a casa? | um fantasma educado que só aparece no jantar | um galo que canta às quatro da manhã | um tio que você nunca viu
Todo mês cai um dinheirão na sua conta, e todo mês some do mundo ____. Continua recebendo? | uma música que você ama | um sabor de sorvete | uma espécie de passarinho
Seu salário dobra, mas o uniforme passa a ser ____. Aceita? | uma fantasia de galinha | roupa de mergulho completa | terno de lã, até no verão
Você nunca mais paga conta nenhuma, mas toda visita à sua casa ____. Aceita? | dura no mínimo três dias | traz um cachorro sem avisar | pode abrir todas as suas gavetas
A dívida some hoje se você ficar um ano sem ____. Fecha negócio? | doce | internet em casa | ver nenhum amigo pessoalmente
Uma empresa paga a sua casa própria, mas na fachada fica para sempre ____. Aceita? | uma foto sua de três metros comendo coxinha | um letreiro que pisca a noite toda | o telefone da sua mãe
Você acha uma carteira com cinco mil reais e um documento de ____. Devolve o dinheiro? | um político famoso | um chefe que já demitiu você | um vizinho que nunca diz bom dia
Um aplicativo paga cem reais por dia para mostrar a todo mundo ____. Você instala? | a sua localização | o que você pesquisa na internet | tudo o que você come
Você pode voar, mas só ____. Aceita o poder? | sem roupa | a um metro do chão | enquanto canta o hino nacional
Você fica invisível quando quiser, mas nessa hora ____. Quer o poder? | solta um cheiro forte de alho | esquece o próprio nome | a sua roupa continua aparecendo
Você lê pensamentos, mas só os de ____. Quer o poder? | quem está pensando mal de você | gente com fome | seus pais
Você fala todas as línguas do mundo, mas em todas elas ____. Aceita? | tem voz de criança | só consegue gritar | conta uma mentira a cada dez frases
Você conversa com os animais, mas descobre que todos eles ____. Ainda quer? | falam mal de você | só reclamam da vida | sabem os seus segredos e contam para os outros
Você nunca mais fica doente, mas para sempre ____. Aceita? | solta um espirro por minuto | tem cheiro de peixe | sente um pouco de frio
Você vive até os 150 anos, desde que nunca mais ____. Topa? | coma nada frito | saia da sua cidade | minta
Você volta a ter 15 anos sabendo tudo o que sabe hoje, mas perde ____. Volta? | todos os amigos que fez depois | todo o dinheiro que tem | a memória do dia mais feliz da sua vida
Você descobre a data em que o mundo acaba. Falta ____. Você conta para todo mundo? | um ano | uma semana | meia hora
Um botão resolve a fome no mundo, mas ____. Você aperta? | apaga a internet para sempre | todo mundo fica dez centímetros mais baixo | ninguém nunca vai saber que foi você
Um gênio realiza um desejo seu, mas o seu pior inimigo ganha ____. Você pede? | o mesmo em dobro | um beijo seu | a vaga de morar no seu prédio
Você pode voltar no tempo uma única vez, mas chega lá ____. Vai? | sem roupa e sem dinheiro | no corpo de um cachorro | com a idade que tem hoje e ninguém acredita em você
Uma máquina mostra como vai ser a sua vida daqui a vinte anos, mas em troca você ____. Olha? | não pode mudar nada | esquece um ano do passado | tem que contar tudo o que viu à família
Extraterrestres convidam você para uma viagem de ida e volta, mas quando voltar terão passado ____ na Terra. Embarca? | cinco anos | cinquenta anos | duas Copas do Mundo
Você pode trocar de vida por um mês com ____. Troca? | o seu chefe | um rei de um país muito frio | o seu cachorro
Você ganha um clone seu para fazer as tarefas chatas, mas ele ____. Fica com ele? | é mais simpático que você | conta tudo para a sua mãe | dorme na sua cama
Uma poção deixa você lindo, mas quem beber ____. Você toma? | perde o senso de humor | passa a falar cuspindo | nunca mais reconhece rostos
O seu travesseiro grava todos os seus sonhos, e de manhã eles são exibidos para ____. Continua usando? | o seu grupo da família | só você | os colegas de trabalho
Você pode apagar uma lembrança ruim, mas junto vai embora ____. Apaga? | uma viagem inteira | o gosto do chocolate | a cara de um amigo
Você descobre que o seu melhor amigo ____. Conta para alguém? | é um espião de outro país | nunca gostou do presente que você deu | tem uma família secreta em outra cidade
Seu amigo vai se casar com alguém que ____. Você fala alguma coisa? | já falou mal dele para você | não ri de nenhuma piada | deve dinheiro para a cidade inteira
Um amigo pede dinheiro emprestado para ____. Você empresta? | abrir uma loja de guarda-chuva no deserto | ir ao show da vida dele | pagar outro amigo
Um amigo convida você para ser padrinho, mas a festa ____. Você aceita? | é em outro país e você paga tudo | dura quatro dias sem banho quente | é no mesmo dia do seu aniversário
Seu amigo pergunta se o cabelo novo ficou bom. Está horrível, e hoje ele tem ____. Você diz a verdade? | uma entrevista de emprego | um encontro | a foto da formatura
Seu melhor amigo pede para morar com você por ____. Você deixa? | um mês, com dois gatos | um ano, sem pagar nada | uma semana, com a banda dele
Você descobre que o grupo dos seus amigos tem outro grupo sem você, chamado ____. Você tira satisfação? | Surpresa | Os Legais | Churrasco de sábado
Você pode saber tudo o que já falaram de você pelas costas, desde que ____. Quer ouvir? | todos saibam que você ouviu | também mostrem o que você já falou dos outros | escute tudo ao lado da sua mãe
Seu amigo quebrou o seu ____ e não contou. Você já sabe. Você fala? | celular velho | recorde no videogame | vaso feito pela sua avó
Você ganha uma viagem com tudo pago, mas quem vai junto é ____. Vai? | o seu ex-chefe | um casal que briga o tempo todo | uma excursão de quarenta crianças
Sua mãe pede a senha do seu celular para ____. Você dá? | ver umas fotos | procurar uma receita | ficar com ela só por garantia
Sua família quer pôr no grupo uma foto sua ____. Você deixa? | dormindo de boca aberta | com o corte de cabelo de 2009 | chorando no último Natal
Sua avó fez para você um casaco ____. Você usa na rua? | com a sua cara bordada nas costas | laranja, com pompons | igual ao dela
Seu sobrinho de cinco anos quer ____ com você em público. Você faz? | dançar no meio do shopping | sair vestido de abelha | cantar a mesma música por duas horas no ônibus
Seus pais resolvem ____ e querem o seu apoio. Você apoia? | vender tudo e morar num ônibus | montar uma banda de rock | adotar três cabras
Você descobre que um parente ____. Conta para a família na ceia? | ganhou na loteria e ficou quieto | não é parente de verdade | compra pronta a famosa torta caseira
Sua tia rica deixa tudo para você se, durante um ano, você ____. Aceita? | morar com ela sem reclamar | cuidar dos nove gatos dela | almoçar com ela todos os dias às dez e meia
A família inteira combinou de usar roupa igual na festa: ____. Você usa? | camiseta com a cara do vô | macacão jeans sem camisa | vestido de bolinhas para todo mundo
O bebê da sua prima vai se chamar ____, e ela quer a sua opinião sincera. Você dá? | Wi-Fi | Maionese | Adalgamir Júnior Neto
Seu chefe oferece uma promoção, mas você passa a ____. Aceita? | trabalhar no aniversário todos os anos | ter que demitir um amigo | dividir a mesa com ele
A empresa libera você para trabalhar só três dias por semana, mas nesses dias ____. Topa? | começa às quatro da manhã | ninguém pode falar com ninguém | é tudo em pé
Você ganha o emprego dos sonhos, mas ele fica ____. Vai? | a três horas da sua casa | numa ilha com vinte habitantes | no mesmo prédio do seu ex
Seu colega leva todos os dias para o almoço ____ e senta ao seu lado. Você reclama? | peixe requentado | ovo cozido e uma caixinha de som | uma marmita melhor que a sua
Você pode faltar ao trabalho quando quiser, mas cada falta ____. Usa isso? | faz um colega trabalhar dobrado | aparece num mural com foto | custa um dia das suas férias de daqui a dez anos
Um robô faz todo o seu trabalho em segredo, mas ____. Você usa? | uma vez por ano ele entrega você ao chefe | ele escolhe a sua roupa | ele assina tudo com carinhas
Seu chefe manda sem querer para você uma mensagem dizendo que ____. Você avisa que leu? | está apaixonado por alguém da equipe | vai demitir o seu amigo | acha você o mais engraçado da firma
Você trabalha de casa para sempre, mas a câmera fica ligada ____. Aceita? | o dia todo, só para o chefe | também na hora do almoço | na sua cozinha, para a firma inteira
Na entrevista de emprego perguntam se você sabe ____. Você não sabe. Diz que sim? | falar alemão | pilotar um barco | mexer em planilha
Você pode comer de tudo sem engordar, mas tudo tem gosto de ____. Aceita? | pão de forma | canela | coentro
Você nunca mais cozinha nem lava louça, mas quem cozinha é ____. Aceita? | um chef que só faz sopa | o seu pior amigo na cozinha | alguém que canta ópera o tempo todo
Pizza de graça para sempre, mas o recheio é sempre ____. Quer? | banana com canela | só cebola | surpresa, e às vezes é sardinha
Você janta com o seu maior ídolo, mas ele ____. Vai? | mastiga de boca aberta a noite toda | espera que você pague a conta | leva a mãe dele
Num jantar chique servem ____ para você. Você come? | formiga frita | um peixe que ainda olha para você | uma sopa fria e azul
Existe um restaurante maravilhoso e barato, mas o garçom ____. Você volta? | xinga todos os clientes | senta à mesa e conta os problemas dele | escolhe o prato por você
Achou no pote do congelador um feijão de ____. Está com cara boa. Você come? | três meses atrás | dois anos atrás | origem desconhecida
A melhor sobremesa da sua vida, mas a receita leva ____. Você come? | mostarda | água do mar | um ingrediente que ninguém quer contar qual é
Você nunca mais sente fome, mas também não ____. Aceita? | sente gosto de nada | pode ficar na mesa quando os outros comem | dorme mais de cinco horas
O último pedaço do bolo é de ____, que ainda não chegou à festa. Você come? | quem fez o bolo | uma criança de seis anos | alguém que sempre chega atrasado
Café de graça para sempre, desde que seja ____. Aceita? | frio e sem açúcar | tomado sempre em pé, na chuva ou no sol | servido só às três da manhã
Você se muda para um apartamento enorme e barato, mas o vizinho de cima ____. Fica? | sapateia todas as noites | cria abelhas | é o seu professor mais bravo da escola
A casa dos seus sonhos está pela metade do preço porque ____. Compra? | fica em frente a um cemitério | não tem nenhuma janela no quarto | o antigo dono ainda tem a chave
O prédio vota uma regra nova: todo morador tem que ____. Você vota a favor? | cantar parabéns para os vizinhos | cuidar do cachorro do síndico uma vez por mês | dizer aonde vai quando sai
Seu vizinho dá de presente uma vaga na garagem, mas em troca ____. Aceita? | almoça na sua casa todo domingo | usa o seu wi-fi para sempre | você tem que acordá-lo todo dia às cinco
Aluguel de graça se você dividir a casa com ____. Topa? | um mágico que ensaia o dia todo | oito calopsitas | alguém que nunca lava a louça
A casa é linda, mas o único banheiro ____. Você se muda? | tem porta de vidro | fica do lado de fora, a cinquenta metros | é dividido com o vizinho
Um buraco no seu quintal leva direto para ____. Você entra? | a casa do seu ex | a Roma antiga | um lugar escuro de onde sai um cheiro bom
Tem um barulho estranho no sótão. Um especialista resolve hoje, mas ____. Você chama? | cobra um mês de salário | vai ter que morar lá por uma semana | disse que prefere não contar o que é
Você ganha uma viagem de volta ao mundo, mas a mala só pode ter ____. Vai? | uma muda de roupa | roupas escolhidas pela sua mãe | cinco objetos, e um deles é uma melancia
Passagem de graça para qualquer lugar, mas você viaja ____. Vai? | em pé | ao lado de um papagaio que não se cala | sem saber o destino antes de pousar
Um hotel cinco estrelas de graça, com um detalhe: ____. Você fica? | o quarto não tem porta | acordam todos às cinco com uma banda | é proibido sorrir
Você mora um ano numa ilha paradisíaca com tudo pago, mas sem ____. Vai? | contato com ninguém | nenhum espelho nem câmera | papel higiênico
Uma carona de graça até a praia, mas o motorista ____. Entra no carro? | só ouve a mesma música | tirou a carteira ontem | não para nem para banheiro
O avião só decola se um passageiro aceitar ____. Você se oferece? | viajar com um bebê desconhecido no colo | ir amanhã no lugar de hoje | pesar-se na frente de todos
Férias de três meses por ano, mas sempre ____. Aceita? | na mesma cidade de cinco mil habitantes | em julho, no lugar mais frio do país | com os colegas de trabalho
Você pode atravessar qualquer cidade sem trânsito, mas o seu carro ____. Quer? | toca música de circo sem parar | é cor-de-rosa e tem orelhas | só anda de ré
Seu celular nunca mais descarrega, mas ____. Quer? | só faz ligação em viva-voz | pesa dois quilos | manda uma mensagem aleatória por dia
Internet de graça para sempre, mas o seu histórico de busca é ____. Aceita? | lido em voz alta no seu aniversário | público só para a sua família | impresso e entregue ao vizinho
Você passa um ano sem redes sociais em troca de ____. Aceita? | cinco mil reais | um mês de férias | um jantar com quem você quiser
Um aplicativo diz com 100% de certeza ____. Você abre? | quem mente para você | com quem você vai se casar | quantas vezes ainda vai ver os seus pais
Você ganha um milhão de seguidores, mas todos eles seguem você por causa de ____. Aceita? | um vídeo do seu tombo | uma mentira que você contou | uma dança que tem que repetir toda semana
Uma assistente digital resolve tudo para você, mas ____. Fica com ela? | corrige o seu português na frente dos outros | tem ciúme dos seus amigos | tem a voz da sua mãe
Toda foto sua sai perfeita, mas ao fundo sempre aparece ____. Aceita? | um homem de sunga | a sua ex-professora com cara de decepção | uma cabra
Você pode ver as mensagens apagadas de todo mundo, mas os outros ____. Aceita? | também veem as suas | sabem que você viu | podem ouvir os seus áudios nunca enviados
Você fica famoso no mundo todo por ____. Aceita a fama? | ter o maior bocejo já registrado | cair do palco de um programa de TV | um crime que não cometeu, já esclarecido
Vão fazer um filme sobre a sua vida, mas o seu papel fica com ____. Autoriza? | um cachorro | o seu maior rival | um ator lindo que não sabe atuar
Convidam você para um reality show em que os participantes ____. Entra? | não podem tomar banho | dormem todos na mesma cama | ouvem uma sirene a cada hora
Você canta no maior show do país, mas ____. Sobe ao palco? | não teve nenhum ensaio | vai estar de pijama | o microfone só pega a sua respiração
Uma marca paga bem para usar a sua cara na embalagem de ____. Aceita? | remédio para gases | ração de gato | papel higiênico
Você ganha uma estátua na praça da sua cidade, mas ela mostra você ____. Autoriza? | espirrando | abraçado com um ganso | na pose da pior foto do seu documento
Você entra para o livro dos recordes se ficar 24 horas ____. Tenta? | sem parar de falar | abraçado a uma árvore | dentro de um elevador com um palhaço
Sua música favorita vira sucesso mundial, mas passa a ser usada em ____. Você fica feliz? | propaganda de político | toque de caminhão de gás | todas as festas infantis
Você adota um cachorro perfeito, mas ele ____. Fica com ele? | late toda vez que você mente | só atende em francês | solta pum a cada dez minutos
Seu gato começa a falar, mas só fala ____. Você conta para alguém? | os seus segredos | mal das visitas | a previsão do tempo, e acerta sempre
Você pode ter um dinossauro de estimação, desde que ____. Quer? | ele durma no seu quarto | gaste metade do salário em carne | nunca mais viaje
Um pombo segue você por toda parte e, em troca, ____. Deixa ele ficar? | acha uma nota de dez por dia | espanta gente chata | avisa quando vai chover
Você acorda como ____ por uma semana e depois volta ao normal com dez mil reais. Topa? | uma galinha | o cachorro do vizinho | um peixe de restaurante japonês
Você nunca mais precisa dormir, mas durante a noite ____. Aceita? | não pode falar com ninguém | só pode limpar a casa | ouve uma goteira que não existe
Você ganha uma hora a mais por dia, mas só pode usá-la para ____. Quer? | fazer exercício | falar com parentes | ficar na fila
O seu dia perfeito se repete para sempre, mas ____. Aceita ficar preso nele? | só você percebe | chove o dia todo | sempre termina com uma topada no dedinho
Você nunca mais se atrasa, mas chega sempre ____. Aceita? | duas horas antes | pingando de suor | com a roupa do avesso
Uma vez por ano o tempo para e só você se mexe por ____. Você conta para alguém? | um dia inteiro | dez minutos | um mês
Você pode refazer uma prova da escola que mudaria a sua vida, mas volta com ____. Volta? | a roupa íntima por cima da calça | o corpo de hoje na turma de crianças | todos os boletos de adulto
Médicos garantem saúde perfeita se você ____ todas as manhãs. Faz? | tomar banho gelado | comer uma cebola crua | correr cinco quilômetros antes do sol
Dentes perfeitos para sempre, mas ao sorrir você ____. Aceita? | faz barulho de buzina | brilha no escuro | chora um pouquinho
Você nunca mais sente dor, mas ri sem parar quando ____. Aceita? | alguém dá uma notícia triste | alguém pede silêncio | fala com a polícia
Um chá cura a sua preguiça para sempre, mas deixa a sua pele ____. Toma? | levemente verde | com cheiro de cebola | brilhando à noite
Cabelo perfeito para o resto da vida, mas ele só cresce ____. Quer? | também nas costas | na cor azul | até a cintura, e não pode cortar
Você perde o medo de tudo, mas passa a ter pavor de ____. Troca? | crianças | portas abertas | gente dando bom dia
Um amor perfeito aparece, mas a pessoa ____. Você fica com ela? | acredita que a Terra é plana | mora com sete papagaios | fala de si mesma na terceira pessoa
No primeiro encontro, a pessoa é ótima, mas ____. Tem segundo encontro? | trata mal o garçom | trouxe a mãe | chama você pelo nome do ex duas vezes
Seu amor pede que você nunca mais ____. Você aceita? | fale com o seu ex | jogue videogame | veja a série dos dois sem ele
Seu par quer comemorar o aniversário de namoro ____. Você topa? | num rodízio com a sogra | acampando na chuva | cada um na sua casa, em silêncio
Você descobre que o seu amor mentiu sobre ____. Você perdoa? | a idade, em dez anos | gostar da comida que você faz | nunca ter sido casado
Casamento dos sonhos, tudo pago, mas a festa tem que ter ____. Aceita? | todos os seus ex na primeira fila | transmissão ao vivo na TV | só música de aula de hidroginástica
Você pode saber quem foi secretamente apaixonado por você, mas essa pessoa ____. Quer saber? | recebe um aviso na hora | vai aparecer na sua casa amanhã | é alguém desta sala, e todos vão ouvir
O elevador parou com você e ____ lá dentro. Dá para subir trinta andares de escada. Você sobe? | um desconhecido comendo ovo | o seu ex | uma pessoa que não para de falar de investimento
Na fila do mercado, alguém fura na sua frente. É ____. Você reclama? | uma senhora de oitenta anos com um carrinho cheio | um homem enorme com cara de poucos amigos | o padre do bairro
No cinema lotado, a pessoa ao lado ____. Você fala alguma coisa? | explica o filme para o namorado | tirou os sapatos | chora alto desde o começo
O caixa deu troco a mais: ____. Você devolve? | dois reais | cinquenta reais, e ele foi grosso | duzentos reais, num mercado enorme
No ônibus lotado você está sentado e entra ____. Você cede o lugar? | um rapaz com o pé engessado e fones no volume máximo | o seu chefe, com cara de cansado | alguém carregando um bolo de três andares
Um desconhecido no avião pede para trocar de lugar porque ____. Você troca? | quer sentar ao lado do namorado | tem medo de sentar no corredor | o vizinho dele não para de falar
Você vê uma pessoa famosa ____. Pede uma foto? | chorando num banco de praça | comendo com a família | saindo do banheiro
Alguém esqueceu o microfone aberto e está ____. Você avisa? | falando mal de você | cantando, e canta muito bem | brigando com o marido por causa da louça
Num museu, com ninguém olhando, você pode ____. Faz? | encostar no quadro mais famoso do mundo | sentar no trono do rei | experimentar a coroa
Você acha um caderno na rua. É o diário de ____. Você lê? | uma pessoa que mora no seu prédio | um completo desconhecido | alguém que jura saber o futuro
Uma lei nova multa quem ____. Você vota a favor? | manda áudio de mais de um minuto | anda devagar no meio da calçada | chega atrasado
O governo cria um feriado por mês, mas nesse dia é obrigatório ____. Você apoia? | visitar os parentes | ficar em silêncio | dançar na rua ao meio-dia
Você vira presidente por um dia, mas a única coisa que pode fazer é ____. Aceita o cargo? | proibir uma palavra | trocar o hino nacional | escolher o almoço de todo mundo
Você pode acabar com ____ para sempre, mas acaba também o Carnaval. Acaba com isso? | o trânsito | os boletos | os pernilongos
Todas as pessoas passam a dizer só a verdade ____. Você apoia a ideia? | às segundas-feiras | quando estão ao telefone | o tempo todo, menos os políticos
A humanidade pode se mudar para um planeta lindo, mas lá não existe ____. Você se muda? | café | música | nenhum bicho
Um robô idêntico a uma pessoa vira seu amigo. Você descobre que ele ____. Continua amigo? | foi pago para isso | grava tudo o que vocês conversam | gosta mais de outro humano
Você pode ressuscitar uma coisa extinta: ____. Você traz de volta? | o tiranossauro | a internet discada | o mamute
Você ganha uma discussão antiga para sempre, mas precisa ____. Aceita? | pedir desculpas mesmo tendo razão | provar tudo com uma apresentação de slides | nunca mais falar com a pessoa
Você pode ter a voz mais bonita do mundo, mas só quando fala ____. Quer? | palavrão | com bebês | sozinho
Ao apertar um botão, você ganha mil reais e um desconhecido ____. Aperta? | tropeça na rua | perde o celular | leva um susto enorme
Ao apertar um botão, todos os seus vizinhos se mudam, mas no lugar deles vêm ____. Aperta? | estudantes de bateria | os seus parentes | pessoas idênticas a você
Você pode saber a verdade sobre ____, mas não pode contar a ninguém. Quer saber? | vida fora da Terra | o que os seus amigos pensam de você | o dia da sua morte
Um cientista precisa de voluntários para testar ____. Paga bem. Você se inscreve? | uma máquina de teletransporte | um perfume que atrai cachorros | uma pílula que tira o sono por uma semana
Uma vidente que nunca errou diz para você não ____ amanhã. Você obedece? | sair de casa | ir ao próprio casamento | comer nada amarelo
Todos os seus objetos perdidos voltam hoje, mas junto vem ____. Aceita? | todo mundo que você já bloqueou | cada meia sem par da cidade | a pessoa que achou cada um deles
Você pode trocar o seu nome por ____ e receber vinte mil reais. Troca? | Pamonha da Silva | um número | o nome completo do seu ex
Você ganha uma tatuagem de graça de um artista famosíssimo, mas o desenho é ____. Faz? | escolhido pelos seus amigos | o rosto dele | uma surpresa nas costas
Você vence na loteria, mas para receber tem que ____. Vai buscar? | dar metade a quem você menos gosta | contar para todo mundo quanto ganhou | gastar tudo em uma semana
`),
  reveillon: lista(`
Seu ano novo vai ser perfeito, desde que à meia-noite você ____. Faz? | esteja sozinho num elevador | pule no mar de roupa e celular | ligue para o seu ex
Uma festa de réveillon incrível e de graça, mas todos têm que usar ____. Vai? | fantasia de lentilha | só roupa de papel | a roupa íntima por cima
A casa da virada tem piscina e vista para o mar, mas ____. Você fecha o aluguel? | são vinte pessoas para um banheiro | não tem ventilador nem sinal de celular | o dono passa a festa com vocês
A simpatia garante dinheiro o ano inteiro: basta passar o dia 1º ____. Você faz? | com uvas dentro do sapato | sem falar nenhuma palavra | abraçando desconhecidos
O seu primeiro beijo do ano vai ser em ____. Tudo bem para você? | um peixe | quem estiver à sua direita | uma foto do seu chefe
Você pode pular este ano e ir direto para o próximo, mas perde ____. Pula? | todas as férias | o seu aniversário | tudo o que aconteceria de bom e de ruim
À meia-noite você descobre uma coisa sobre o ano que vem: ____. Quer saber? | quem vai sair da sua vida | quanto dinheiro vai ganhar | qual vai ser o seu pior dia
Sua promessa de ano-novo se cumpre sozinha, mas em troca você ____ até dezembro. Aceita? | não come chocolate | usa a mesma calça | acorda às cinco todos os dias
A tia quer que cada um diga na ceia ____. Você participa a sério? | o maior erro do ano | quanto ganha por mês | uma verdade sobre a pessoa ao lado
Falta uma pessoa para fechar a casa da virada, e a única disponível é ____. Você chama? | o seu ex, que cozinha muito bem | aquele amigo que nunca paga | um casal recém-separado
Você assiste aos fogos do melhor lugar do mundo, mas ____. Vai? | sozinho e sem poder tirar foto | depois de dez horas em pé | ao lado de um homem que narra tudo
Fogos sem barulho nenhum para sempre, mas em troca à meia-noite todo mundo tem que ____. Apoia? | gritar por cinco minutos | bater panela | ficar em silêncio de mãos dadas
A ceia está pronta e linda, mas quem cozinhou ____. Você come? | não lavou as mãos | trocou o sal pelo açúcar em um dos pratos | deixou o gato em cima da mesa
Você ganha dez mil reais para passar a virada ____. Aceita? | trabalhando num pedágio | dormindo | ouvindo a retrospectiva do vizinho
No amigo-secreto, você tirou ____. Troca o papel escondido? | o seu chefe | a pessoa mais difícil de agradar | você mesmo
O ano que vem terá só onze meses. Some ____. Você apoia? | janeiro | dezembro, com festa e tudo | o mês do seu aniversário
Na virada, um drone vai escrever no céu para toda a praia ____. Você autoriza? | o seu nome e telefone | a sua última mensagem enviada | uma declaração de amor sua
Um verão inteiro sem trabalhar, mas em cidade sem ____. Vai? | praia, rio nem piscina | sorvete | sombra
`),
  praia: lista(`
Casa na praia para sempre, de graça, mas toda noite ____ aparece na porta. Fica com ela? | um caranguejo gigante e educado | um grupo de turistas perdidos | uma banda de lambada
Você respira debaixo d’água, mas fora dela ____. Quer o poder? | fala como golfinho | fica sempre com a mão enrugada | tem cheiro de maré baixa
A praia mais linda do Brasil está vazia porque ____. Você entra no mar? | alguém viu uma barbatana | a água é gelada como um freezer | é obrigatório nadar sem roupa
O vendedor oferece camarão no espeto ____. Você come? | que está no sol desde cedo | por um real cada | que ele mesmo diz não recomendar
Seu amigo dormiu na areia. Você pode ____ sem ele saber. Faz? | escrever um palavrão nas costas dele com protetor | enterrar o celular dele | encher a sunga dele de areia
Você nunca mais se queima de sol, mas a sua pele fica ____. Aceita? | cor de camarão para sempre | grudenta como bala | com gosto de sal
Uma sereia chama você para ____. Você vai? | jantar no fundo do mar | cantar em dupla num navio | conhecer os pais dela
Lancha de graça o dia todo, mas o piloto ____. Embarca? | aprendeu ontem pela internet | conta piada ruim sem parar | tem medo de água
Você acha um baú enterrado na praia com um aviso: ____. Você abre? | “devolva ou se arrependa” | “propriedade da prefeitura” | “eu avisei”
O único quiosque aberto tem ____. Você almoça lá? | uma barata simpática no balcão | preços de restaurante chique | um cantor que só sabe uma música
Um golfinho rouba ____ e nada para o fundo. Você vai atrás? | a sua aliança | a parte de baixo da sua roupa de banho | o seu celular desbloqueado
Você pode morar na areia, com tudo pago, mas sem ____. Topa? | chuveiro de água doce | porta | poder calçar sapato nunca mais
A excursão até a praia é de graça, mas no ônibus todos têm que ____. Vai? | cantar as seis horas inteiras | dividir o mesmo sanduíche de ovo | viajar já de sunga ou biquíni
Um desconhecido pede para você cuidar ____ enquanto ele dá um mergulho. Aceita? | de três crianças | de uma mala que faz barulho | de uma cobra na caixa
O mar está perfeito, mas a bandeira diz ____. Você entra? | “perigo, só para quem sabe nadar” | “água-viva, pouca” | “proibido, e ninguém sabe por quê”
Sua sunga ou biquíni se desfaz na água. A única roupa por perto é ____. Você sai com ela? | uma bandeira de time rival | um guarda-sol aberto | a camisa molhada de um desconhecido
Você ganha uma ilha, mas ela já tem ____. Aceita? | dois mil macacos | um morador que se diz rei | um vulcão que ronca
O melhor lugar da praia está livre, bem ao lado ____. Você senta ali? | de uma caixa de som enorme | do seu chefe de sunga | de vinte crianças com balde
`),
  saopaulo: lista(`
Você mora a cinco minutos do trabalho em São Paulo, mas num apartamento de ____. Aceita? | nove metros quadrados | três amigos e um banheiro | subsolo, sem janela
Metrô sempre vazio para você, mas em toda viagem ____. Aceita? | alguém toca flauta ao seu lado | o trem anuncia o seu nome completo | tem que ir em pé, sem segurar em nada
Acabou o trânsito em São Paulo, mas todo mundo tem que andar de ____. Você apoia? | patinete | cavalo | bicicleta de dois lugares com um desconhecido
A melhor pizza da cidade, mas a fila é de ____. Você espera? | duas horas em pé, no frio | quarenta minutos, com um violinista | três horas, e o seu ex está nela
Vaga de graça na Vila Madalena para sempre, mas ____. Quer? | é a oito quarteirões da sua casa | o flanelinha escolhe a hora de você sair | o carro sai de lá com cheiro de fritura
Um banho no rio Pinheiros vale ____. Você entra? | cinquenta mil reais | um apartamento nos Jardins | dez anos sem pegar trânsito
A Avenida Paulista fecha para um show só seu, mas você tem que cantar ____. Sobe? | música de comercial de TV | uma ópera | sem banda, de roupa de ginástica
Um café na Faria Lima custa quarenta reais, mas vem com ____. Você paga? | uma conversa com um milionário | cadeira confortável e silêncio | o seu nome escrito certo
Reunião às sete da manhã de sábado, do outro lado da cidade, por ____. Você vai? | mil reais | uma possível promoção | um almoço de graça no Mercadão
Trocar São Paulo por uma cidade de dois mil habitantes, ganhando o mesmo, mas sem ____. Você se muda? | entrega de comida | cinema nem show | poder voltar por cinco anos
Seu paulistano favorito pede para você nunca mais ____. Você obedece? | pôr ketchup na pizza | parar do lado esquerdo da escada rolante | dizer que a cidade é feia
Um apartamento enorme no centro por uma mixaria, mas embaixo funciona ____. Você aluga? | uma escola de samba | uma peixaria | um karaokê vinte e quatro horas
Nunca mais garoa em São Paulo, mas toda sexta às seis cai ____. Você apoia? | uma chuva de granizo | a internet da cidade inteira | a temperatura para cinco graus
O aplicativo oferece uma corrida pela metade do preço, mas o motorista ____. Você aceita? | é também coach | leva a sogra no banco da frente | faz um caminho de duas horas por paisagens
Você ganha ingresso para um festival em Interlagos, mas ____. Vai? | chove os três dias | tem que voltar a pé | só pode ver bandas que não conhece
O sanduíche do Mercadão sai de graça se você ____. Come? | terminar em cinco minutos | dançar em cima da banca | comer um de um quilo inteiro
Uma capivara do rio resolve ____. Você deixa? | morar na sua garagem | pegar o ônibus com você todos os dias | dividir o seu piquenique no parque
Na 25 de Março, a uma semana do Natal, você ganha ____ se ficar o dia inteiro lá. Fica? | trezentos reais | todos os presentes da família | uma massagem no fim do dia
`),
  minas: lista(`
Pão de queijo de graça para sempre, mas ____. Aceita? | só de madrugada | sempre frio | tem que chamar todo mundo de compadre
O mineiro diz que a cachoeira é “logo ali”. Na verdade são ____. Você vai? | três horas de subida | doze quilômetros de barro | quarenta minutos, com um boi bravo no caminho
Você ganha um sítio em Minas, mas junto vem ____. Fica com ele? | um galo que odeia você | uma assombração que gosta de prosa | um vizinho que entra sem bater às seis da manhã
O ET de Varginha volta e pede para ____. Você deixa? | dormir no seu sofá | levar o seu cachorro | ser apresentado à sua mãe
A receita secreta da avó mineira é sua, mas você tem que ____. Aceita? | se casar com o neto dela | jurar nunca cozinhar para ninguém | morar um ano na roça sem celular
O casarão em Ouro Preto é barato, mas à noite ____. Você dorme lá? | ouvem-se correntes no corredor | o sino da igreja toca de hora em hora | uma voz pede café
Uma comadre conta um segredo da cidade inteira: ____. Você passa adiante? | o padre tem uma namorada | o queijo premiado vem do supermercado | o prefeito usa peruca
Queijo curado de graça todo mês, mas a sua casa fica com ____. Aceita? | cheiro de chulé para sempre | fila de vizinhos na porta | três ratinhos de estimação
O doce de leite mais gostoso do mundo, mas quem come ____. Você prova? | passa um dia falando só “uai” | não consegue abrir a boca por uma hora | conta um segredo sem querer
Sábado inteiro na roça de graça, mas você tem que ____. Vai? | tirar leite às quatro da manhã | matar a galinha do almoço | dormir no paiol com os morcegos
Na venda da cidade, fiado para sempre, mas o dono ____. Aceita? | lê a sua conta em voz alta | quer ser padrinho do seu filho | escolhe o que você leva
Um garimpeiro jura que há ouro debaixo ____. Você deixa ele cavar? | da sua casa | da igreja da cidade | do galinheiro da sua avó
Você vira prefeito de uma cidadezinha mineira, mas tem que ____. Aceita? | tomar café em todas as casas, todo dia | resolver briga por causa de cerca | dançar quadrilha na praça toda semana
Um fazendeiro oferece dez vacas em troca de ____. Fecha negócio? | o seu carro | o seu celular com tudo dentro | um mês do seu trabalho na roça
O trem para Vitória leva o dia inteiro, e ao seu lado vai ____. Embarca? | um senhor com um causo sem fim | um cabrito | um violeiro que só sabe metade das músicas
A festa da cidade é ótima, mas a visita tem que ____. Você vai? | subir no pau de sebo | beijar o porco campeão | comer três pratos de tutu
A fofoca diz que você ____. Não é verdade, mas todos gostaram. Você desmente? | é herdeiro de uma fazenda enorme | já foi cantor sertanejo | é sobrinho do bispo
Você nunca mais sente frio na serra, mas para isso tem que beber todo dia ____. Bebe? | um copo de banha quente | um litro de café sem açúcar | um chá que ninguém sabe do que é
`),
  adulto: lista(`
A pessoa mais bonita que você já viu quer sair com você, mas ____. Vai? | só pode às seis da manhã | ainda mora com o ex | quer levar o irmão junto
O encontro acaba na casa da pessoa, e na parede do quarto tem ____. Você fica? | um quadro enorme da mãe dela | uma coleção de bonecas que olham para a cama | fotos de todos os ex
Beijo inesquecível garantido, mas a pessoa acabou de ____. Beija? | comer pastel de alho | terminar um namoro de dez anos | fumar um charuto
Você ganha cinco mil reais para mandar “saudade” para ____. Manda? | o seu ex | o grupo da firma | o seu primeiro chefe
O motel é de graça, mas ____. Vocês vão? | o teto tem espelho e goteira | a recepcionista é sua tia | o vizinho de quarto comenta tudo
Seu par quer apimentar a relação com ____. Você topa? | fantasia de encanador | um jogo de perguntas sobre os ex | uma noite numa praia de nudismo
Sexo ótimo para sempre, mas toda vez, no fim, toca bem alto ____. Aceita? | o hino do time rival | a música do plantão da TV | uma salva de palmas dos vizinhos
Você pode saber a nota que os seus ex dão para você na cama, mas ____. Quer saber? | eles também ficam sabendo a sua | sai publicada no grupo dos amigos | a sua mãe lê primeiro
Seu amor propõe um relacionamento aberto, mas só ____. Aceita? | nas viagens | com gente que você escolher | no Carnaval
Um amigo faz uma festa em que é proibido usar ____. Você vai? | roupa da cintura para cima | qualquer roupa que não seja de couro | o nome verdadeiro
Nunca mais ter ressaca, mas toda vez que beber você ____. Aceita? | liga para um ex | chora por uma hora | paga a conta da mesa
Você flagra o namorado da sua amiga ____. Conta para ela? | num aplicativo de encontros | de mãos dadas com a ex | saindo de um motel sozinho
Seu par ronca, mas a única solução é ____. Você faz? | dormir em quartos separados para sempre | dormir de protetor e capacete | gravar e mostrar para a família dele
Alguém manda por engano para você ____. Você avisa que viu? | uma foto sem roupa | uma mensagem picante para outra pessoa | um áudio falando do seu corpo
Na despedida de solteiro, o noivo quer ____. Você ajuda? | ligar para a ex | fazer uma tatuagem com o rosto da sogra | fugir para outra cidade
Você e o seu ex ficam presos num quarto com uma cama só, e ele propõe ____. Aceita? | dividir a cama, cada um no seu canto | uma última noite, sem comentários | conversar sobre a relação até amanhecer
Você pode ler as conversas do celular do seu amor por ____, sem ele saber. Lê? | cinco minutos | uma noite inteira | um dia, e depois ele lê as suas
Encontro às cegas marcado pelos amigos. Só contaram que a pessoa ____. Vai? | é ótima na cama e péssima de papo | já saiu com dois deles | acabou de sair do convento
Uma noite com o seu maior ídolo, mas ____. Aceita? | ele vai fazer uma música contando tudo | tem que ser no sofá da sua mãe | ninguém jamais vai acreditar
`),
};

// A última rodada: a porta 1 é igual para todos, e cada um inventa a porta 2. porta 1 | ideias para a porta 2.
const portas = t => t.trim().split('\n').map(l => { const [a, ...sug] = l.split(' | '); return { a, sug }; });
export const PORTAS = {
  geral: portas(`
Receber cinco mil reais por mês, para sempre | Trabalhar só às quartas-feiras | Ter 25 anos para sempre | Nunca mais sentir preguiça
Poder voar | Nunca mais dormir e nunca ter sono | Falar com os bichos | Parar o tempo dez minutos por dia
Morar numa mansão, sozinho | Morar numa casinha ao lado dos melhores amigos | Um ano de férias por década | Viajar de graça para sempre
Conversar uma hora com alguém que já morreu | Conversar uma hora com você daqui a trinta anos | Reviver o melhor dia da sua vida | Saber a verdade sobre um mistério
Nunca mais pegar fila | Nunca mais pegar trânsito | Nunca mais lavar louça | Achar vinte reais por dia no chão
Um ano sem internet | Um ano sem doce | Um ano sem sofá nem cama | Um ano com a sogra morando em casa
Passar uma noite num cemitério | Cantar sozinho num estádio lotado | Ficar um dia preso num elevador | Dormir com vinte sapos no quarto
Comer só arroz e feijão pelo resto da vida | Tomar só banho frio pelo resto da vida | Ouvir só uma música pelo resto da vida | Nunca mais usar travesseiro
Voltar ao passado | Conhecer o futuro | Ganhar uma segunda chance numa única decisão | Viver duas vezes a vida de hoje
Ser a pessoa mais engraçada do mundo | Ser a pessoa mais bonita da cidade | Ganhar todas as discussões | Saber quando alguém mente
Ter um cozinheiro em casa para sempre | Ter um motorista para sempre | Ter massagem todos os dias | Nunca mais arrumar a casa
Contar a todos o seu maior segredo | Mostrar a todos o seu histórico de buscas | Raspar a cabeça hoje | Ficar um mês sem falar
Um dragão pequeno de estimação | Um robô que faz tudo em casa | Um cachorro que vive para sempre | Uma capivara que dá bons conselhos
Lutar com um ganso furioso | Lutar com dez pombos organizados | Correr descalço num chão de brinquedos | Dar um abraço num polvo
Saber a data da sua morte | Saber o que todos pensam de você | Saber como acaba o mundo | Saber o preço de cada mentira que contou
Ter o seu próprio programa de TV | Ter uma rua com o seu nome | Ganhar uma medalha olímpica | Ser amigo do seu maior ídolo
`),
  reveillon: portas(`
Um réveillon por mês | Um Carnaval por mês | Dois aniversários por ano | Nenhuma segunda-feira no ano
Virar o ano num iate com desconhecidos ricos | Virar o ano num quintal com todos os seus amigos | Virar o ano dormindo dez horas | Virar o ano em dois países na mesma noite
Cumprir todas as promessas de ano-novo | Esquecer tudo de ruim do ano que passou | Ganhar um mês a mais de férias | Saber os números de uma loteria pequena
Lavar toda a louça da ceia | Ouvir todas as histórias do tio | Levar todo mundo para casa às cinco da manhã | Limpar a praia no dia seguinte
`),
  praia: portas(`
Uma casa de frente para o mar | Um barco que navega sozinho | Um quiosque de sucesso com o seu nome | Verão o ano inteiro
Nadar com um tubarão | Dormir numa ilha deserta | Andar de sunga ou biquíni no centro da cidade | Enterrar-se na areia até o pescoço por três horas
Nunca mais se queimar no sol | Nunca mais ter areia na roupa | Respirar debaixo d’água | Ter onda perfeita sempre que quiser
Um mês de praia com a família inteira | Uma semana de praia sozinho | Três dias de praia com o seu maior ídolo | Um verão trabalhando de salva-vidas
`),
  saopaulo: portas(`
Um apartamento na Avenida Paulista | Uma casa com quintal a duas horas do centro | Um helicóptero com piloto | Jantar de graça em qualquer restaurante da cidade
Ficar um dia inteiro parado na marginal | Ficar um dia inteiro no metrô lotado | Ficar um dia inteiro numa reunião | Atravessar a cidade a pé, na garoa
Pizza de graça para sempre | Teatro e show de graça para sempre | Nunca mais pagar estacionamento | Vaga garantida em todo lugar
Uma cidade sem barulho | Uma cidade sem trânsito | Uma cidade com praia | Uma cidade onde tudo custa a metade
`),
  minas: portas(`
Um fogão a lenha e a melhor cozinheira de Minas | Uma cachoeira só sua | Um queijo premiado por semana | Uma fazenda sem sinal de celular
Encontrar o ET de Varginha | Achar um baú de ouro do tempo do império | Tomar café com um fantasma de Ouro Preto | Ver um boi falar
Comer pão de queijo todos os dias | Comer doce de leite sem engordar | Ter uma cadeira cativa em todas as varandas | Saber todas as fofocas da cidade
Acordar com o galo para sempre | Andar a cavalo para o trabalho | Subir todas as ladeiras de Ouro Preto por dia | Tirar leite antes do café
`),
  adulto: portas(`
Uma noite com o seu maior ídolo | Um ano com o amor perfeito | Uma vida inteira de noites boas | Uma segunda chance com um ex
Ouvir tudo o que os seus ex dizem de você | Ler todas as mensagens do seu amor | Contar aos pais a sua noite mais louca | Mostrar a galeria do celular para a turma
Ir a uma praia de nudismo com a firma | Dançar num poste na festa da família | Beijar a pessoa à sua esquerda | Ligar agora para o primeiro amor
Nunca mais ter ressaca | Nunca mais levar um fora | Ser irresistível por um dia | Saber sempre quem está a fim de você
`),
};
