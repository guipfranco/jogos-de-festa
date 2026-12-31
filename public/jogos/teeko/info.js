export default {
  nome: 'Tee K.O.', minutos: 25, tv: true, facil: true, melhor: [4, 8], resumo: 'Monte camisetas com os desenhos e as frases dos outros. A sala elege a campeã.', min: 3, max: 8, cor: '#ff7a2f', capa: { cor: '#ff7a2f', tinta: '#1a1024', tam: 1.4 },
  como: [
    'Cada pessoa faz desenhos e depois escreve frases, sem saber o que vai se juntar com o quê.',
    'Você recebe desenhos e frases dos outros, combina um com uma e escolhe a cor da camiseta.',
    'Elas lutam uma contra uma e a sala vota. A vencedora fica no ringue; no empate, passa a desafiante. Ninguém vota na luta da própria.',
    'Cada vitória dá 2 pontos a quem montou, 1 a quem desenhou e 1 a quem escreveu. Título vale bem mais.',
  ],
  cfg: {
    pacotes: { rotulo: 'Sugestões para quem travar', varios: true, padrao: ['geral'], opcoes: [['geral', 'Geral'], ['reveillon', 'Réveillon e verão'], ['praia', 'Praia'], ['saopaulo', 'São Paulo'], ['minas', 'Minas Gerais'], ['adulto', 'Só adultos (18+)']] },
    rodadas: { rotulo: 'Torneios', padrao: 2, opcoes: [[1, '1 (uns 12 min)'], [2, '2 e a final']] },
    desenhar: { rotulo: 'Tempo por desenho', padrao: 90, opcoes: [[60, '60 s'], [90, '90 s'], [120, '2 min']] },
  },
};
