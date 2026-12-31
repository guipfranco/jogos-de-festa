export default {
  nome: 'Impostor', resumo: 'Todo mundo sabe a palavra, menos um.', min: 3, max: 15, cor: '#b3261e', umCelular: '/impostor-um.html',
  como: [
    'Todos recebem a mesma palavra em segredo, menos o impostor.',
    'Na ordem da tela, cada um diz em voz alta uma palavra ligada à secreta. Clara demais, ajuda o impostor; vaga demais, parece ele.',
    'Conversem e votem em quem é o impostor. Se der empate ou errarem, ele ganha 2 pontos.',
    'Se for pego, o impostor ainda tenta adivinhar a palavra. Acertou, ganha 1 ponto; errou, cada um dos outros ganha 1.',
    'Quem não é impostor e votou certo ganha 1 ponto a mais.',
  ],
  cfg: {
    pacotes: { rotulo: 'Pacotes', varios: true, padrao: ['geral'], opcoes: [['geral', 'Geral'], ['reveillon', 'Réveillon e verão'], ['praia', 'Praia'], ['saopaulo', 'São Paulo'], ['minas', 'Minas Gerais'], ['adulto', 'Só adultos (18+)']] },
    rodadas: { rotulo: 'Rodadas', padrao: 3, opcoes: [[3, '3'], [5, '5'], [8, '8']] },
    impostores: { rotulo: 'Impostores', padrao: 1, opcoes: [[1, '1'], [2, '2 (com 6 ou mais pessoas)']] },
    ve: { rotulo: 'O impostor recebe', padrao: 'categoria', opcoes: [['categoria', 'Só a categoria'], ['nada', 'Nada'], ['parecida', 'Palavra parecida, sem saber']] },
  },
};
