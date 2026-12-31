// A versão de um celular só (/impostor-um.html) lê estas opções, mas não sabe jogar com o quadro de 16 nem com o número automático.
const um = /impostor-um/.test(globalThis.location?.pathname ?? ''), so = (l, fora) => um ? l.filter(o => o[0] !== fora) : l;
export default {
  nome: 'Impostor', minutos: 15, tv: false, facil: true, melhor: [5, 10], resumo: 'Dê dicas da palavra secreta e descubra quem só finge que sabe.', min: 3, max: 15, cor: '#120505', capa: { cor: '#e63b2e', tinta: '#120505', tam: 1.15 }, umCelular: '/impostor-um.html',
  como: [
    'Todos recebem a mesma palavra em segredo, menos o impostor.',
    'Na ordem da tela, cada um diz em voz alta uma palavra ligada à secreta. Clara demais, ajuda o impostor; vaga demais, parece ele.',
    'Conversem e votem em quem é o impostor. Se der empate ou errarem, ele ganha 2 pontos.',
    'Se for pego, o impostor ainda tenta adivinhar a palavra. Acertou, ganha 1 ponto; errou, cada um dos outros ganha 1.',
    'Quem não é impostor e votou certo ganha 1 ponto a mais.',
  ],
  cfg: {
    pacotes: { rotulo: 'Pacotes', varios: true, padrao: ['geral'], opcoes: [['geral', 'Geral'], ['reveillon', 'Réveillon e verão'], ['praia', 'Praia'], ['saopaulo', 'São Paulo'], ['minas', 'Minas Gerais'], ['adulto', 'Só adultos (18+)']] },
    rodadas: { rotulo: 'Rodadas', padrao: 5, opcoes: [[3, '3'], [5, '5'], [8, '8']] },
    impostores: { rotulo: 'Impostores', padrao: 'auto', opcoes: so([['auto', '1, ou 2 com 10 ou mais'], [1, '1'], [2, '2 (com 6 ou mais pessoas)']], 'auto') },
    ve: { rotulo: 'O impostor recebe', padrao: 'categoria', opcoes: so([['categoria', 'Só a categoria'], ['quadro', '16 palavras à vista de todos'], ['nada', 'Nada'], ['parecida', 'Palavra parecida, sem saber']], 'quadro') },
  },
  vagas: cfg => cfg.impostores === 2 ? { min: 6 } : {},
};
