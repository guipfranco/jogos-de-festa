export default {
  nome: 'Fakin\' It', minutos: 15, tv: false, facil: true, melhor: [4, 7], resumo: 'Todo mundo cumpre a mesma ordem com o corpo, menos uma pessoa, que não sabe qual é.', min: 3, max: 10, cor: '#9f1239',
  como: [
    'Todos recebem no celular a mesma ordem secreta: levantar a mão, mostrar um número, apontar, fazer uma cara. Uma pessoa não recebe e finge.',
    'Na contagem, todos fazem o gesto juntos e seguram. Tudo dá para fazer sentado. Quem não ergue os braços joga bem com os tipos cabeça e cara.',
    'A ordem aparece, vocês cobram explicações e votam. Para pegar, quase todos os outros têm de votar na mesma pessoa; a tela diz quantos.',
    'Não pegaram? Vem outra ordem, com a mesma pessoa fingindo. São até 3 ordens, ou 2 em mesa de 3. Se acusarem inocentes até sobrarem só dois suspeitos, quem finge escapa na hora.',
    'Cada voto em quem finge vale 1 ponto, e o voto que pega vale 2. Quem finge ganha 1 por ordem que passar e mais 3 se escapar.',
  ],
  cfg: {
    pacotes: { rotulo: 'Pacotes', varios: true, padrao: ['geral'], opcoes: [['geral', 'Geral'], ['reveillon', 'Réveillon e verão'], ['praia', 'Praia'], ['saopaulo', 'São Paulo'], ['minas', 'Minas Gerais'], ['adulto', 'Só adultos (18+)']] },
    gestos: { rotulo: 'Gestos', varios: true, padrao: ['mao', 'cabeca', 'dedos', 'apontar', 'careta'], opcoes: [['mao', 'Mão'], ['cabeca', 'Cabeça'], ['dedos', 'Dedos'], ['apontar', 'Apontar'], ['careta', 'Cara']] },
    rodadas: { rotulo: 'Disfarces', padrao: 4, opcoes: [[3, '3'], [4, '4'], [6, '6']] },
    tempo: { rotulo: 'Tempo para discutir e votar', padrao: 90, opcoes: [[60, '1 min'], [90, '1 min 30'], [150, '2 min 30']] },
    som: { rotulo: 'Som na contagem', padrao: 'sim', opcoes: [['sim', 'Com som'], ['nao', 'Só vibração']] },
  },
};
