export default { nome: 'Deception', minutos: 25, tv: false, facil: false, melhor: [5, 10], resumo: 'Leia as pistas do perito calado e descubra quem da mesa é culpado.', min: 4, max: 12, cor: '#8a1745', capa: { cor: '#2b0a1b', tinta: '#ffe9f0', tam: 1.05 }, grupo: true,
  como: ['Uma pessoa é o perito. Ele conhece a solução, mas não pode falar: só marca pistas.',
    'Cada um dos outros tem armas e vestígios à vista de todos. Em segredo, a pessoa culpada escolhe uma arma e um vestígio dos seus.',
    'Conversem sobre as pistas. São 3 rodadas, e em cada nova rodada o perito troca um painel.',
    'Cada um tem uma única tentativa: a pessoa, a arma e o vestígio, os três certos. Se ninguém acertar até o fim da terceira rodada, o crime vence.',
    'Com 6 ou mais, há um cúmplice, que sabe quem foi, e uma testemunha, que sabe os dois nomes, mas não qual é qual. Se a mesa acertar, a pessoa culpada ainda vence se apontar a testemunha.'],
  cfg: { cartas: { rotulo: 'Armas e vestígios por pessoa', padrao: 4, opcoes: [[3, '3 de cada'], [4, '4 de cada'], [5, '5 de cada']] },
    tempo: { rotulo: 'Conversa por rodada', padrao: 'pessoa', opcoes: [['pessoa', '30 s por pessoa'], [120, '2 min'], [180, '3 min'], [300, '5 min'], [0, 'Sem limite']] },
    extras: { rotulo: 'Cúmplice e testemunha, com 6 ou mais', padrao: true, opcoes: [[true, 'Com'], [false, 'Sem']] } } };
