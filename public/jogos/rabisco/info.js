export default {
  nome: 'Telestrations', minutos: 20, tv: true, facil: true, melhor: [4, 10], resumo: 'Desenhe a frase que chegou ou adivinhe o desenho. No fim, vejam no que deu.', min: 3, max: 12, cor: '#1f3da8', capa: { cor: '#fbf4df', tinta: '#1f3da8', tam: .98 },
  como: [
    'Cada pessoa começa um caderno com uma frase.',
    'O caderno troca de mão: quem recebe uma frase desenha, quem recebe um desenho escreve o que está vendo.',
    'Ninguém vê o que veio antes, só a última página. Não vale escrever letras no desenho.',
    'No fim, os cadernos são abertos página por página, e cada um vota no melhor momento.',
  ],
  cfg: {
    etapas: { rotulo: 'Quantas vezes o caderno troca de mão', padrao: 'mesa', opcoes: [['mesa', 'Conforme a mesa'], ['volta', 'Volta completa'], [4, 'Até 4']] },
    desenhar: { rotulo: 'Tempo para desenhar', padrao: 90, opcoes: [[60, '60 s'], [90, '90 s'], [120, '120 s']] },
    escrever: { rotulo: 'Tempo para escrever', padrao: 45, opcoes: [[30, '30 s'], [45, '45 s'], [60, '60 s']] },
  },
};
