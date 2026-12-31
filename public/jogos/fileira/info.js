export default {
  nome: 'Scout', minutos: 20, tv: false, facil: false, melhor: [3, 5], resumo: 'Baixe bandeirinhas que vençam as da mesa, sem nunca mudar a ordem da mão.', min: 2, max: 5, cor: '#8a2340', capa: { cor: '#4a0f3a', tinta: '#fff3d6', tam: 1.4 },
  como: [
    'Sua mão é uma fileira de bandeirinhas e a ordem nunca muda. Vale o número grande. Só no começo da rodada você pode virar todas de uma vez.',
    'Na sua vez, baixe uma bandeirinha ou várias vizinhas, iguais (5 5 5) ou em sequência (3 4 5), que vençam a mesa. Cada uma que você vence dá 1 ficha.',
    'Mais bandeirinhas vencem menos. Na mesma quantidade, iguais vencem sequência e, depois, vence o número mais alto.',
    'Ou pegue uma das pontas da mesa e encaixe onde quiser. O dono do grupo ganha 1 ficha. Uma vez por rodada você pode pegar e já baixar: é a dobradinha.',
    'A rodada acaba quando alguém fica sem nenhuma ou quando todos os outros pegam em seguida. Ficha vale 1 ponto; bandeirinha na mão tira 1, menos de quem baixou por último. Com 2 pessoas muda um pouco, e a tela explica.',
  ],
  cfg: {
    rodadas: { rotulo: 'Rodadas', padrao: 'normal', opcoes: [['normal', 'Duas (em trio, três)'], ['todas', 'Uma por pessoa'], [1, 'Só uma']] },
    tempo: { rotulo: 'Tempo por vez', padrao: 0, opcoes: [[0, 'Sem limite'], [45, '45 s'], [90, '90 s']] },
  },
};
