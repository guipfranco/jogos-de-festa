// Cada linha: a frase a desenhar | outra leitura possível do mesmo desenho, que o jogo usa quando faltam títulos na mesa.
// Uma ou duas coisas fáceis de rabiscar e um detalhe fora do lugar. Sem vírgula, número nem artigo no começo, para nada denunciar a verdadeira.
const lista = t => t.trim().split('\n').map(l => { const [frase, casa] = l.split('|').map(x => x.trim()); return { frase, casa }; });

export const PACOTES = {
  geral: lista(`
Cobra engasgada com uma escada | Cobra que engoliu um trilho de trem
Galinha chocando uma bola de futebol | Pato sentado na lua cheia
Vaca presa no bambolê | Boi com cinto apertado
Girafa com torcicolo | Girafa procurando moeda no chão
Peixe com medo de água | Peixe pedindo para sair do aquário
Elefante numa bicicleta minúscula | Elefante que amassou os óculos
Minhoca de gravata | Linguiça indo trabalhar
Porco voando com orelhas de hélice | Ventilador cor-de-rosa com focinho
Tartaruga com uma casa no lugar do casco | Tartaruga pagando aluguel
Gato enchendo um aquário de lágrimas | Gato que chorou pelo peixe
Cachorro casando com uma salsicha | Salsicha passeando com o cachorro
Rato puxando um caminhão | Caminhão atropelando um queijo
Polvo jogando oito cartas | Aranha fazendo mágica com baralho
Abelha levando multa por excesso de velocidade | Mosca lendo jornal
Caracol ultrapassando um carro | Lesma estacionando na vaga errada
Jacaré no dentista | Jacaré comendo uma cadeira
Coelho com orelha de antena | Coelho pegando sinal de rádio
Pinguim dentro da geladeira | Garçom trancado no armário
Baleia presa no ralo da pia | Peixe grande tomando banho
Formiga levantando um piano | Barata debaixo de um caixão
Sapo beijando um espelho | Sapo brigando com o irmão gêmeo
Coruja dormindo de noite | Coruja com ressaca
Pombo com crachá de gerente | Pombo procurando emprego
Cavalo de pantufa | Cavalo que pisou no coelho
Touro com medo de borboleta | Vaca de laço na cabeça
Borboleta com músculos | Borboleta levantando peso
Pato de muleta | Pato aprendendo a esquiar
Leão careca | Gato bravo com a conta de luz
Tubarão usando aparelho nos dentes | Tubarão mordendo a cerca
Camarão dirigindo uma empilhadeira | Vírgula aprendendo a dirigir
Aranha com cadarço desamarrado em oito tênis | Aranha na liquidação de sapatos
Macaco descascando um abacaxi com o pé | Macaco penteando um porco-espinho
Ovelha contando pessoas para dormir | Nuvem com insônia
Papagaio com zíper na boca | Papagaio que contou um segredo
Dinossauro tentando bater palma | Dinossauro pedindo abraço
Dragão com soluço | Dragão que comeu pimenta
Unicórnio com o chifre preso na porta | Cavalo pregando um quadro
Zumbi atrasado para o almoço | Pessoa antes do café
Fantasma passando roupa | Lençol que criou vida
Vampiro com dente de leite | Vampiro banguela
Múmia desenrolando na escada | Homem preso no papel higiênico
Bruxa fazendo sopa de letrinhas | Bruxa lavando roupa no caldeirão
Robô com cueca de bolinhas | Geladeira indo à praia
Extraterrestre pedindo carona | Extraterrestre fazendo joinha
Disco voador preso na árvore | Chapéu que o vento levou
Astronauta varrendo a Lua | Astronauta jogando golfe
Pirata com papagaio de pelúcia | Pirata com um frango no ombro
Pirata com perna de pau em forma de garfo | Pirata espetando o jantar
Ninja cortando melancia com régua | Aluno bravo na aula de matemática
Rei com um balde no lugar da coroa | Rei depois da obra
Super-herói com medo de altura | Super-herói preso no fio de luz
Cupido errando a flecha na própria perna | Anjo com dor no joelho
Anjo com as asas no varal | Galinha secando roupa
Diabo tomando sorvete | Homem de chifre comendo casquinha
Sereia de cabeça para baixo com pernas de fora | Peixe calçando meia
Gigante palitando os dentes com um poste | Homem engolindo um semáforo
Cabeça de melancia num corpo de gente | Homem que caiu na plantação
Homem engolido pelo sofá | Sofá mastigando a visita
Homem vestindo um barril | Barril que saiu andando
Polvo servindo de peruca | Mulher que acordou despenteada
Bebê barbudo | Homem que não larga a chupeta
Bebê levantando a mãe com uma mão | Bebê campeão de halterofilismo
Velhinha de skate | Avó atrasada para o bingo
Velhinho soprando a dentadura no bolo | Bolo de aniversário com dentes
Homem de uma perna só com três sapatos | Homem que comprou sapato em promoção
Pessoa com braços até o chão | Pessoa que carregou compra demais
Pessoa com orelhas de repolho | Homem com alface na cabeça
Pescoço de girafa num homem de gravata | Homem espiando o vizinho pelo muro
Barriga com campainha | Umbigo tocando para o almoço
Umbigo com olho | Barriga desconfiada
Nariz com torneira | Homem muito gripado
Nariz espirrando notas de dinheiro | Nariz milionário
Joelho com sorriso | Perna feliz
Pé gigante esmagando um carro | Meia caindo do céu
Dedo do pé fugindo do chinelo | Salsicha de sandália
Dente com dor de gente | Dente chorando na cadeira
Língua servindo de escorregador | Boca engolindo o famoso
Bigode voando sozinho | Passarinho preto e peludo
Olho com braços e pernas | Bola de gude correndo
Coração de capacete | Coração que já sofreu acidente
Cérebro na esteira de corrida | Nuvem fazendo exercício
Esqueleto passando protetor solar | Esqueleto cheio de coceira
Esqueleto engordando de tanto comer | Caveira grávida
Cama com rodas numa corrida | Carro para quem acorda tarde
Cama sonhando com gente | Travesseiro com pesadelo
Cadeira sentada numa pessoa | Homem carregando o escritório nas costas
Mesa com pernas depiladas | Mesa de salto alto
Privada com asas de anjo | Banheiro que foi para o céu
Privada com cinto de segurança | Trono do motorista
Rolo de papel esquiando na montanha | Estrada branca no morro
Vassoura penteando o cabelo | Vassoura no salão de beleza
Tesoura cortando o cabelo de uma palmeira | Tesoura gigante atacando a ilha
Martelo com medo do prego | Prego correndo atrás do martelo
Prego de capacete | Prego cansado de apanhar
Alicate mordendo o dedo do encanador | Jacaré de ferro
Escada com pernas de pau | Escada mais alta que o prédio
Porta batendo na cara de outra porta | Porta procurando a chave
Chave com saudade da fechadura | Chave chorando sozinha
Janela mostrando a língua | Casa mal-educada
Casa com pés de galinha | Casa fugindo do aluguel
Casa espirrando pela chaminé | Casa fumando escondida
Prédio com preguiça deitado no chão | Trem de janelas quadradas
Elevador com medo de subir | Caixa com gente gritando
Lâmpada com insônia | Lâmpada que esqueceram acesa
Vela soprando o aniversariante | Vela que se vingou
Fósforo de cabeça quente | Fósforo brigando no trânsito
Extintor de férias na fogueira | Garrafa vermelha contando história
Relógio de pulso num elefante | Elefante atrasado
Relógio com os ponteiros brigando | Relógio lutando esgrima
Celular com pernas fugindo do dono | Celular que cansou de selfie
Telefone de lata com um gato na linha | Gato enrolado no barbante
Controle remoto escondido no sanduíche | Sanduíche de botões
Ventilador resfriado | Ventilador enrolado no cachecol
Torradeira lançando pão na Lua | Pão fugindo do café da manhã
Frigideira jogando tênis com um ovo | Ovo levando raquetada
Garfo e colher de mãos dadas | Casamento na gaveta
Faca com capa de chuva | Faca com medo de enferrujar
Panela com peruca | Panela cheia de macarrão
Chaleira assobiando para a xícara | Bule apaixonado
Xícara de chá com um barco dentro | Pescador na sopa
Garrafa de água se afogando | Garrafa pedindo socorro na piscina
Saco de pancada que bate de volta | Travesseiro lutando boxe
Guarda-chuva com buraco em forma de coração | Guarda-chuva romântico
Bota de chuva com um peixe morando dentro | Pescaria no sapato
Meia procurando o par na delegacia | Meia presa por chulé
Cueca de paraquedas | Homem salvo pela roupa de baixo
Calça com três pernas | Calça para dividir com o amigo
Chapéu maior que a pessoa | Cogumelo com pernas
Gravata que virou cobra | Homem com a língua no pescoço
Óculos num ovo cozido | Ovo estudioso
Batata com braços de fisiculturista | Pedra que faz academia
Cenoura no divã | Cenoura tirando uma soneca
Tomate com vergonha | Tomate que segurou o pum
Cebola de moletom | Cebola com muito frio
Alho com mau hálito | Dente fedido
Pimenta apagando incêndio | Pimenta de bombeiro
Banana de pijama ao contrário | Banana que se vestiu no escuro
Uva fugindo do cacho | Balão roxo que escapou
Pera com biquíni | Violão indo para a piscina
Abacate com caroço no umbigo | Abacate grávido
Cachorro-quente com frio | Salsicha debaixo da coberta
Hambúrguer mordendo uma pessoa | Pão com fome de gente
Pizza usada como guarda-sol | Mesa redonda com calor
Espaguete jogando pingue-pongue com almôndegas | Macarrão malabarista
Bolo fugindo da festa | Bolo que não gosta de parabéns
Pudim numa montanha-russa | Pudim tremendo de medo
Pipoca pulando de paraquedas | Nuvem chovendo milho
Queijo cheio de moradores | Prédio amarelo com janelas redondas
Sorvete no deserto pedindo ajuda | Sorvete perdido na areia
Picolé abraçando um aquecedor | Picolé cansado da vida
Nuvem de galocha | Ovelha pronta para a enchente
Nuvem presa numa gaiola | Ovelha na cadeia
Sol com queimadura de sol | Sol que esqueceu o protetor
Lua com escada para limpeza | Queijo no telhado
Estrela de muletas | Estrela que caiu e se machucou
Raio com medo de trovão | Raio escondido debaixo da cama
Arco-íris preto e branco | Zebra fazendo ponte
Montanha com coceira | Montanha com um homem nas costas
Vulcão com rolha | Vulcão segurando um arroto
Ilha com rodinhas | Palmeira passeando de skate
Árvore cortando o cabelo | Árvore com medo da tesoura
Árvore abraçando um lenhador | Lenhador apaixonado
Cacto querendo um abraço | Cacto rendido pela polícia
Cacto fazendo acupuntura num travesseiro | Pepino bravo atacando a cama
Flor cheirando uma pessoa | Flor beijando o jardineiro
Flor de tênis correndo do jardineiro | Margarida na maratona
Cogumelo com goteira no teto | Cogumelo tomando banho
Carro com patas de cachorro | Carro fazendo xixi no poste
Carro engarrafado dentro de uma garrafa | Carro em conserva
Ônibus com asas de borboleta | Lagarta que virou ônibus
Caminhão carregando um único grão de arroz | Caminhão de mudança vazio
Bicicleta de rodas quadradas | Bicicleta que não sai do lugar
Avião comendo passarinho | Pássaro de ferro com fome
Avião pousando num varal | Passageiro que esqueceu a roupa
Barco com furo tapado por um dedo | Barco fazendo cócegas
Submarino com teto solar | Submarino de janela aberta
Trem dando a volta no próprio rabo | Trem perseguindo a cauda
Semáforo com três caras diferentes | Totem de trânsito
Placa de trânsito perdida com um mapa | Seta sem direção
Bola de boliche apaixonada por um pino | Pino fugindo do casamento
Goleiro com luvas de forno | Goleiro assando a bola
Juiz de futebol engolindo o apito | Homem que assobia pela barriga
Trave de gol com rede de dormir | Goleiro tirando uma soneca
Violão com barriga de cerveja | Violão grávido
Piano com cárie | Piano banguela sorrindo
Tambor levando uma surra e gostando | Tambor feliz com dois pauzinhos
Livro mordendo o leitor | Livro com muitos dentes
Lápis apontado demais e nanico | Lápis com chapéu de festa
Borracha apagando o próprio pé | Borracha dando chute
Espelho rindo de quem olha | Quadro debochado
Quadro torto com um gato pendurado | Gato tentando fugir da moldura
Estátua com vontade de ir ao banheiro | Estátua dançando valsa
Espantalho com medo de corvo | Espantalho pedindo carona
Pinguim apaixonado por um secador | Pinguim levando um susto na tomada
Fila de pessoas para entrar numa caixa de sapato | Formigas de mudança
Homem pescando numa privada | Encanador com paciência
Homem dando ração para uma pedra | Homem que adotou um rochedo
Mulher regando a cabeça do marido | Mulher plantando um careca
Criança pilotando um aspirador | Criança montada num elefante de rodinhas
Cabo de guerra entre uma vovó e um trator | Velhinha rebocando o carro
`),
  reveillon: lista(`
Rolha de champanhe acertando a Lua | Garrafa atirando em queijo
Peru segurando a travessa e a faca | Galinha abrindo restaurante
Uva pulando sete ondas | Bola roxa com medo do mar
Lentilha gigante rolando pela sala | Pedra redonda na festa
Relógio com sono à meia-noite | Relógio bocejando na parede
Fogos de artifício saindo do chinelo | Chinelo explodindo de chulé
Romã usando coroa de rei | Tomate mandando em todo mundo
Calendário jogando a si mesmo no lixo | Caderno cansado da escola
Taça de espumante com pernas dançando | Copo que bebeu demais
Homem vestido de branco com molho na barriga | Médico que comeu macarronada
Cueca amarela no topo da árvore | Bandeira do Brasil muito apertada
Porco com maçã na boca pedindo socorro | Porco mastigando uma bola
Pessoa com um pé só pulando dentro da taça | Mergulhador na piscina de vinho
Cachorro de protetor de orelha vendo fogos | Cachorro ouvindo música no espaço
Panetone usado como banquinho | Vovó sentada num cogumelo
Pavê sentado à mesa com a família | Bolo no lugar do tio
Bacalhau com colar de pérolas | Peixe rico indo ao teatro
Flor branca surfando no mar | Couve-flor pegando onda
Barquinho de oferenda com motor | Banheira apostando corrida
Ventilador tentando apagar o sol | Girassol brigando com girassol
Ano velho saindo de bengala | Velhinho expulso da festa
Ano novo de fralda soltando rojão | Bebê com uma vela enorme
Lista de promessas maior que a pessoa | Homem enrolado na nota do mercado
Dieta fugindo pela janela | Alface pulando do prédio
Esteira de academia usada como varal | Roupa fazendo exercício
Mala de viagem com gente dentro | Mala com braço para fora
Melancia com pavio aceso | Bomba com listras verdes
Selo de abraço entre dois guarda-chuvas | Barracas namorando na chuva
Carro com colchão e cachorro no teto | Cama passeando pela estrada
`),
  praia: lista(`
Guarda-sol fugindo com o vento | Cogumelo voador
Caranguejo roubando um chinelo | Aranha calçando sandália
Milho verde com fio dental nos dentes | Abacaxi enrolado no barbante
Concha tocando como telefone | Concha recebendo cobrança
Água-viva de peruca | Peruca boiando no mar
Baleia tomando sol de bruços | Submarino encalhado na areia
Tubarão pedindo licença na fila do picolé | Barbatana com vontade de sorvete
Gaivota levando o biquíni de alguém | Pássaro de sutiã
Salva-vidas se afogando num copo | Homem minúsculo no refrigerante
Castelo usando um balde de chapéu | Prédio baixinho em reforma
Homem enterrado só com o nariz de fora | Vulcão pequeno respirando
Prancha de surfe com marca de mordida | Biscoito gigante no mar
Tatuíra carregando uma cadeira de praia | Besouro de férias
Ostra mostrando a língua | Carteira aberta com uma moeda
Estrela-do-mar tatuada num braço | Homem com uma aranha no ombro
Peixe com boia de patinho | Peixe que não sabe nadar
Sereia presa na rede de vôlei | Peixe grande jogando na seleção
Onda com medo de molhar o pé | Onda usando galocha
Camarão bronzeado com marca de sunga | Camarão de fralda
Vendedor carregando uma montanha de chapéus | Homem com uma torre na cabeça
Isopor correndo do sol | Caixa branca com pernas
Farofa voando na cara da família | Tempestade de areia no almoço
Pessoa vermelha com um pimentão na toalha | Tomate deitado do lado do dono
Siri lutando boxe com um dedão | Caranguejo fazendo as unhas
Polvo passando protetor nas próprias costas | Polvo com oito coceiras
Farol piscando para um navio | Torre apaixonada pelo barco
Bola de praia engolida por uma foca | Foca muito grávida
Pedalinho de cisne botando um ovo | Pato gigante com passageiros
`),
  saopaulo: lista(`
Capivara nadando no rio com máscara de gás | Hipopótamo mergulhador
Pastel do tamanho de uma cama | Homem dormindo num travesseiro quadrado
Sanduíche de mortadela com escada para comer | Homem escalando um prédio de pão
Metrô com gente saindo pelo teto | Lata de sardinha com cabelo
Motoboy entregando uma geladeira | Moto carregando um prédio
Dinossauro no museu de cartazes suspenso | Dinossauro preso debaixo da mesa
Garoa caindo só dentro de casa | Chuveiro que tomou conta da sala
Prédio torto apoiado numa bengala | Prédio com dor nas costas
Pombo atravessando na faixa de mãos dadas | Casal de galinhas passeando
Helicóptero preso no engarrafamento | Libélula na fila do pedágio
Pizza de cartola indo ao teatro | Roda elegante
Viaduto com rede embaixo | Ponte tirando uma soneca
Homem de casaco e sunga ao mesmo tempo | Homem que não decidiu o clima
Guarda-chuva vendido por uma nuvem | Nuvem ambulante trabalhando na rua
Catraca mordendo a barriga do passageiro | Homem abraçado por um polvo de ferro
Ônibus sanfonado tocando forró | Lagarta com música dentro
Feira com um peixe vendendo gente | Peixe dono de loja
Semáforo com vendedor de balas pendurado | Macaco no poste
Esfirra voando como disco | Extraterrestre com fome
Escada rolante mastigando um tênis | Crocodilo de degraus
Prédio usando o vizinho como espelho | Prédios se encarando para brigar
Coxinha gigante no lugar da catedral | Igreja em forma de gota
Rato com capacete de metroviário | Rato procurando ouro
Xícara de café buzinando no trânsito | Xícara com volante
Cachorro de roupa mais cara que a do dono | Cachorro passeando com o mordomo
Vendedor com o nariz preso na janela do carro | Homem com nariz de Pinóquio no carro
Patinete elétrico abandonado chorando | Patinete com saudade da mãe
Homem de terno comendo lámen com escada | Homem pescando macarrão
`),
  minas: lista(`
Pão de queijo com sotaque numa rede | Pedra mole tirando uma soneca
Queijo descendo a ladeira de rolimã | Roda amarela sem freio
Trem carregando um trem menor no colo | Trem com filhote
Galo cantando dentro da panela | Galinha tomando ofurô
Vaca tirando leite de um homem | Vaca cumprimentando o fazendeiro
Doce de leite segurando a colher como refém | Pote que não quer dividir
Goiabada casando com queijo | Tijolo vermelho beijando tijolo branco
Montanha com chapéu de palha | Vulcão caipira
Fogão a lenha soltando corações | Casa apaixonada
Igreja no alto de um queijo | Castelo em cima da Lua
Porco escondido no feijão | Porco tomando banho de lama
Tutu de feijão usando saia de bailarina | Montanha dançando balé
Couve sendo penteada | Árvore no cabeleireiro
Cachaça andando torta | Garrafa que não acha a casa
Boi sentado na varanda tomando café | Vaca aposentada
Compadre pendurado na prosa e na cerca | Homem preso no arame
Lobo-guará comendo de garfo e faca | Raposa em jantar chique
Mineiro escondendo um queijo debaixo do chapéu | Homem com inchaço na cabeça
Jabuticaba com medo de altura na árvore | Bolinha preta agarrada no tronco
Sino da igreja com dor de cabeça | Sino usando curativo
Carro de boi com teto de vidro e som alto | Carroça de festa
Estátua de pedra-sabão tomando banho | Estátua fazendo espuma
Biscoito de polvilho usado como pulseira | Mulher com uma rosquinha no braço
Tamanduá limpando a casa com a língua | Aspirador peludo
Cachoeira saindo de um bule | Bule que não para de chorar
Fusca subindo o morro empurrado por galinhas | Besouro seguido por pintinhos
Panela de barro com pernas indo embora | Caldeirão que pediu demissão
Extraterrestre comendo broa na cozinha | Visita verde na hora do café
`),
  adulto: lista(`
Cama quebrada com dois pares de pés | Aranha dormindo debaixo do lençol
Banana usando camisinha | Banana com touca de natação
Sutiã servindo de rede para dois gatos | Gatos num balanço duplo
Algema num pé de mesa | Mesa presa por roubo
Homem pelado tapado por uma folhinha | Homem que perdeu a aposta
Mulher de chicote domando uma vassoura | Domadora de limpeza
Garrafa de cerveja no travesseiro ao lado | Garrafa que dormiu fora de casa
Calcinha no lustre da vovó | Morcego cor-de-rosa
Pepino com vergonha no supermercado | Cacto careca corado
Berinjela posando para uma foto pelada | Lâmpada roxa famosa
Pêssego de fio-dental | Bumbum com folhas
Casal preso no banco de trás do Fusca | Tartaruga com quatro pernas humanas
Bafômetro soprando de volta | Telefone enjoado
Ressaca em forma de martelo na cabeça | Homem com chapéu de ferramenta
Vaso sanitário abraçado por um bêbado | Homem que ama o banheiro
Nudista com frio num iglu | Homem sem mala no polo norte
Strip-tease de uma cebola | Cebola trocando de roupa
Bode numa banheira de espuma com velas | Homem barbudo em noite romântica
Limão lambendo sal numa balada | Limão tomando banho de areia
Striper preso no cano como bombeiro | Bombeiro que perdeu a farda
Cupido vendendo brinquedo escondido no casaco | Anjo contrabandista
Mamilo com buzina | Botão de campainha redondo
Boneca inflável fugindo pela janela | Balão com cara de susto
Coelhinhos com placa de não perturbe | Coelhos dormindo até tarde
Amante dentro do armário com um cabide na boca | Homem fantasiado de casaco
Dois caracóis fazendo massagem | Pedras se beijando
Velhinhos namorando numa cadeira de balanço | Cadeira com quatro pernas e quatro pantufas
`),
};

