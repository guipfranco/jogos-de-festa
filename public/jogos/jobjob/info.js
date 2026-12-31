export default {
  nome: 'Job Job', minutos: 18, tv: true, facil: true, melhor: [4, 8], resumo: 'Responda à entrevista de emprego recortando as palavras dos outros.', min: 3, max: 10, cor: '#a3271f', capa: { cor: '#d8c48e', tinta: '#2a2016', tam: 1.35 },
  como: [
    'Primeiro, o quebra-gelo: cada pessoa responde a perguntas bobas com frases inteiras.',
    'Depois vem a entrevista de emprego. A resposta é montada só com palavras recortadas das frases dos outros, mais algumas de ligação.',
    'As respostas à mesma pergunta se enfrentam sem nome, e a sala vota na melhor. Ninguém vota na própria.',
    'Cada entrevista vale 100 pontos, divididos conforme os votos. Na última rodada, vale 200.',
    'Quem tiver mais pontos fica com a vaga.',
  ],
  cfg: {
    pacotes: { rotulo: 'Pacotes', varios: true, padrao: ['geral'], opcoes: [['geral', 'Geral'], ['reveillon', 'Réveillon e verão'], ['praia', 'Praia'], ['saopaulo', 'São Paulo'], ['minas', 'Minas Gerais'], ['adulto', 'Só adultos (18+)']] },
    rodadas: { rotulo: 'Rodadas', padrao: 2, opcoes: [[1, '1'], [2, '2'], [3, '3']] },
    ritmo: { rotulo: 'Tempo para escrever e montar', padrao: 1, opcoes: [[0.75, 'Curto'], [1, 'Normal'], [1.5, 'Longo']] },
  },
};
