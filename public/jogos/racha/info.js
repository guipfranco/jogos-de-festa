export default {
  nome: 'Split the Room', minutos: 20, tv: true, facil: false, melhor: [5, 8], resumo: 'Complete o dilema até metade votar sim e metade votar não.', min: 3, max: 10, cor: '#1f3bd1', capa: { cor: '#1f3bd1', tinta: '#ffffff', tam: 1.25 },
  como: [
    'Você recebe um dilema de sim ou não com uma lacuna. Complete tentando dividir a turma ao meio.',
    'Alguém lê cada dilema em voz alta e os outros votam. Fechou a votação, todo mundo vê quem ficou de cada lado. Aí vale brigar.',
    'O racha mais igual possível dá 100 pontos a quem escreveu. Lado menor com metade disso, 50. Todos do mesmo lado, zero.',
    'No fim, a porta 1 é a mesma para todos e cada um inventa a porta 2. Aqui o racha vale o dobro.',
    'Ganha quem somar mais pontos. Se empatar, a vitória é dividida.',
  ],
  cfg: {
    pacotes: { rotulo: 'Pacotes', varios: true, padrao: ['geral'], opcoes: [['geral', 'Geral'], ['reveillon', 'Réveillon e verão'], ['praia', 'Praia'], ['saopaulo', 'São Paulo'], ['minas', 'Minas Gerais'], ['adulto', 'Só adultos (18+)']] },
    vezes: { rotulo: 'Dilemas por pessoa (auto: menos gente, mais dilemas)', padrao: 'auto', opcoes: [['auto', 'Auto'], [1, '1'], [2, '2'], [3, '3']] },
    papo: { rotulo: 'Tempo para brigar depois de cada voto', padrao: 45, opcoes: [[30, '30 s'], [45, '45 s'], [90, '90 s'], [0, 'Livre']] },
  },
};