// Ajuda para quem empacou: a pessoa escreve o que está vendo e toca num destes finais. Servem para bicho, gente ou coisa, no masculino e no feminino.
export const FINAIS = `
com dor de barriga
com medo de barata
com ciúme do vizinho
com saudade de casa
com vontade de espirrar
com frio na barriga
com pressa para ir ao banheiro
com vergonha da sogra
com a roupa do avesso
com cãibra no pescoço
com fome de madrugada
com febre de sábado
com preguiça de segunda-feira
com soluço no elevador
com um segredo no bolso
com o pé na lama
com o cabelo em pé
sem dinheiro para o ônibus
sem paciência
sem freio na descida
sem sinal de celular
fugindo do casamento
fugindo do banho
fugindo da polícia
esperando o ônibus
esperando o resultado do exame
pedindo aumento
pedindo desculpa
pedindo carona na estrada
procurando banheiro
procurando os óculos
procurando emprego
fingindo que trabalha
fingindo que está dormindo
aprendendo a nadar
aprendendo a dançar
dançando forró
dançando no escuro
tomando injeção
tomando banho de balde
tirando foto para documento
levando bronca da mãe
levando um susto
brigando com o espelho
brigando por causa de vaga
na fila do banco
na aula de ginástica
no dia do casamento
no primeiro dia de aula
em dia de faxina
em cima do telhado
debaixo da cama
depois do almoço
depois de três cafés
antes do primeiro café
tentando entrar na calça antiga
tentando apagar a vela
tentando não rir
tentando passar pela porta
ganhando na loteria
em noite de lua cheia
`.trim().split('\n');
