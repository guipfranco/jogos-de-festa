// Palavras do jogo. Só o servidor lê. Boa palavra aqui: todo mundo conhece, dá para chegar nela por caminhos bem diferentes
// e tem uma dica óbvia que tenta a mesa inteira a repetir. Parte veio dos papéis já aprovados do Papelitos.
const lista = t => t.trim().split(/\s*[|\n]\s*/);

export const FACEIS = lista(`
Capivara|Polvo|Jacaré|Galinha|Papagaio|Tartaruga|Elefante|Macaco|Cobra|Sapo|Pinguim|Girafa|Borboleta|Formiga|Tubarão|Vaca|Caranguejo|Morcego|Barata|Coruja
Abelha|Cavalo|Leão|Baleia|Coelho|Camelo|Aranha|Dinossauro|Dragão|Pérola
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
`);

export const DIFICEIS = lista(`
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
`);
