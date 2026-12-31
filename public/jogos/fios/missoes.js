// As oito missões e as ferramentas, para o servidor e para as telas.
// n: números de 1 a n, quatro fios de cada. a: amarelos. d: armadilhas na bomba. dDe: quantos lugares possíveis são anunciados (maior que d: um é alarme falso).
// folga: soma ao total de erros. mais: erros além da folga conforme as pessoas, porque com mesa cheia a missão ficava mais difícil que as seguintes. semPista, borrada, tranca, semRepetir: a restrição da missão.
export const MISSOES = {
  1: { nome: 'Bomba de treino', n: 6, a: 0, d: 0, folga: 0, ferr: false, texto: 'Fios do 1 ao 6, quatro de cada.' },
  2: { nome: 'Bomba na marmita', n: 8, a: 0, d: 0, folga: 0, ferr: true, texto: 'Fios do 1 ao 8. Entram as ferramentas: cada uma destrava quando dois fios do número dela são cortados.' },
  3: { nome: 'Bomba no bolo', n: 10, a: 2, d: 0, folga: 0, ferr: true, texto: 'Fios do 1 ao 10 e dois amarelos. Amarelo só se corta com amarelo.' },
  4: { nome: 'Bomba no elevador', n: 10, a: 2, d: 1, folga: 0, ferr: true, texto: 'Um dos fios é uma armadilha. Quem apontar para ela estoura a bomba na hora.' },
  5: { nome: 'Bomba de chocolate', n: 12, a: 2, d: 1, folga: 0, mais: { 5: 1 }, ferr: true, borrada: true, texto: 'Fios do 1 ao 12. A etiqueta está melada: o erro só mostra se o fio é par ou ímpar.' },
  6: { nome: 'Bomba no cofre', n: 12, a: 2, d: 2, folga: 0, ferr: true, tranca: 4, texto: 'Duas armadilhas. Um número está trancado: só pode ser cortado depois que quatro outros estiverem completos.' },
  7: { nome: 'Bomba no escuro', n: 12, a: 4, d: 2, folga: 1, mais: { 4: 1, 5: 2 }, ferr: true, semPista: true, texto: 'Quatro amarelos, duas armadilhas e nenhuma pista no começo. Em troca, dá para errar mais.' },
  8: { nome: 'Bomba da virada', n: 12, a: 4, d: 2, dDe: 3, folga: -1, ferr: true, semRepetir: true, texto: 'Um erro a menos. Não vale repetir o número da jogada anterior. Dos três lugares anunciados de armadilha, um é alarme falso.' },
};
// A bomba estoura neste erro, conforme as pessoas, mais a folga da missão.
export const ERROS = { 2: 3, 3: 4, 4: 5, 5: 6 };
export const limite = (missao, n) => ERROS[n] + MISSOES[missao].folga + (MISSOES[missao].mais?.[n] ?? 0);
export const FERRAMENTAS = {
  triplo: { nome: 'Alicate triplo', faz: 'Aponte três fios da mesma fileira de uma vez. Basta um acertar.' },
  fita: { nome: 'Fita isolante', faz: 'O próximo erro do grupo não conta, nem na armadilha.' },
  balde: { nome: 'Balde d’água', faz: 'Molha o pavio: apaga um erro do grupo.' },
  lanterna: { nome: 'Lanterna', faz: 'Mostre a todos onde está um fio seu.' },
  multimetro: { nome: 'Multímetro', faz: 'Aponte dois fios vizinhos de alguém: todos ficam sabendo se são iguais.' },
  radio: { nome: 'Rádio', faz: 'Escolha um número: todos ficam sabendo quem ainda tem.' },
};
export const DUPLO = { nome: 'Alicate duplo', faz: 'Aponte dois fios da mesma fileira de uma vez. Basta um acertar. Cada pessoa tem um por missão.' };
