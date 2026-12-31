export default {
  nome: 'Top Ten', minutos: 20, tv: false, facil: false, melhor: [5, 9], resumo: 'Diga algo do tamanho do seu número secreto, de 1 a 10. Alguém põe todos em ordem.', min: 4, max: 9, cor: '#ff7a1a', capa: { cor: '#2a0a4a', tinta: '#ffe9c9' }, grupo: true,
  como: [
    'Em cada rodada, uma pessoa escolhe um tema com escala de 1 a 10. Cada um recebe um número secreto diferente.',
    'Cada pessoa inventa, em voz alta, uma resposta do tamanho do seu número. Não vale dizer o número nem dar pista dele.',
    'Quem escolheu o tema põe as pessoas em ordem, do menor para o maior.',
    'Os números viram um a um. Se um for menor que o anterior, o grupo perde uma vida.',
    'Cheguem ao fim das rodadas com alguma vida e todo mundo ganha.',
  ],
  cfg: {
    pacotes: { rotulo: 'Pacotes', varios: true, padrao: ['geral'], opcoes: [['geral', 'Geral'], ['reveillon', 'Réveillon e verão'], ['praia', 'Praia'], ['saopaulo', 'São Paulo'], ['minas', 'Minas Gerais'], ['adulto', 'Só adultos (18+)']] },
    rodadas: { rotulo: 'Rodadas (auto: 5, ou 3 com 6 ou mais pessoas)', padrao: 'auto', opcoes: [['auto', 'Auto'], [3, '3'], [5, '5'], ['volta', 'Uma volta']] },
    ordena: { rotulo: 'Quem ordena também responde? (até 8 pessoas)', padrao: 'sim', opcoes: [['sim', 'Responde também'], ['nao', 'Só ordena']] },
  },
};
