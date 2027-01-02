// Distância do alvo (a escala vai de 0 a 100) e quanto vale. Usado pelas regras e pelo desenho.
export const FAIXAS = [[4, 4], [10, 3], [16, 2]];
// Até quantas pessoas a opção "Conforme a mesa" joga com um ponteiro só.
export const JUNTOS_ATE = 8;
// "Conforme a mesa": em dupla, uma dica de cada acabaria em três minutos.
export const voltas = (cfg, n) => cfg.voltas === 'mesa' ? n === 2 ? 4 : 1 : cfg.voltas;
export default {
  nome: 'Sintonia', minutos: 25, tv: false, facil: false, melhor: [4, 10], resumo: 'Ouça a dica e gire o ponteiro até o ponto escondido no disco, entre dois extremos.', min: 2, max: 16, cor: '#10245a', capa: { cor: '#10245a', tinta: '#fff0cf', tam: 1.3 }, grupo: cfg => cfg.modo !== 'cada', vagas: cfg => cfg.modo === 'cada' ? { min: 3 } : {},
  como: [
    'Uma pessoa gira o disco, abre a tampa só para ela e vê um ponto entre dois extremos, como "Comida de rua ruim" e "Comida de rua boa".',
    'Ela dá uma dica curta que ficaria bem naquele ponto. Não vale número nem palavra da escala.',
    'Com a tampa fechada, os outros giram o ponteiro até onde acham que é e travam. Aí a tampa abre.',
    'Quanto mais perto, mais pontos: 4, 3, 2 ou nada. No cada um por si, quem deu a dica ganha a média dos outros.',
    'De 2 a 8 pessoas, o ponteiro é um só e os pontos são do grupo. Com 9 ou mais, é cada um por si. Dá para mudar nas opções.',
  ],
  cfg: {
    pacotes: { rotulo: 'Pacotes', varios: true, padrao: ['geral'], opcoes: [['geral', 'Geral'], ['reveillon', 'Réveillon e verão'], ['praia', 'Praia'], ['saopaulo', 'São Paulo'], ['minas', 'Minas Gerais'], ['adulto', 'Só adultos (18+)']] },
    modo: { rotulo: 'Modo', padrao: 'mesa', opcoes: [['mesa', 'Conforme a mesa'], ['cada', 'Cada um por si'], ['juntos', 'Todos juntos']] },
    voltas: { rotulo: 'Quantas vezes cada pessoa dá a dica', padrao: 'mesa', opcoes: [['mesa', 'Conforme a mesa'], [1, 'Uma'], [2, 'Duas'], [4, 'Quatro']] },
    tempo: { rotulo: 'Tempo do palpite', padrao: 60, opcoes: [[30, '30 s'], [60, '60 s'], [90, '90 s']] },
  },
};
