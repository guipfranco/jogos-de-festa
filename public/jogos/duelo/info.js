export default {
  nome: 'Quiplash', minutos: 20, tv: true, facil: true, melhor: [4, 8], resumo: 'Escreva a resposta mais engraçada. A sala vota entre duas.', min: 3, max: 12, cor: '#6a1b9a', capa: { cor: '#4a0f7d', tinta: '#ffffff', tam: 1.25 },
  como: [
    'Cada pessoa completa em segredo duas frases com a resposta mais engraçada que conseguir.',
    'Cada frase foi para duas pessoas. As duas respostas aparecem sem nome e o resto da sala vota.',
    'Um duelo vale 100 pontos, divididos conforme os votos. Quem leva todos, com três ou mais, ganha 50 de bônus.',
    'A rodada 2 vale o dobro e a 3, o triplo.',
    'Na final, todos completam a mesma frase e cada voto conta pontos. Com 3 pessoas, é assim em todas as rodadas.',
  ],
  cfg: {
    pacotes: { rotulo: 'Pacotes', varios: true, padrao: ['geral'], opcoes: [['geral', 'Geral'], ['reveillon', 'Réveillon e verão'], ['praia', 'Praia'], ['saopaulo', 'São Paulo'], ['minas', 'Minas Gerais'], ['adulto', 'Só adultos (18+)']] },
    rodadas: { rotulo: 'Rodadas de duelo, antes da final', padrao: 2, opcoes: [[1, '1'], [2, '2'], [3, '3']] },
    tempo: { rotulo: 'Tempo para escrever', padrao: 90, opcoes: [[60, '60 s'], [90, '90 s'], [120, '2 min']] },
  },
};
