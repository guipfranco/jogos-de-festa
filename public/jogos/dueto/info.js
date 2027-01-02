// Quantas palavras há para achar, somando as duas chaves (três estão nas duas).
export const TOTAL = 15;
export default {
  nome: 'Codinomes Dueto', minutos: 20, tv: false, facil: false, melhor: [2, 2], resumo: 'Troquem dicas de uma palavra e achem juntos as 15 certas, sem tocar na armadilha.', min: 2, max: 2, cor: '#1b4b8f', capa: { cor: '#bfe3f2', tinta: '#12294a', tam: .94 }, grupo: true,
  como: [
    'Vocês jogam juntos, com a mesma grade de 25 palavras e uma chave para cada um. A sua chave mostra as 9 palavras que a outra pessoa tem de achar.',
    'Um dá a dica: uma palavra e um número, de quantas palavras combinam com ela. O outro toca e confirma. Depois trocam.',
    'Acertou, pode continuar enquanto quiser. Palavra neutra ou parar gasta uma vez.',
    'Tocou numa armadilha da chave do outro, os dois perdem na hora. Cuidado: a mesma palavra pode ser boa numa chave e armadilha na outra.',
    'Acabaram as vezes? Ainda dá para arriscar, sem dicas novas, mas qualquer erro encerra. Achem as 15 e vocês ganham.',
  ],
  cfg: {
    pacotes: { rotulo: 'Pacotes', varios: true, padrao: ['geral'], opcoes: [['geral', 'Geral'], ['reveillon', 'Réveillon e verão'], ['praia', 'Praia'], ['saopaulo', 'São Paulo'], ['minas', 'Minas Gerais'], ['adulto', 'Só adultos (18+)']] },
    vezes: { rotulo: 'Dificuldade', padrao: 9, opcoes: [[11, 'Leve, 11 vezes'], [9, 'Normal, 9'], [7, 'Difícil, 7']] },
    tempo: { rotulo: 'Tempo por etapa', padrao: 0, opcoes: [[0, 'Sem limite'], [90, '90 s'], [180, '3 min']] },
  },
};
