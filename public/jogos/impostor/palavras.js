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
export const PARES=Object.entries({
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
Sítio|Fazenda|Haras|Pomar|Pesqueiro`,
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
Samba|Pagode|Bossa nova|Chorinho|Axé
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
}).flatMap(([c,t])=>t.split('\n').map(l=>{const[a,b,...perto]=l.trim().split('|');return{c,a,b,perto}}));
