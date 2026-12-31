import { MISSOES } from './missoes.js';
export default {
  nome: 'Bomb Busters', minutos: 25, tv: false, facil: false, melhor: [3, 5], resumo: 'Religuem a luz do prédio juntos, sem mostrar os fios.', min: 2, max: 5, cor: '#0b5c8a', grupo: true,
  como: [
    'Toda fileira vai do menor para o maior, da esquerda para a direita, inclusive as dos outros. Você só vê os números dos seus fios. Há quatro de cada número.',
    'Na sua vez, aponte um fio de alguém e diga o número. Você precisa ter um igual. Acertou, os dois ficam ligados.',
    'Errou: o número daquele fio aparece para todos e o apagão fica mais perto.',
    'Se todos os que restam de um número são seus, ligue sozinho.',
    'Não vale contar o que você tem nem dar palpite na vez dos outros. Liguem tudo e a luz volta.',
  ],
  cfg: {
    missao: { rotulo: 'Missão', padrao: 1, opcoes: Object.entries(MISSOES).map(([k, m]) => [+k, `${k}. ${m.nome}`]) },
    tempo: { rotulo: 'Tempo por vez', padrao: 0, opcoes: [[0, 'Sem limite'], [60, '60 s'], [120, '120 s']] },
  },
};
