// Palavras por categoria: as dos Papelitos, aprovadas pelo Guilherme em 28/12/2026.
export const CATEGORIAS={
 'Bichos':'Capivara|Polvo|Pernilongo|Bicho-preguiça|Jacaré|Galinha|Papagaio|Tartaruga|Barata|Elefante|Macaco|Cobra|Sapo|Pinguim|Girafa|Borboleta|Formiga|Tubarão|Vaca|Caranguejo|Tamanduá|Tucano|Urubu|Vaga-lume|Camaleão|Escorpião|Avestruz|Lagartixa|Morcego|Piranha|Gambá|Ornitorrinco|Tatu-bola|Louva-a-deus|Carrapato'.split('|'),
 'Objetos':'Guarda-chuva|Controle remoto|Panela de pressão|Escova de dentes|Óculos|Geladeira|Ventilador|Chinelo|Violão|Bicicleta|Espelho|Tesoura|Vassoura|Martelo|Relógio|Celular|Travesseiro|Mochila|Liquidificador|Despertador|Chave|Escada|Rede|Boia|Papel higiênico|Secador de cabelo|Micro-ondas|Máquina de lavar|Piano|Fralda|Batom|Pipa|Elevador|Fita isolante|Escorredor de macarrão|Ferro de passar|Saca-rolhas|Extintor|Grampeador|Fio dental|Cadeira de praia|Lupa|Termômetro|Berimbau|Cofre|Algema|Bússola|Filtro de barro|Carrinho de mão|Orelhão|Pau de selfie|Varal|Benjamim|Rodo|Catraca|Estetoscópio|Dobradiça|Retrovisor|Abajur|Ralo'.split('|'),
 'Comidas e bebidas':'Brigadeiro|Pão de queijo|Pamonha|Feijoada|Coxinha|Pizza|Sorvete|Pipoca|Churrasco|Melancia|Banana|Abacaxi|Macarrão|Ovo frito|Hambúrguer|Café|Cachaça|Água de coco|Milho|Cebola|Pimenta|Açaí|Bolo de aniversário|Chiclete|Farofa|Tapioca|Acarajé|Paçoca|Caipirinha|Jabuticaba|Rapadura|Chimarrão|Quiabo|Goiabada|Algodão-doce|Pastel de feira|Jiló|Pequi|Canjica|Torresmo'.split('|'),
 'Lugares':'Cartório|Rodoviária|Cristo Redentor|Praia|Cemitério|Hospital|Aeroporto|Igreja|Escola|Banheiro|Padaria|Farmácia|Cinema|Supermercado|Zoológico|Amazônia|Estádio|Prisão|Torre Eiffel|Egito|Lavanderia|Pelourinho|Copacabana|Pão de Açúcar|Delegacia|Biblioteca|Posto de gasolina|Fernando de Noronha|Japão|Cachoeira|Brasília|Cataratas do Iguaçu|Antártida|Pantanal|Sambódromo'.split('|'),
 'Pessoas e personagens':'Saci|Dona Florinda|Lobisomem|Chaves|Pelé|Papai Noel|Batman|Homem-Aranha|Chapeuzinho Vermelho|Mônica|Cebolinha|Xuxa|Silvio Santos|Cinderela|Drácula|Harry Potter|Pinóquio|Michael Jackson|Frankenstein|Super-Homem|Coelho da Páscoa|Múmia|Sereia|Palhaço|Ayrton Senna|Machado de Assis|Curupira|Mula sem cabeça|Carmen Miranda|Santos Dumont|Cleópatra|Charles Chaplin|Seu Madruga|Mona Lisa|Roberto Carlos|Shrek|Sherlock Holmes|Iara|Robin Hood|Tarsila do Amaral|Dom Pedro II|Frida Kahlo|Einstein|Dom Casmurro|Lampião'.split('|'),
 'Atividades e profissões':'Dentista|Goleiro|Bombeiro|Espirro|Cambalhota|Futebol|Natação|Selfie|Cócega|Abraço|Karaokê|Ronco|Surfe|Boxe|Bocejo|Garçom|Soluço|Motoboy|Baliza|Capoeira|Faxina|Mergulho|Cabeleireiro|Mudança|Ioga|Carteiro|Massagem|Mágico|Esconde-esconde|Halterofilismo|Malabarismo|Árbitro|Dublagem|Leilão|Contorcionista'.split('|'),
 'Festas e cultura':'Festa junina|Carnaval|Natal|Casamento|Montanha-russa|Frevo|Forró|Axé|Pagode|Aniversário|Videogame|Baile funk|Circo|Garota de Ipanema|Novela das nove|Trio elétrico|Réveillon|Copa do Mundo|Amigo-secreto|Bumba meu boi|Escola de samba|Loteria|Bossa nova|Folia de Reis|Cordel'.split('|'),
 'Ideias e sentimentos':'Saudade|Inflação|Preguiça|Medo|Fome|Sono|Raiva|Amor|Fofoca|Ressaca|Frio|Segredo|Burocracia|Ciúme|Inveja|Azar|Timidez|Mentira|Silêncio|Insônia|Vergonha alheia|Ironia|Déjà-vu|Carência|Destino'.split('|'),
};
// Pares para o modo da palavra parecida: as duas primeiras são o par; as outras três são vizinhas, para o palpite não ficar óbvio.
const pares=o=>Object.entries(o).flatMap(([c,t])=>t.split('\n').map(l=>{const[a,b,...perto]=l.trim().split('|');return{c,a,b,perto}}));
export const PARES=pares({
 'Bichos':`Jacaré|Cobra|Lagarto|Tartaruga|Iguana
Capivara|Anta|Paca|Cutia|Tatu
Galinha|Pato|Peru|Ganso|Codorna
Papagaio|Arara|Tucano|Periquito|Maritaca
Pernilongo|Mosca|Abelha|Marimbondo|Mutuca
Barata|Besouro|Formiga|Grilo|Joaninha
Cavalo|Burro|Zebra|Boi|Camelo
Cachorro|Gato|Coelho|Hamster|Raposa
Golfinho|Baleia|Tubarão|Foca|Orca
Onça|Leão|Tigre|Guepardo|Jaguatirica
Borboleta|Mariposa|Libélula|Vaga-lume|Joaninha
Caranguejo|Camarão|Lagosta|Siri|Polvo`,
 'Objetos':`Violão|Guitarra|Cavaquinho|Banjo|Ukulele
Sofá|Poltrona|Cama|Rede|Pufe
Colher|Garfo|Faca|Concha|Espátula
Chinelo|Tênis|Sandália|Bota|Pantufa
Ventilador|Ar-condicionado|Leque|Exaustor|Climatizador
Vassoura|Rodo|Aspirador de pó|Esfregão|Pá de lixo
Travesseiro|Almofada|Cobertor|Colchão|Edredom
Relógio|Despertador|Ampulheta|Cronômetro|Calendário
Bicicleta|Patinete|Moto|Skate|Patins
Mochila|Mala|Pochete|Sacola|Bolsa
Lápis|Caneta|Giz de cera|Canetinha|Borracha
Geladeira|Freezer|Micro-ondas|Fogão|Bebedouro
Liquidificador|Batedeira|Espremedor de frutas|Cafeteira|Mixer`,
 'Comidas e bebidas':`Coxinha|Quibe|Pastel de feira|Empada|Bolinha de queijo
Brigadeiro|Beijinho|Cajuzinho|Bem-casado|Trufa
Pizza|Esfirra|Lasanha|Calzone|Torta salgada
Café|Chá|Chimarrão|Cappuccino|Chocolate quente
Feijoada|Feijão-tropeiro|Tutu de feijão|Baião de dois|Dobradinha
Pamonha|Curau|Canjica|Milho|Cuscuz
Sorvete|Picolé|Açaí|Milk-shake|Raspadinha
Laranja|Mexerica|Limão|Acerola|Maracujá
Melancia|Melão|Mamão|Abacaxi|Manga
Pipoca|Amendoim|Batata frita|Salgadinho|Castanha
Pão de queijo|Pão francês|Biscoito de polvilho|Broa|Torrada
Pudim|Gelatina|Mousse|Manjar|Cheesecake
Tapioca|Crepe|Panqueca|Omelete|Waffle
Paçoca|Pé de moleque|Rapadura|Cocada|Doce de leite`,
 'Lugares':`Praia|Piscina|Rio|Cachoeira|Lagoa
Rodoviária|Aeroporto|Metrô|Porto|Ponto de ônibus
Cinema|Teatro|Circo|Museu|Casa de shows
Hospital|Farmácia|Posto de saúde|Consultório|Laboratório
Padaria|Lanchonete|Confeitaria|Restaurante|Sorveteria
Escola|Creche|Faculdade|Biblioteca|Autoescola
Feira|Supermercado|Shopping|Mercadinho|Açougue
Hotel|Acampamento|Pousada|Casa de praia|Navio de cruzeiro
Sítio|Casa de praia|Fazenda|Haras|Pesqueiro`,
 'Pessoas e personagens':`Saci|Curupira|Boitatá|Iara|Mula sem cabeça
Batman|Super-Homem|Homem-Aranha|Mulher-Maravilha|Robin
Mônica|Magali|Cebolinha|Cascão|Chico Bento
Cinderela|Branca de Neve|Rapunzel|Bela Adormecida|Chapeuzinho Vermelho
Drácula|Lobisomem|Frankenstein|Múmia|Zumbi
Pelé|Garrincha|Zico|Romário|Ronaldo
Papai Noel|Coelho da Páscoa|Fada do dente|Rei Momo|Cupido
Chaves|Quico|Chiquinha|Seu Madruga|Dona Florinda
Silvio Santos|Faustão|Chacrinha|Xuxa|Raul Gil`,
 'Atividades e profissões':`Futebol|Handebol|Vôlei|Basquete|Futevôlei
Dentista|Médico|Enfermeiro|Veterinário|Fisioterapeuta
Garçom|Cozinheiro|Barman|Padeiro|Churrasqueiro
Natação|Surfe|Mergulho|Polo aquático|Canoagem
Esconde-esconde|Pega-pega|Queimada|Amarelinha|Cabra-cega
Carteiro|Motoboy|Taxista|Caminhoneiro|Gari
Cabeleireiro|Manicure|Barbeiro|Maquiador|Massagista
Judô|Boxe|Capoeira|Caratê|Jiu-jítsu`,
 'Festas e cultura':`Carnaval|Réveillon|Festa junina|Natal|Micareta
Samba|Bossa nova|Pagode|Chorinho|Axé
Forró|Sertanejo|Frevo|Lambada|Baião
Casamento|Festa de 15 anos|Noivado|Formatura|Batizado
Natal|Páscoa|Dia das Crianças|Dia das Mães|Réveillon
Novela das nove|Reality show|Série|Filme|Telejornal
Dominó|Baralho|Dama|Bingo|Xadrez`,
 'Ideias e sentimentos':`Preguiça|Sono|Cansaço|Tédio|Desânimo
Medo|Susto|Ansiedade|Pesadelo|Timidez
Raiva|Ciúme|Inveja|Mágoa|Vingança
Amor|Amizade|Paixão|Carinho|Saudade
Fome|Sede|Gula|Sono|Enjoo
Mentira|Fofoca|Segredo|Boato|Desculpa
Frio|Calor|Umidade|Vento|Arrepio
Sorte|Destino|Coincidência|Azar|Milagre`,
});
// Pacotes que a sala liga e desliga. As categorias são as mesmas do geral, com pelo menos 8 palavras cada, para as opções do impostor saírem misturadas.
export const PACOTES={
 geral:{cat:CATEGORIAS,pares:PARES},
 reveillon:{cat:{
  'Comidas e bebidas':'Champanhe|Lentilha|Rabanada|Panetone|Peru de Natal|Uva-passa|Salpicão|Romã|Picolé|Limonada|Pavê'.split('|'),
  'Festas e cultura':'Contagem regressiva|Fogos de artifício|Ceia|Pular sete ondas|Show na praia|Retrospectiva do ano|Especial de fim de ano|Corrida de São Silvestre|Férias de verão|Horóscopo'.split('|'),
  'Objetos':'Taça|Cueca amarela|Vestido branco|Calendário|Piscina de plástico|Óculos escuros|Rojão|Folha de louro|Mala de viagem|Ar-condicionado|Mangueira|Repelente|Leque'.split('|'),
  'Ideias e sentimentos':'Esperança|Calor|Recomeço|Sorte|Desejo|Promessa|Expectativa|Alegria|Arrependimento|Nostalgia|Superstição'.split('|'),
  'Atividades e profissões':'Brinde|Dieta|Arrumar as malas|Banho de mangueira|Churrasco na laje|Viagem de carro|Guerra de bexiga|Dormir na rede|Lavar a louça|Tomar sol'.split('|'),
 },pares:pares({
  'Comidas e bebidas':`Champanhe|Vinho branco|Sidra|Cerveja|Suco de uva
Panetone|Rabanada|Bolo de frutas|Chocotone|Torta de nozes
Lentilha|Grão-de-bico|Ervilha|Feijão-branco|Arroz
Peru de Natal|Pernil|Tender|Frango assado|Bacalhau`,
  'Festas e cultura':`Fogos de artifício|Show de drones|Rojão|Bombinha|Balão de São João
Contagem regressiva|Brinde|Ceia|Oração|Discurso
Show na praia|Festival de música|Baile|Roda de samba|Trio elétrico`,
  'Objetos':`Taça|Copo|Caneca|Garrafa|Jarra
Óculos escuros|Chapéu|Boné|Viseira|Guarda-sol
Calendário|Agenda|Diário|Caderno|Lista de compras
Piscina de plástico|Banheira|Mangueira|Ducha|Balde`,
  'Ideias e sentimentos':`Promessa|Desejo|Meta|Simpatia|Conselho
Esperança|Fé|Otimismo|Confiança|Alegria`,
  'Atividades e profissões':`Dieta|Academia|Corrida|Jejum|Ioga
Viagem de carro|Viagem de ônibus|Viagem de avião|Viagem de trem|Cruzeiro`,
 })},
 praia:{cat:{
  'Bichos':'Água-viva|Siri|Golfinho|Gaivota|Estrela-do-mar|Ouriço-do-mar|Baleia|Camarão|Lagosta|Sardinha|Cavalo-marinho|Arraia'.split('|'),
  'Comidas e bebidas':'Queijo coalho|Milho cozido|Mate gelado|Biscoito de polvilho|Casquinha de siri|Espetinho de camarão|Raspadinha|Sacolé|Peixe frito|Sanduíche natural|Moqueca'.split('|'),
  'Objetos':'Guarda-sol|Protetor solar|Prancha de surfe|Canga|Biquíni|Sunga|Balde de areia|Caixa de isopor|Boné|Óculos de mergulho|Pé de pato|Chapéu de palha|Concha|Jangada'.split('|'),
  'Lugares':'Ilha deserta|Farol|Calçadão|Quiosque|Píer|Mangue|Casa de praia|Duna|Porto|Parque aquático|Piscina natural|Navio'.split('|'),
  'Atividades e profissões':'Frescobol|Salva-vidas|Pescaria|Futevôlei|Castelo de areia|Vendedor ambulante|Passeio de barco|Banana boat|Pegar jacaré|Levar um caldo|Bronzeamento|Pirata'.split('|'),
 },pares:pares({
  'Bichos':`Água-viva|Estrela-do-mar|Ouriço-do-mar|Cavalo-marinho|Polvo
Sardinha|Atum|Salmão|Bacalhau|Tilápia
Gaivota|Pinguim|Pelicano|Albatroz|Garça
Peixe-boi|Foca|Leão-marinho|Baleia|Lontra`,
  'Objetos':`Guarda-sol|Guarda-chuva|Barraca de praia|Tenda|Toldo
Biquíni|Maiô|Sunga|Canga|Short
Prancha de surfe|Boia|Caiaque|Colchão inflável|Remo
Jangada|Lancha|Canoa|Iate|Veleiro
Protetor solar|Repelente|Hidratante|Bronzeador|Perfume`,
  'Comidas e bebidas':`Queijo coalho|Milho cozido|Espetinho de carne|Amendoim|Pastel
Água de coco|Mate gelado|Limonada|Caipirinha|Suco de abacaxi`,
  'Lugares':`Ilha deserta|Selva|Caverna|Oásis|Deserto
Calçadão|Quiosque|Feirinha|Mirante|Praça`,
  'Atividades e profissões':`Frescobol|Peteca|Tênis de mesa|Badminton|Futevôlei
Salva-vidas|Pescador|Marinheiro|Mergulhador|Surfista`,
 })},
 saopaulo:{cat:{
  'Comidas e bebidas':'Sanduíche de mortadela|Caldo de cana|Sushi|Pizza de calabresa|Pão na chapa|Café expresso|Esfirra|Temaki|Yakisoba|X-salada|Bauru|Cannoli'.split('|'),
  'Lugares':'Avenida Paulista|Masp|Parque Ibirapuera|Rua 25 de Março|Mercadão|Liberdade|Estação da Luz|Praça da Sé|Interlagos|Marginal Tietê|Theatro Municipal|Rua Augusta|Metrô'.split('|'),
  'Objetos':'Crachá|Helicóptero|Bilhete de metrô|Semáforo|Buzina|Capacete|Maleta|Escada rolante|Radar|Patinete elétrico|Britadeira|Interfone'.split('|'),
  'Atividades e profissões':'Reunião|Motorista de aplicativo|Hora extra|Happy hour|Porteiro|Camelô|Grafite|Corrida no parque|Estagiário|Manobrista|Pegar metrô lotado|Passear com o cachorro'.split('|'),
  'Festas e cultura':'Virada Cultural|Corrida de Fórmula 1|Bienal do Livro|Batalha de rima|Festa italiana|Semana de Arte Moderna|Musical|Stand-up|Show no estádio|Feira de antiguidades'.split('|'),
 },pares:pares({
  'Comidas e bebidas':`Sanduíche de mortadela|Misto-quente|Bauru|X-salada|Cachorro-quente
Temaki|Yakisoba|Guioza|Sashimi|Rolinho primavera
Pizza de calabresa|Pizza de muçarela|Pizza portuguesa|Pizza de frango|Pizza marguerita
Café expresso|Cappuccino|Café com leite|Chocolate quente|Chá-mate`,
  'Lugares':`Avenida Paulista|Rua 25 de Março|Marginal Tietê|Rua Augusta|Praça da Sé
Parque Ibirapuera|Jardim Botânico|Zoológico|Horto|Bosque
Interlagos|Kartódromo|Estádio|Sambódromo|Jóquei`,
  'Objetos':`Semáforo|Placa de trânsito|Radar|Lombada|Cone
Escada rolante|Elevador|Esteira de aeroporto|Porta giratória|Catraca
Crachá|Carteira de trabalho|Cartão de visita|RG|Passaporte
Helicóptero|Avião|Drone|Jatinho|Asa-delta
Buzina|Sirene|Apito|Alarme|Campainha`,
  'Atividades e profissões':`Porteiro|Segurança|Zelador|Manobrista|Recepcionista
Motorista de aplicativo|Motorista de ônibus|Piloto de avião|Maquinista|Caminhoneiro
Estagiário|Chefe|Secretária|Vendedor|Professor`,
  'Festas e cultura':`Stand-up|Musical|Peça de teatro|Ópera|Show de mágica`,
 })},
 minas:{cat:{
  'Comidas e bebidas':'Feijão-tropeiro|Doce de leite|Queijo minas|Broa de milho|Tutu de feijão|Frango com quiabo|Café coado|Angu|Leitão à pururuca|Couve|Pé de moleque|Vaca atolada|Bolo de fubá|Romeu e Julieta'.split('|'),
  'Lugares':'Ouro Preto|Fazenda|Mina de ouro|Gruta|Serra|Igreja barroca|Estrada de terra|Mineirão|Inhotim|Belo Horizonte|Curral|Alambique|Lagoa da Pampulha'.split('|'),
  'Objetos':'Fogão a lenha|Panela de pedra|Carro de boi|Lamparina|Coador de pano|Sino de igreja|Colcha de retalhos|Viola caipira|Bule|Barra de ouro|Diamante|Sanfona'.split('|'),
  'Pessoas e personagens':'ET de Varginha|Tiradentes|Aleijadinho|Carlos Drummond|Chico Xavier|Chica da Silva|Guimarães Rosa|Menino Maluquinho|Milton Nascimento'.split('|'),
  'Atividades e profissões':'Garimpeiro|Contar causo|Tirar leite|Procissão|Andar a cavalo|Passar café|Vaqueiro|Crochê|Tocar viola|Colher café|Benzedeira'.split('|'),
 },pares:pares({
  'Comidas e bebidas':`Queijo minas|Requeijão|Muçarela|Ricota|Parmesão
Doce de leite|Goiabada|Cocada|Geleia|Leite condensado
Frango com quiabo|Galinhada|Frango a passarinho|Vaca atolada|Canja
Bolo de fubá|Broa de milho|Bolo de cenoura|Pamonha|Curau
Angu|Purê de batata|Pirão|Mingau|Polenta
Couve|Quiabo|Jiló|Abobrinha|Chuchu`,
  'Lugares':`Ouro Preto|Paraty|Olinda|Petrópolis|Belo Horizonte
Gruta|Mina de ouro|Túnel|Poço|Cratera
Curral|Galinheiro|Estábulo|Chiqueiro|Celeiro
Serra|Vulcão|Vale|Morro|Penhasco`,
  'Objetos':`Fogão a lenha|Lareira|Churrasqueira|Forno de pizza|Fogueira
Carro de boi|Charrete|Trator|Carroça|Trenó
Sanfona|Viola caipira|Gaita|Pandeiro|Violão
Bule|Chaleira|Garrafa térmica|Moringa|Leiteira
Diamante|Esmeralda|Pérola|Rubi|Barra de ouro`,
  'Pessoas e personagens':`Tiradentes|Aleijadinho|Chica da Silva|Zumbi dos Palmares|Dom Pedro I`,
  'Atividades e profissões':`Crochê|Tricô|Bordado|Costura|Renda
Vaqueiro|Garimpeiro|Lavrador|Tropeiro|Ferreiro`,
 })},
 adulto:{cat:{
  'Comidas e bebidas':'Catuaba|Tequila|Vinho|Chope|Gim-tônica|Ovo de codorna|Uísque|Morango com chantili|Fondue|Energético|Porção de fritas'.split('|'),
  'Lugares':'Motel|Boate|Boteco|Sex shop|Praia de nudismo|Cassino|Banheiro de balada|Camarote|Banco de trás do carro|Suíte com hidromassagem|Drive-in'.split('|'),
  'Objetos':'Camisinha|Lingerie|Chicote|Espelho no teto|Calcinha|Cinta-liga|Óleo de massagem|Cama redonda|Sutiã|Bafômetro|Salto alto|Lençol de seda'.split('|'),
  'Atividades e profissões':'Striptease|Beijo na boca|Dormir de conchinha|Strip poker|Dança do ventre|Cantada|Mandar nudes|Fuçar o perfil do ex|Banho a dois|Virar uma dose|Sair de fininho|Barman|Pole dance'.split('|'),
  'Ideias e sentimentos':'Paixão|Química|Amizade colorida|Traição|Tentação|Dor de cotovelo|Malícia|Fetiche|Pecado|Ressaca moral|Vexame|Clima'.split('|'),
 },pares:pares({
  'Comidas e bebidas':`Vinho|Chope|Espumante|Licor|Caipirinha
Tequila|Uísque|Vodca|Gim|Rum
Catuaba|Cachaça|Energético|Conhaque|Quentão
Morango|Chantili|Chocolate|Cereja|Mel`,
  'Lugares':`Motel|Pousada romântica|Hotel de luxo|Drive-in|Chalé na serra
Boate|Boteco|Bar de karaokê|Casa de shows|Cassino`,
  'Objetos':`Calcinha|Cueca|Sutiã|Meia-calça|Pijama
Algema|Chicote|Venda nos olhos|Corda|Máscara
Batom|Perfume|Esmalte|Rímel|Brinco
Lingerie|Camisola|Roupão|Cinta-liga|Baby-doll`,
  'Atividades e profissões':`Beijo na boca|Beijo no pescoço|Cafuné|Abraço apertado|Selinho
Striptease|Dança do ventre|Pole dance|Tango|Lambada
Banho a dois|Massagem a dois|Jantar a dois|Cinema a dois|Viagem a dois
Cantada|Piscadinha|Serenata|Elogio|Bilhete de amor`,
  'Ideias e sentimentos':`Amizade colorida|Namoro a distância|Traição|Relacionamento aberto|Amor platônico
Dor de cotovelo|Ressaca moral|Arrependimento|Saudade|Carência
Tentação|Pecado|Malícia|Segredo|Fetiche`,
 })},
};
