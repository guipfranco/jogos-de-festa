// As oito missões e as ferramentas, para o servidor e para as telas.
// n: números de 1 a n, quatro fios de cada. a: amarelos. d: desencapados no quadro. dDe: quantos lugares possíveis são anunciados (maior que d: um é alarme falso).
// folga: soma ao total de erros. mais: erros além da folga conforme as pessoas, porque com mesa cheia a missão ficava mais difícil que as seguintes. semPista, borrada, tranca, semRepetir: a restrição da missão.
export const MISSOES = {
  1: { nome: 'Portaria', n: 6, a: 0, d: 0, folga: 0, ferr: false, texto: 'Fios do 1 ao 6, quatro de cada.' },
  2: { nome: 'Garagem', n: 8, a: 0, d: 0, folga: 0, ferr: true, texto: 'Fios do 1 ao 8. Entram as ferramentas: cada uma destrava quando dois fios do número dela são ligados.' },
  3: { nome: 'Salão de festas', n: 10, a: 2, d: 0, folga: 0, ferr: true, texto: 'Fios do 1 ao 10 e dois amarelos. Amarelo só liga com amarelo.' },
  4: { nome: 'Elevador', n: 10, a: 2, d: 1, folga: 0, ferr: true, texto: 'Entra um fio desencapado. Quem apontar para ele causa o apagão na hora.' },
  5: { nome: 'Bomba d’água', n: 12, a: 2, d: 1, folga: 0, mais: { 5: 1 }, ferr: true, borrada: true, texto: 'Fios do 1 ao 12. A etiqueta está borrada: o erro só mostra se o fio é par ou ímpar.' },
  6: { nome: 'Casa de máquinas', n: 12, a: 2, d: 2, folga: 0, ferr: true, tranca: 4, texto: 'Dois desencapados. Um número está trancado: só pode ser ligado depois que quatro outros estiverem completos.' },
  7: { nome: 'Terraço', n: 12, a: 4, d: 2, folga: 1, mais: { 4: 1, 5: 2 }, ferr: true, semPista: true, texto: 'Quatro amarelos, dois desencapados e nenhuma pista no começo. Em troca, dá para errar mais.' },
  8: { nome: 'Virada do ano', n: 12, a: 4, d: 2, dDe: 3, folga: -1, ferr: true, semRepetir: true, texto: 'Um erro a menos. Não vale repetir o número da jogada anterior. Dos três lugares anunciados de desencapado, um é alarme falso.' },
};
// O apagão vem neste erro, conforme as pessoas, mais a folga da missão.
export const ERROS = { 2: 3, 3: 4, 4: 5, 5: 6 };
export const limite = (missao, n) => ERROS[n] + MISSOES[missao].folga + (MISSOES[missao].mais?.[n] ?? 0);
export const FERRAMENTAS = {
  extensao: { nome: 'Extensão', faz: 'Aponte três fios da mesma fileira de uma vez. Basta um acertar.' },
  fita: { nome: 'Fita isolante', faz: 'O próximo erro do grupo não conta, nem em fio desencapado.' },
  disjuntor: { nome: 'Disjuntor novo', faz: 'Apaga um erro do grupo.' },
  lanterna: { nome: 'Lanterna', faz: 'Mostre a todos onde está um fio seu.' },
  multimetro: { nome: 'Multímetro', faz: 'Aponte dois fios vizinhos de alguém: todos ficam sabendo se são iguais.' },
  interfone: { nome: 'Interfone', faz: 'Escolha um número: todos ficam sabendo quem ainda tem.' },
};
export const BENJAMIM = { nome: 'Benjamim', faz: 'Aponte dois fios da mesma fileira de uma vez. Basta um acertar. Cada pessoa tem um por missão.' };
