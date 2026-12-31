export default {
  nome: 'Camel Up', minutos: 25, tv: true, facil: false, melhor: [4, 8], resumo: 'Aposte em quem vence uma corrida de camelos que sobem uns nas costas dos outros.', min: 3, max: 8, cor: '#a63a12', capa: { cor: '#0b5c66', tinta: '#fff4dc', tam: 1.15 },
  como: [
    'Cinco camelos correm. Quem para numa casa ocupada sobe nas costas de quem está lá, e é levado junto. Na mesma casa, quem está em cima está na frente.',
    'Ninguém é dono de camelo: todo mundo aposta. Na sua vez, faça uma coisa só.',
    'Rolar um dado: sorteia o camelo e quantas casas ele anda, de 1 a 3. Você ganha 1 moeda. Cada camelo anda uma vez por etapa.',
    'Apostar na etapa ou, em segredo, em quem vence ou fica em último na corrida toda. Ou pôr a sua placa: ela empurra ou devolve uma casa quem parar nela, e rende 1 moeda.',
    'A etapa acaba depois de cinco dados. A corrida acaba quando alguém cruza a chegada. Ganha quem tiver mais moedas.',
  ],
  cfg: {
    edicao: { rotulo: 'Corrida', padrao: 'cinco', opcoes: [['cinco', 'Só os cinco camelos'], ['bodes', 'Com dois bodes na contramão']] },
    tempo: { rotulo: 'Tempo por vez (auto: 60 s, ou 30 s com 6 ou mais pessoas)', padrao: 'auto', opcoes: [['auto', 'Auto'], [30, '30 s'], [60, '60 s'], [0, 'Sem limite']] },
  },
};
