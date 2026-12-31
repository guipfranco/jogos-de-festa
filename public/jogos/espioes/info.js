export default { nome: 'Codinomes', minutos: 20, tv: true, facil: false, melhor: [4, 10], resumo: 'Dê uma dica só e faça seu time achar as palavras certas.', min: 4, max: 16, cor: '#0e4a54', capa: { cor: '#0e4a54', tinta: '#fff3da', tam: 1.2 }, grupo: true,
  como: ['Dois times disputam a mesma grade de palavras. Em cada time, só uma pessoa sabe de quem é cada palavra.',
    'Na vez do time, ela diz uma palavra e um número: quantas palavras da grade combinam com a dica.',
    'O resto do time toca e confirma. Acertou, continua, até o número da dica mais um (com zero, sem limite). Abriu neutra ou do outro time, passa a vez.',
    'Quem abre a armadilha perde na hora.',
    'Ganha o time que achar todas as suas palavras primeiro.'],
  cfg: { pacotes: { rotulo: 'Pacotes', varios: true, padrao: ['geral'], opcoes: [['geral', 'Geral'], ['reveillon', 'Réveillon e verão'], ['praia', 'Praia'], ['saopaulo', 'São Paulo'], ['minas', 'Minas Gerais'], ['adulto', 'Só adultos (18+)']] },
    palavras: { rotulo: 'Palavras', padrao: 25, opcoes: [[25, '25'], [16, '16, partida curta']] },
    tempo: { rotulo: 'Tempo por etapa', padrao: 120, opcoes: [[0, 'Sem limite'], [60, '60 s'], [120, '120 s']] } } };
