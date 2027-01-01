// As três fases, com o que vale em cada uma. Usadas pelas telas.
export const FASES = [
  ['Fala livre', 'Descreva com quantas palavras quiser. Não vale dizer o que está no papel, parte dele, traduzir nem soletrar. Sem gestos.'],
  ['Uma palavra', 'Diga uma única palavra e mais nada. Não vale repetir com outra entonação, completar nem fazer gesto.'],
  ['Mímica', 'Só com o corpo. Não vale falar, fazer som nem apontar para objetos.'],
];
export const TIMES = ['Time Azul', 'Time Verde'];
// Em times são pelo menos 4 pessoas. Com 3, "Conforme a mesa" vira cada um por si, que vai até 5.
export const MIN_TIMES = 4, MAX_SOLO = 5;
export default {
  nome: 'Papelitos', minutos: 30, tv: true, facil: true, melhor: [4, 12], resumo: 'Tire papéis do pote e faça seu time adivinhar: falando, com uma palavra, por mímica.', min: 3, max: 20,
  cor: '#1b3fb5', capa: { cor: '#f6f7f3', tinta: '#1b3fb5', tam: 1.35 },
  vagas: cfg => cfg.estilo === 'times' ? { min: MIN_TIMES } : cfg.estilo === 'solo' ? { max: MAX_SOLO } : {}, grupo: cfg => cfg.estilo !== 'solo',
  como: [
    'Cada pessoa escreve alguns papéis em segredo, e tudo vai para o mesmo pote. Dá para usar papéis prontos.',
    'Os times se alternam. Na sua vez, faça o seu time adivinhar o máximo de papéis antes de o tempo acabar.',
    'Acertou, vale 1 ponto e o papel sai. Fez algo proibido, é falta, e o papel volta. Pular, só na primeira fase.',
    'Pote vazio, os mesmos papéis voltam: fala livre, uma palavra, mímica. Ganha quem somar mais nas três fases.',
    'Com 3 pessoas, é cada um por si: pontua quem acerta e quem orienta.',
  ],
  cfg: {
    estilo: { rotulo: 'Estilo de jogo', padrao: 'mesa', opcoes: [['mesa', 'Conforme a mesa'], ['times', 'Em times'], ['solo', 'Cada um por si']] },
    origem: { rotulo: 'De onde vêm os papéis', padrao: 'escreve', opcoes: [['escreve', 'Cada um escreve'], ['prontos', 'Já vêm prontos']] },
    n: { rotulo: 'Papéis por pessoa', padrao: 6, opcoes: [2, 3, 4, 5, 6, 8].map(x => [x, String(x)]) },
    t: { rotulo: 'Segundos por turno', padrao: 60, opcoes: [30, 45, 60, 90].map(x => [x, String(x)]) },
  },
};
