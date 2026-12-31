// Nomes dos controles do Spaceteam. Tudo inventado aqui: mudança velha, cozinha, boteco e espaço.
// Nome curto (cabe em duas linhas de um botão de meia tela) e bom de gritar. O sorteio não põe dois parecidos no mesmo trecho.
const lista = (artigo, t) => t.trim().split('\n').map(n => [artigo, n.trim()]);

// Servem de botão, de chave ou de seletor.
export const NOMES = [...lista('a', `
Rebimboca Lunar
Panela de Vácuo
Buzina Carente
Geladeira Nuclear
Turbina de Garapa
Mangueira Astral
Cafeteira Orbital
Escotilha Fofoqueira
Válvula Chorona
Lâmpada Teimosa
Broca Sonâmbula
Catraca Sideral
Fechadura Tímida
Hélice de Pastel
Jarra Elétrica
Kombucha Reserva
Marmita Blindada
Nuvem de Farofa
Ombreira Térmica
Pipoqueira Tática
Quina do Armário
Rolha do Universo
Sanfona a Laser
Tampa do Infinito
Unha de Titânio
Vassoura Iônica
Xícara Antiaérea
Zabumba Digital
Alavanca Magoada
Bacia de Plasma
Calota Voadora
Dentadura Sônica
Esponja Sensível
Fita de Emergência
Gaveta sem Fundo
Isca de Cometa
Lombada Portátil
Moela do Motor
Peruca do Piloto
Rede de Dormir
Sirene Rouca
Torneira Solar
Ventosa Dramática
Batedeira Cósmica
Cortina de Fumaça
Dobradiça Ansiosa
Empada Radioativa
Frigideira Quântica
Goteira Oficial
Lixeira Ejetora
Maçaneta Invisível
Pantufa Magnética
Rosca Espanada
Tomada Medrosa
Vitrola de Fuga
Bengala Turbo
Chaleira Furiosa
Espreguiçadeira
Gambiarra Mestra
Pochete do Capitão
Samambaia Piloto
Tábua de Marte
Corneta do Sono
Bigorna Inflável`), ...lista('o', `
Chuveiro Atômico
Freio de Mingau
Ventilador de Teto
Parafuso Solitário
Cinzeiro Galáctico
Sofá Ejetável
Guarda-Chuva Solar
Farol de Milho
Pneu de Pudim
Radar de Boteco
Cobertor Blindado
Tanque de Groselha
Espelho Vaidoso
Bule Supersônico
Motor de Lasanha
Aquário Pilotável
Botijão Poético
Colchão a Jato
Despertador Gago
Escapamento Doce
Fogão Telepata
Gerador de Soneca
Hidrante Saudoso
Ímã de Problema
Joelho Mecânico
Liquidificador
Martelo Educado
Nariz do Foguete
Ovo de Reserva
Porta-Luvas Fundo
Queijo de Bordo
Rodo Hidráulico
Saca-Rolha Mental
Tapete Decolável
Umbigo da Nave
Varal de Antimatéria
Xaveco Automático
Zíper do Casco
Abajur Climático
Biombo Secreto
Carburador Vegano
Disjuntor Dengoso
Exaustor de Mágoa
Funil Estelar
Grampo Heroico
Interfone Fantasma
Lustre de Combate
Macacão de Gala
Orégano de Resgate
Pistão Preguiçoso
Quiabo Lubrificante
Repolho Refletor
Secador de Meteoro
Tamborim Central
Vaso Sanitário B
Berrante Espacial
Cadarço do Trem
Estilingue Militar
Garfo Giratório
Pandeiro Atento
Serrote Diplomata
Triciclo Interno
Bafômetro Lunar
Churrasco de Pouso
Dominó Hidropônico
Penico Pressurizado`)];

// Bomba: só conta depois de quatro toques seguidos.
export const BOMBAS = [...lista('a', `
Sanguessuga Diesel
Bexiga do Tanque
Seringa de Molho
Cuíca Pneumática
Almofada de Ar
Privada Reversa`), ...lista('o', `
Fole Asmático
Pulmão do Baú
Desentupidor Real
Acordeão Hidráulico
Sifão de Tubaína
Bote Murcho
Inalador do Motor
Regador de Turbina`)];

// Três posições com nome.
export const ESCOLHAS = [
  ['o', 'Termostato do Sogro', ['Gelado', 'Morno', 'Fervendo']],
  ['o', 'Humor do Copiloto', ['Azedo', 'Neutro', 'Eufórico']],
  ['o', 'Ponto do Macarrão', ['Cru', 'No dente', 'Papa']],
  ['a', 'Marcha do Caminhão', ['Ponto', 'Ré', 'Reza']],
  ['a', 'Trilha da Cabine', ['Forró', 'Bolero', 'Silêncio']],
  ['o', 'Escudo de Marmitex', ['Aberto', 'Meio', 'Lacrado']],
  ['o', 'Bigode do Motorista', ['Fino', 'Farto', 'Raspado']],
  ['a', 'Dieta do Reator', ['Alface', 'Coxinha', 'Jejum']],
  ['a', 'Inclinação do Banco', ['Reto', 'Torto', 'Deitado']],
  ['o', 'Rumo da Bússola', ['Casa', 'Bar', 'Sogra']],
  ['o', 'Nível de Fofoca', ['Discreto', 'Vizinho', 'Rádio']],
  ['a', 'Lona da Mudança', ['Frouxa', 'Justa', 'Nó cego']],
  ['o', 'Cheirinho do Painel', ['Pinho', 'Morango', 'Mofo']],
  ['a', 'Janela do Baú', ['Fresta', 'Metade', 'Tudo']],
  ['o', 'Sotaque do Robô', ['Mineiro', 'Gaúcho', 'Baiano']],
  ['a', 'Coragem da Equipe', ['Pouca', 'Média', 'Falsa']],
  ['o', 'Açúcar do Suco', ['Zero', 'Uma', 'Dez']],
  ['a', 'Faixa do Rádio', ['Futebol', 'Missa', 'Chiado']],
  ['o', 'Tamanho do Pulo', ['Curto', 'Longo', 'Exagero']],
  ['a', 'Gravata do Fiscal', ['Lisa', 'Xadrez', 'Bolinha']],
];

// O que se grita para um botão, e o que está escrito nele.
export const VERBOS = ['Aperte', 'Cutuque', 'Soque', 'Belisque', 'Acione', 'Futuque'];

export const TRECHOS = ['Saída da Garagem', 'Marginal de Saturno', 'Pedágio de Plutão', 'Nebulosa do Churrasco', 'Lombada do Cometa', 'Serra dos Meteoros', 'Feira de Andrômeda', 'Obra na Via Láctea',
  'Retorno de Júpiter', 'Curva da Estrela Bêbada', 'Viaduto do Buraco Negro'];
export const ULTIMO = 'Ladeira da Entrega';
