export default {
  nome: 'Fun Facts', minutos: 20, tv: false, facil: true, melhor: [5, 8], resumo: 'Responda com um número sobre você e adivinhe o seu lugar na fila da turma.', min: 4, max: 8, cor: '#17256b', capa: { cor: '#12205c', tinta: '#ffffff', tam: 1.15 }, grupo: true,
  como: [
    'Sai uma pergunta que se responde com um número sobre você. Cada um responde em segredo.',
    'Um por vez, cada pessoa põe a sua seta fechada na fila: maior em cima, menor embaixo. Não vale dar pista da resposta.',
    'No fim, quem começou pode mudar a própria seta de lugar.',
    'As setas abrem do menor para o maior. As que estragam a ordem saem, e cada uma que fica vale 1 ponto para o grupo. Empate vale.',
  ],
  cfg: {
    pacotes: { rotulo: 'Pacotes', varios: true, padrao: ['geral'], opcoes: [['geral', 'Geral'], ['reveillon', 'Réveillon e verão'], ['praia', 'Praia'], ['saopaulo', 'São Paulo'], ['minas', 'Minas Gerais'], ['adulto', 'Só adultos (18+)']] },
    rodadas: { rotulo: 'Perguntas', padrao: 5, opcoes: [[5, '5'], [8, '8'], [12, '12']] },
    tempo: { rotulo: 'Tempo para responder e para colocar a seta', padrao: 60, opcoes: [[30, '30 s'], [60, '60 s'], [0, 'Sem limite']] },
  },
};
