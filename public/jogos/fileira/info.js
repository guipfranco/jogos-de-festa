export default {
  nome: 'Fileira', resumo: 'Baixe um grupo mais forte ou pegue uma da mesa. Sem mudar a ordem da mão.', min: 2, max: 5, cor: '#8a5a00',
  como: [
    'Sua mão é uma fileira de bandeirinhas e a ordem nunca muda. Vale o número grande. Só no começo da rodada você pode virar todas de uma vez.',
    'Na sua vez, baixe uma bandeirinha ou várias vizinhas, iguais (5 5 5) ou em sequência (3 4 5), que vençam a mesa. Mais bandeirinhas vencem menos. Na mesma quantidade, iguais vencem sequência e, depois, vence o número mais alto. Cada uma que você vence dá 1 ficha.',
    'Ou pegue uma das pontas da mesa e encaixe onde quiser, do lado que quiser. O dono do grupo ganha 1 ficha. Uma vez por rodada você pode pegar e já baixar: é a dobradinha.',
    'A rodada acaba quando alguém fica sem nenhuma ou quando todos os outros pegam em seguida. Cada ficha vale 1 ponto e cada bandeirinha na mão tira 1, menos de quem baixou por último.',
    'Em 2 pessoas não há dobradinha nem ficha para o dono: cada uma pode pegar 3 vezes por rodada e segue jogando até baixar. Cada vez que sobrar vale 1 ponto.',
  ],
  cfg: {
    rodadas: { rotulo: 'Rodadas', padrao: 'todas', opcoes: [['todas', 'Uma por pessoa'], [2, 'Duas'], [1, 'Só uma']] },
    tempo: { rotulo: 'Tempo por vez', padrao: 0, opcoes: [[0, 'Sem limite'], [45, '45 s'], [90, '90 s']] },
  },
};
