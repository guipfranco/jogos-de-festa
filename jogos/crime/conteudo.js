// Conteúdo próprio. Carta com até 18 letras. Um item por vírgula.
const lista = t => t.split(/,|\n/).map(x => x.trim()).filter(Boolean);
export const ARMAS = lista(`
Frigideira, Panela de pressão, Rolo de macarrão, Bola de boliche, Coco verde, Jaca madura, Haltere de 10 kg, Botijão de gás, Filtro de barro, Vaso de samambaia
Troféu de truco, Berrante, Guarda-chuva, Chinelo da vó, Lista telefônica, Taco de sinuca, Remo de caiaque, Peru congelado, Pão dormido, Rapadura
Farofa seca, Espinha de peixe, Caroço de azeitona, Bala de banana, Uva-passa, Maionese ao sol, Camarão suspeito, Café requentado, Chá da vizinha, Pimenta caseira
Cachaça sem rótulo, Baiacu mal limpo, Cogumelo do mato, Palmito estufado, Perfume falso, Naftalina, Raticida, Água sanitária, Bolo vencido, Açaí batizado
Chuveiro elétrico, Extensão velha, Pisca-pisca, Secador na pia, Torradeira, Guitarra elétrica, Cerca elétrica, Gato de luz, Churrasqueira, Fondue fervendo
Ferro de passar, Rojão, Vela aromática, Sauna trancada, Chapinha, Freezer do porão, Ar no 16, Picolé gigante, Gelo seco, Escada bamba
Casca de banana, Sabonete molhado, Varanda sem grade, Elevador quebrado, Rede mal amarrada, Pula-pula, Tobogã, Asa-delta usada, Cachecol, Fio dental
Varal de roupa, Serpentina, Fone com fio, Cordão de crachá, Travesseiro, Saco de confete, Edredom, Balão de festa, Fantasia apertada, Piscina inflável
Caixa-d'água, Boia furada, Sopa funda, Agulha de tricô, Cacto, Abridor de latas, Saca-rolhas, Faca de pão, Palito de dente, Salto agulha
Prego enferrujado, Dardo, Espeto de picanha, Ganso bravo, Enxame de abelhas, Escorpião, Pinscher furioso, Capivara, Sucuri, Água-viva
Patinete elétrico, Carrinho de feira, Trio elétrico, Kombi sem freio, Jet ski, Trator, Portão automático, Catraca de ônibus, Karaokê, Vuvuzela
Susto no corredor, Áudio de 9 minutos, Conta de luz, Piada do pavê, Cócegas, Liquidificador, Cortador de grama, Esteira de correr, Furadeira, Ventilador de teto
Cama dobrável, Pistola de cola, Rede de pesca, Barraca de praia`);
export const VESTIGIOS = lista(`
Fio de cabelo, Batom vermelho, Bituca de cigarro, Recibo do mercado, Botão de camisa, Unha postiça, Cílio postiço, Brinco sem par, Aliança, Chave reserva
Chaveiro de time, Crachá, Boleto rasgado, Bilhete de loteria, Cupom fiscal, Senha do banco, Santinho, Ficha de boteco, Tampinha, Rolha
Guardanapo dobrado, Copo descartável, Canudo mordido, Palito de picolé, Papel de bombom, Farelo de biscoito, Mancha de vinho, Mancha de dendê, Mancha de graxa, Gota de esmalte
Pingo de vela, Cinza de incenso, Areia da praia, Barro no tapete, Folha seca, Pétala de rosa, Pena de galinha, Pelo de gato, Pelo de cachorro, Ração
Teia de aranha, Formigas em fila, Concha, Escama de peixe, Osso de frango, Casca de amendoim, Semente de fruta, Grão de arroz, Caroço de manga, Fatia de pizza
Coxinha mordida, Brigadeiro pisado, Pote de sorvete, Marmita sem tampa, Garrafa térmica, Cuia de chimarrão, Colher torta, Garfo de plástico, Prato lascado, Taça quebrada
Pano de prato, Avental sujo, Luva de borracha, Esponja molhada, Rodo, Balde furado, Pregador de roupa, Meia sem par, Cueca no varal, Chinelo sem tira
Tênis novo, Bota de borracha, Salto quebrado, Cadarço, Cinto de couro, Gravata frouxa, Boné, Chapéu de palha, Óculos quebrados, Lente de contato
Lenço bordado, Peruca loira, Dentadura, Bigode falso, Nariz de palhaço, Máscara, Confete, Glitter, Língua de sogra, Chapéu de festa
Balão murcho, Fita de presente, Cartão sem nome, Carta de amor, Bilhete anônimo, Foto rasgada, Foto 3x4, Diário trancado, Agenda de papel, Lista de compras
Receita médica, Bula, Cartela vazia, Curativo, Termômetro, Bolsa de gelo, Algodão, Frasco sem rótulo, Seringa de tempero, Cotonete
Escova de dentes, Sabonete com pelo, Touca de banho, Toalha de hotel, Roupão, Shampoo no fim, Papel higiênico, Perfume doce, Desodorante, Pente
Celular trincado, Áudio apagado, Selfie tremida, Print de conversa, Carregador, Controle remoto, Pilha gasta, Pen drive, Fone de ouvido, Mouse sem fio
Senha do Wi-Fi, Nota de dois reais, Moeda antiga, Cofrinho quebrado, Carteira vazia, Cartão recusado, Cheque sem fundo, Carnê da loja, Joia falsa, Relógio parado
Passagem de ônibus, Bilhete do metrô, Mapa rabiscado, Mala trocada, Etiqueta de mala, Capacete, Marca de pneu, Multa de trânsito, Cheirinho de carro, Parafuso
Prego torto, Fita isolante, Fita métrica, Chave de fenda, Lata de tinta, Pincel seco, Serragem, Cimento fresco, Corda, Corrente
Cadeado aberto, Lanterna, Fósforo riscado, Isqueiro, Vela de bolo, Sacola de mercado, Caixa de papelão, Plástico-bolha, Jornal velho, Livro autografado
Marcador de texto, Caneta mordida, Clipe torto, Post-it, Carimbo, Ata do condomínio, Prancheta, Apito, Medalha, Bola murcha
Raquete, Peteca, Pipa, Dado viciado, Ás na manga, Peça de dominó, Bola de sinuca, Palheta de violão, Corda de violão, Pandeiro
Disco arranhado, Ingresso de show, Pulseira de festa, Anão de jardim, Ímã de geladeira, Pinguim de louça, Santo sem cabeça, Terço, Fitinha do Bonfim, Sal grosso
Galho de arruda, Protetor solar, Óculos de sol, Canga, Cadeira virada, Pegada molhada, Cheiro de queimado`);
const p = (t, o) => ({ t, o: lista(o) });
export const CAUSA = p('Causa da morte', 'Pancada, Falta de ar, Veneno ou comida, Choque ou calor, Corte ou furo, Susto ou queda');
// Entra sempre um destes.
export const LUGARES = [
  p('Onde foi', 'Cozinha, Banheiro, Quarto, Quintal, Garagem, Rua'),
  p('Onde foi', 'Salão de festas, Elevador, Portaria, Piscina, Churrasqueira, Área de serviço'),
  p('Onde foi', 'Praia, Rodoviária, Sítio, Shopping, Boteco, Hotel'),
  p('Onde foi', 'Escritório, Academia, Salão de beleza, Mercado, Igreja, Estádio'),
];
export const PAINEIS = [
  p('Clima', 'Sol de rachar, Chuva forte, Frio, Ventania, Abafado, Noite estrelada'),
  p('Quanto durou', 'Um instante, Alguns minutos, Uma hora, A noite toda, Dias, Ninguém reparou'),
  p('A vítima estava', 'Comendo, Dormindo, Trabalhando, Dançando, Tomando banho, Discutindo'),
  p('O culpado sentia', 'Raiva, Inveja, Medo, Tédio, Paixão, Fome'),
  p('Estado do corpo', 'Intacto, Molhado, Sujo, Torto, Gelado, Tostado'),
  p('Barulho na hora', 'Silêncio, Estrondo, Gritos, Música, Zumbido, Algo quebrando'),
  p('Cheiro no local', 'Comida, Queimado, Perfume, Mofo, Produto de limpeza, Nada'),
  p('Hora do crime', 'Café da manhã, Almoço, Fim de tarde, Hora da novela, Madrugada, Hora do rush'),
  p('Que ocasião', 'Churrasco, Réveillon, Aniversário, Carnaval, Festa junina, Dia comum'),
  p('Quem era a vítima', 'Síndico, Parente distante, Chefe, Vizinho barulhento, Celebridade, Turista'),
  p('Motivo', 'Dinheiro, Ciúme, Vingança, Fofoca, Vaga na garagem, Foi sem querer'),
  p('Tamanho da prova', 'Cabe no bolso, Cabe na mão, Cabe na mochila, Só com ajuda, Do tamanho da porta, Quase invisível'),
  p('Do que é feito', 'Metal, Plástico, Papel ou pano, Madeira ou planta, Vidro ou louça, Algo vivo'),
  p('Cor que chama', 'Vermelho, Azul, Verde, Amarelo, Preto, Branco'),
  p('Formato', 'Redondo, Comprido, Pontudo, Achatado, Mole, Sem forma'),
  p('Como se consegue', 'Todo mundo tem, No mercado, Loja especial, Na natureza, Herança, Com o vizinho'),
  p('Quanto custa', 'Nada, Uns trocados, Um dia de trabalho, Uma fortuna, Preço de turista, Não está à venda'),
  p('Quem usaria', 'Uma avó, Um adolescente, Um esportista, Um cozinheiro, Um artista, Um funcionário'),
  p('Primeira impressão', 'Acidente, Pegadinha, Coisa de novela, Azar, Plano perfeito, Trapalhada'),
  p('Sensação ao tocar', 'Áspero, Liso, Grudento, Macio, Gelado, Quente'),
  p('O culpado parece', 'Muito forte, Muito esperto, Desajeitado, Vaidoso, Elegante, Esfomeado'),
  p('Quem ouviu falar', 'O porteiro, O grupo da família, A imprensa, O cachorro, A rua inteira, Ninguém'),
  p('Sinal na cena', 'Marca no chão, Algo faltando, Algo fora do lugar, Tudo arrumado, Bagunça geral, Poça'),
  p('Preparação', 'Nenhuma, Cinco minutos, Uma ida às compras, Semanas de plano, Um curso, Ajuda de alguém'),
  p('Manchete', 'Cozinha do terror, Festa que acabou mal, Perigo em casa, Natureza se vinga, Moda que mata, Tecnologia falha'),
  p('Lembra que época', 'Infância, Férias, Tempo da vovó, Futuro, Fim de ano, Segunda-feira'),
  p('Parte do corpo', 'Cabeça, Mãos, Pés, Barriga, Pescoço, Costas'),
  p('Onde se guarda', 'Gaveta, Geladeira, Guarda-roupa, Bolsa, Área externa, Não se guarda'),
];
