export default {
  nome: 'Dito!', minutos: 15, tv: false, facil: true, melhor: [4, 8], resumo: 'Escreva a mesma resposta que outra pessoa, sem combinar nada antes.', min: 3, max: 8, cor: '#b30f5f', capa: { cor: '#ff8a3c', tinta: '#4a0529', tam: 1.75 },
  como: [
    'Sai uma categoria. Todo mundo escreve, em segredo, três respostas que os outros também escreveriam.',
    'Cada resposta vai numa casa da sua grade. Você escolhe qual.',
    'Mais gente escreveu a mesma coisa: 1 ponto. Exatamente uma pessoa: 3 pontos (2 pontos se vocês são três).',
    'Linha ou coluna só com acertos: mais 3 pontos.',
    'Cada rodada tem três categorias e enche a grade.',
  ],
  cfg: {
    rodadas: { rotulo: 'Rodadas', padrao: 2, opcoes: [[1, '1'], [2, '2'], [3, '3']] },
    tempo: { rotulo: 'Tempo para escrever', padrao: 60, opcoes: [[45, '45 s'], [60, '60 s'], [90, '90 s']] },
  },
};
