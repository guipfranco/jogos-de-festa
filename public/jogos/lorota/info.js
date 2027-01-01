export default {
  nome: 'Fibbage', minutos: 20, tv: true, facil: true, melhor: [4, 8], resumo: 'Invente uma mentira boa e ache a verdade entre as outras.', min: 3, max: 10, cor: '#0b5475', capa: { cor: '#f5b12e', tinta: '#0f2a40', tam: 1 },
  como: ['Aparece um fato verdadeiro e esquisito, com um pedaço faltando.', 'Cada pessoa inventa uma mentira para completar.', 'As mentiras e a verdade aparecem misturadas. Escolha a que você acha verdadeira.', 'Você ganha 2 pontos se achar a verdade, e mais 1 por pessoa que cair na sua mentira.', 'Na última pergunta, tudo vale o triplo.'],
  cfg: {
    perguntas: { rotulo: 'Perguntas', padrao: 8, opcoes: [[5, '5'], [8, '8'], [12, '12']] },
    tempo: { rotulo: 'Tempo para escrever', padrao: 60, opcoes: [[45, '45 s'], [60, '60 s'], [90, '90 s']] },
  },
};
