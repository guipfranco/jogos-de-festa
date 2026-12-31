export default {
  nome: 'Just One', minutos: 20, tv: false, facil: true, melhor: [4, 7], resumo: 'Escreva uma dica de uma palavra só. Se alguém escrever igual, as duas somem.', min: 3, max: 10, cor: '#ffd95a', capa: { cor: '#12352b', tinta: '#fbf8ec', tam: 1.12 }, grupo: true,
  como: [
    'Em cada rodada uma pessoa adivinha. As outras veem a palavra e escrevem, em segredo, uma dica de uma palavra só.',
    'Dicas repetidas somem antes de quem adivinha ver. Fuja do óbvio.',
    'Quem adivinha tem um palpite só, ou passa.',
    'Todo mundo joga junto: o placar é do grupo.',
  ],
  cfg: {
    pacotes: { rotulo: 'Pacotes', varios: true, padrao: ['geral'], opcoes: [['geral', 'Geral'], ['reveillon', 'Réveillon e verão'], ['praia', 'Praia'], ['saopaulo', 'São Paulo'], ['minas', 'Minas Gerais'], ['adulto', 'Só adultos (18+)']] },
    rodadas: { rotulo: 'Rodadas', padrao: 'volta', opcoes: [['volta', 'Uma volta'], [8, '8'], [13, '13']] },
    tempo: { rotulo: 'Tempo para a dica', padrao: 60, opcoes: [[45, '45 s'], [60, '60 s'], [90, '90 s']] },
    nivel: { rotulo: 'Palavras', padrao: 'misturado', opcoes: [['facil', 'Fáceis'], ['misturado', 'Misturadas']] },
  },
};
