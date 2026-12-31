export default {
  nome: 'Spaceteam', minutos: 10, tv: true, facil: true, melhor: [3, 6], resumo: 'Grite ordens e aperte botões antes que a mudança caia no espaço.', min: 2, max: 8, cor: '#99330d', grupo: true,
  capa: { cor: '#0e4a48', tinta: '#fff0cf', tam: 1.15 },
  como: [
    'Vocês levam uma mudança pelo espaço, num caminhão caindo aos pedaços. Cada celular é um pedaço do painel.',
    'No alto aparece uma ordem com tempo curto. Quase sempre o controle está no celular de outra pessoa: grite!',
    'Ouviu o nome de um controle seu? Mexa nele. Ordem cumprida faz a nave andar; ordem vencida ou mexer à toa estraga.',
    'A cada trecho o painel muda, o tempo encurta e a nave ganha um conserto.',
    'Todos ganham juntos se passarem do último trecho antes de a nave quebrar.',
  ],
  cfg: {
    dificuldade: { rotulo: 'Dificuldade', padrao: 'normal', opcoes: [['calma', 'Tranquila'], ['normal', 'Normal'], ['doida', 'Desespero']] },
    trechos: { rotulo: 'Trechos da viagem', padrao: 8, opcoes: [[5, '5'], [8, '8'], [12, '12']] },
  },
};
