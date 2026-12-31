// Palavras do jogo. Só o servidor lê. Boa palavra aqui: todo mundo conhece, dá para chegar nela por caminhos bem diferentes
// e tem uma dica óbvia que tenta a mesa inteira a repetir. Parte veio dos papéis já aprovados do Papelitos.
const lista = t => t.trim().split(/\s*[|\n]\s*/);

// Por pacote, os mesmos ids nas duas. Palavra nova entra no fim: a sala guarda posições.
export const FACEIS = {
  geral: lista(`
Capivara|Polvo|Jacaré|Galinha|Papagaio|Tartaruga|Elefante|Macaco|Cobra|Sapo|Pinguim|Girafa|Borboleta|Formiga|Tubarão|Vaca|Caranguejo|Morcego|Barata|Coruja
Abelha|Cavalo|Leão|Baleia|Coelho|Camelo|Aranha|Dinossauro|Dragão|Canguru
Guarda-chuva|Óculos|Geladeira|Ventilador|Chinelo|Violão|Bicicleta|Espelho|Tesoura|Vassoura|Martelo|Relógio|Celular|Travesseiro|Mochila|Liquidificador|Chave|Escada|Piano|Batom
Pipa|Elevador|Vela|Balão|Garrafa|Moeda|Coroa|Foguete|Avião|Navio|Trem|Semáforo|Bateria|Botão|Dado|Baralho|Anel|Gravata|Pijama|Meia
Brigadeiro|Coxinha|Pizza|Sorvete|Pipoca|Churrasco|Melancia|Banana|Abacaxi|Macarrão|Hambúrguer|Café|Milho|Cebola|Pimenta|Açaí|Chiclete|Queijo|Chocolate|Limão
Ovo|Pão|Mel|Sal|Cenoura|Coco|Gelo|Leite
Praia|Hospital|Aeroporto|Escola|Banheiro|Padaria|Farmácia|Cinema|Supermercado|Zoológico|Biblioteca|Japão|Egito|Cachoeira|Castelo|Fazenda|Ilha|Deserto|Ponte|Museu
Lua|Sol|Chuva|Neve|Vulcão|Arco-íris|Fogo|Estrela|Raio|Mar
Papai Noel|Batman|Homem-Aranha|Mônica|Cinderela|Pinóquio|Sereia|Palhaço|Pirata|Robô|Fantasma|Bruxa|Vampiro|Astronauta
Dentista|Goleiro|Bombeiro|Futebol|Abraço|Karaokê|Ronco|Garçom|Mágico|Professor|Médico|Detetive|Rei
Natal|Carnaval|Casamento|Aniversário|Circo|Videogame|Festa junina|Presente|Férias|Dança
Medo|Fome|Sono|Amor|Frio|Segredo|Sonho|Beijo|Sorriso|Bebê
`),
  reveillon: lista(`Champanhe|Calendário|Verão|Piscina|Panetone|Taça|Brinde|Calor|Leque|Mala|Viagem|Sorte|Peru|Meia-noite|Festa|Flor|Óculos escuros|Suor|Cigarra|Trovão|Convite|Picolé|Mosquito|Janeiro`),
  praia: lista(`Areia|Onda|Biquíni|Sunga|Concha|Peixe|Golfinho|Barco|Tesouro|Surfista|Siri|Camarão|Toalha|Boné|Vôlei|Gaivota|Pescador|Prancha|Estrela-do-mar|Chapéu|Balde|Sede|Vento|Ostra`),
  saopaulo: lista(`Metrô|Ônibus|Prédio|Táxi|Buzina|Skate|Sushi|Parque|Shopping|Escritório|Moto|Loja|Corrida|Samba|Estádio|Teatro|Helicóptero|Capacete|Pombo|Sanduíche|Pressa|Túnel|Porteiro|Turista`),
  minas: lista(`Montanha|Igreja|Sino|Ouro|Fogueira|Doce de leite|Fogão|Couve|Galo|Trator|Feijão|Panela|Biscoito|Bolo|Fazendeiro|Raposa|Pedra|Burro|Porco|Padre|Cobertor|Goiaba|Frango|Sítio`),
  adulto: lista(`Cerveja|Vinho|Boteco|Namoro|Motel|Cama|Perfume|Sogra|Ex-namorado|Cueca|Sutiã|Balada|Ressaca|Lua de mel|Aliança|Paixão|Divórcio|Solteiro|Noiva|Morango|Salto alto|Cassino|Garçonete|Lençol`),
};

