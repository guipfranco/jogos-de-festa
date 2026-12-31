export default {
  nome: 'Push the Button', minutos: 18, tv: true, facil: false, melhor: [5, 9], resumo: 'Faça os testes, ache os alienígenas e aperte o botão antes que o ar acabe.', min: 4, max: 10, cor: '#c3161c', capa: { cor: '#0a3d42', tinta: '#ffffff', tam: 1.1 }, grupo: true,
  como: [
    'Há alienígenas disfarçados na nave: 1 com até 6 pessoas, 2 com 7 a 9 e 3 com 10. Só eles sabem quem são. Não vale mostrar a tela.',
    'Em cada rodada, uma pessoa escolhe o teste e quem vai fazer. Os alienígenas recebem uma tarefa parecida, mas errada, e disfarçam.',
    'As respostas aparecem com a tarefa verdadeira, e a turma discute. Cuidado: em segredo, os alienígenas podem trocar a tarefa de alguém.',
    'Cada pessoa pode apertar o botão uma vez e acusar os alienígenas, todos de uma vez. Só vale se todos os que não foram acusados concordarem.',
    'Acertou todos, a tripulação ganha. Errou alguém, ou o ar acabou, ganham os alienígenas. O ar só gasta enquanto vocês escolhem e discutem.',
  ],
  cfg: {
    relogio: { rotulo: 'Ar da nave (só gasta na escolha e na conversa)', padrao: 9, opcoes: [[6, '6 min'], [9, '9 min'], [12, '12 min']] },
  },
};
