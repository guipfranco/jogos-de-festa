export default {
  nome: 'Drawful', minutos: 20, tv: true, facil: true, melhor: [4, 7], resumo: 'Desenhe uma frase maluca e invente títulos falsos para os desenhos dos outros.', min: 3, max: 8, cor: '#0f4a38', capa: { cor: '#0f4a38', tinta: '#fff3d6', tam: 1.15 },
  como: [
    'Cada pessoa desenha uma frase maluca que só ela vê. Não vale escrever no desenho.',
    'Os desenhos aparecem um a um, e todos, menos quem desenhou, inventam um título que pareça o verdadeiro.',
    'Os títulos aparecem misturados com o verdadeiro. Achar o verdadeiro vale 2 pontos, e quem desenhou ganha 1 por pessoa que achou.',
    'Cada pessoa que cair no seu título vale 1 ponto para você. Se ninguém achar o verdadeiro, só pontua quem enganou.',
    'Ganha quem somar mais. As curtidas não valem ponto, mas o mais curtido é anunciado no fim.',
  ],
  cfg: {
    pacotes: { rotulo: 'Pacotes', varios: true, padrao: ['geral'], opcoes: [['geral', 'Geral'], ['reveillon', 'Réveillon e verão'], ['praia', 'Praia'], ['saopaulo', 'São Paulo'], ['minas', 'Minas Gerais'], ['adulto', 'Só adultos (18+)']] },
    rodadas: { rotulo: 'Desenhos por pessoa (no automático, 2 até 5 pessoas e 1 de 6 em diante)', padrao: 'auto', opcoes: [['auto', 'Auto'], [1, '1'], [2, '2'], [3, '3']] },
    desenhar: { rotulo: 'Tempo para desenhar', padrao: 90, opcoes: [[60, '60 s'], [90, '90 s'], [120, '120 s']] },
    escrever: { rotulo: 'Tempo para inventar o título', padrao: 45, opcoes: [[30, '30 s'], [45, '45 s'], [60, '60 s']] },
  },
};
