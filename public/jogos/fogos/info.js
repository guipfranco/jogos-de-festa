export default {
  nome: 'Hanabi', minutos: 25, tv: false, facil: false, melhor: [3, 4], resumo: 'Dê dicas para soltar os fogos: só você não vê as suas cartas.', min: 2, max: 5, cor: '#3a2f96', capa: { cor: '#12164a', tinta: '#ffffff', tam: 1.05 }, grupo: true,
  como: [
    'Todos juntos montam a queima de fogos: cada cor sobe na ordem, do 1 ao 5. De cada cor há três cartas 1, duas de 2, 3 e 4, e um só 5.',
    'Você vê as cartas dos outros, mas não as suas. Na sua vez, faça uma coisa só: dar uma dica, soltar uma carta ou descartar.',
    'A dica é uma cor ou um número, e aponta todas as cartas da pessoa que combinam. Gasta uma das dicas do grupo.',
    'Soltar uma carta que não encaixa é um erro. No terceiro, acabou. Descartar ou completar uma cor devolve uma dica.',
    'Quando o baralho acaba, cada um joga mais uma vez. Os pontos são a carta mais alta de cada cor, somadas.',
  ],
  cfg: {
    nivel: { rotulo: 'Dificuldade', padrao: 'iniciante', opcoes: [['iniciante', 'Iniciante, 10 dicas'], ['normal', 'Normal, 8 dicas'], ['seis', 'Com a sexta cor']] },
    tempo: { rotulo: 'Tempo por vez', padrao: 120, opcoes: [[0, 'Sem limite'], [60, '60 s'], [120, '120 s']] },
  },
};