export const DIFICEIS = {
  geral: lista(`
Pernilongo|Bicho-preguiça|Tamanduá|Tucano|Urubu|Vaga-lume|Camaleão|Escorpião|Avestruz|Lagartixa|Piranha|Gambá|Ornitorrinco|Carrapato|Pavão|Ouriço|Caracol|Cupim
Despertador|Boia|Extintor|Grampeador|Lupa|Termômetro|Berimbau|Cofre|Algema|Bússola|Orelhão|Varal|Rodo|Catraca|Estetoscópio|Dobradiça|Retrovisor|Abajur|Ralo|Rede
Controle remoto|Escova de dentes|Papel higiênico|Micro-ondas|Fio dental|Âncora|Ampulheta|Parafuso|Agulha|Alfinete|Balança|Cadeado|Bengala|Paraquedas|Periscópio|Ímã|Guindaste|Carimbo|Isqueiro|Peneira
Curativo|Peruca|Tapete|Cortina|Lousa|Satélite|Submarino|Trampolim|Escudo|Troféu|Máscara|Mapa|Diário|Envelope|Dominó|Bolha|Pilha|Tomada|Antena|Fantoche
Pamonha|Feijoada|Farofa|Tapioca|Paçoca|Jabuticaba|Rapadura|Chimarrão|Algodão-doce|Canjica|Gengibre|Alho|Canela|Fermento|Gelatina|Azeitona|Vinagre|Panqueca
Cartório|Rodoviária|Cemitério|Prisão|Lavanderia|Copacabana|Delegacia|Antártida|Pantanal|Amazônia|Labirinto|Caverna|Oásis|Farol|Pirâmide|Porão|Garagem|Pedágio|Camarim|Feira
Saci|Lobisomem|Drácula|Frankenstein|Múmia|Curupira|Mona Lisa|Einstein|Cleópatra|Robin Hood|Sherlock Holmes|Santos Dumont|Cupido|Gêmeos|Ninja|Espantalho
Espirro|Cambalhota|Selfie|Cócega|Surfe|Boxe|Bocejo|Soluço|Capoeira|Faxina|Mergulho|Mudança|Massagem|Malabarismo|Árbitro|Dublagem|Leilão|Eco|Sombra|Sonâmbulo
Frevo|Forró|Montanha-russa|Novela|Amigo-secreto|Loteria|Ensaio|Aplauso|Maratona|Xadrez|Tatuagem|Autógrafo
Saudade|Preguiça|Raiva|Fofoca|Burocracia|Ciúme|Azar|Timidez|Mentira|Silêncio|Insônia|Ironia|Destino|Coragem|Memória|Gravidade|Infância|Trânsito|Senha|Fila
Eclipse|Terremoto|Neblina|Maré|Raiz|Diamante|Esqueleto|Umbigo|Bigode|Impressão digital
`),
  reveillon: lista(`Fogos de artifício|Contagem regressiva|Simpatia|Promessa|Lentilha|Rolha|Romã|Confete|Dieta|Academia|Horóscopo|Superstição|Ceia|Repelente|Mangueira|Multidão|Purpurina|Rabanada|Engarrafamento|Ar-condicionado|Cápsula do tempo|Soneca|Churrasqueira|Uva-passa|Cueca amarela`),
  praia: lista(`Água-viva|Guarda-sol|Protetor solar|Salva-vidas|Castelo de areia|Canga|Frescobol|Quiosque|Jangada|Calçadão|Náufrago|Mergulhador|Duna|Caiaque|Queimadura|Cavalo-marinho|Tsunami|Marinheiro|Horizonte|Cruzeiro|Bermuda|Anzol|Isopor|Rede de pesca|Pé de pato`),
  saopaulo: lista(`Avenida Paulista|Garoa|Rodízio|Marginal|Grafite|Crachá|Motoboy|Reunião|Planilha|Viaduto|Escada rolante|Mortadela|Autódromo|Poluição|Arranha-céu|Vitrine|Estagiário|Happy hour|Bolsa de valores|Concreto|Buraco|Manobrista|Estacionamento|Liberdade|Multa|Hora extra`),
  minas: lista(`Pão de queijo|Carro de boi|Garimpo|Ouro Preto|Tiradentes|Aleijadinho|Torresmo|Cachaça|Quiabo|Procissão|Ladeira|Caipira|Sanfona|Berrante|Estrada de terra|Colcha de retalhos|Gruta|Compadre|Coador|Curral|Crochê|Porteira|Moinho|Disco voador|Quadrilha`),
  adulto: lista(`Camisinha|Lingerie|Striptease|Cantada|Traição|Amante|Paquera|Fantasia|Chifre|Nudez|Strip poker|Catuaba|Saideira|Bafômetro|Pole dance|Fetiche|Amizade colorida|Comanda|Bêbado|Tentação|Afrodisíaco|Espelho no teto|Encontro às cegas|Sex shop|Tequila|Flerte|Vexame|Decote`),
};
