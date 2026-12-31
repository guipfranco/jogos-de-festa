// Cada escala: [embaixo, em cima]. Curtas, para caber em uma ou duas linhas no celular.
export const ESCALAS = [
  // Concretas
  ['Gelado', 'Pelando'], ['Leve', 'Pesado'], ['Cabe no bolso', 'Precisa de caminhão'], ['Mole', 'Duro'], ['Silencioso', 'Barulhento'],
  ['Cheira mal', 'Cheira bem'], ['Devagar', 'Rápido'], ['Barato', 'Caro'], ['Seco', 'Encharcado'], ['Liso', 'Áspero'],
  ['Dura um segundo', 'Dura para sempre'], ['Fácil de limpar', 'Impossível de limpar'], ['Quebra só de olhar', 'Não quebra nunca'], ['Todo mundo tem em casa', 'Ninguém tem em casa'], ['Redondo', 'Pontudo'],
  ['Antigo', 'Moderno'], ['Fácil de achar', 'Sempre some'], ['Bicho mansinho', 'Bicho bravo'], ['Bicho feio', 'Bicho fofo'], ['Pega fogo fácil', 'Não queima de jeito nenhum'],
  // Comida
  ['Comida de rua ruim', 'Comida de rua boa'], ['Pouco sal', 'Salgado demais'], ['Doce sem graça', 'Doce de comer rezando'], ['Comida de dia de semana', 'Comida de festa'], ['Fruta sem graça', 'Rainha das frutas'],
  ['Não combina com arroz', 'Nasceu para o arroz'], ['Lanche leve', 'Só dorme depois'], ['Sabor ruim de pizza', 'Sabor ótimo de pizza'], ['Ruim gelado', 'Melhor gelado'], ['Come com a mão', 'Come com talher'],
  ['Faz sujeira nenhuma', 'Suja até a testa'], ['Fácil de cozinhar', 'Só a vó sabe fazer'], ['Recheio ruim de pastel', 'Recheio ótimo de pastel'], ['Criança odeia', 'Criança ama'], ['Pior no dia seguinte', 'Melhor no dia seguinte'],
  ['Péssimo no café da manhã', 'Perfeito no café da manhã'], ['Bebida de tomar aos poucos', 'Bebida de virar o copo'], ['Não sustenta', 'Vale por três refeições'], ['Sobra no churrasco', 'Acaba primeiro no churrasco'], ['Sorvete sem graça', 'Sorvete campeão'],
  // Opinião
  ['Superestimado', 'Subestimado'], ['Desculpa esfarrapada', 'Desculpa boa'], ['Presente ruim', 'Presente perfeito'], ['Brega', 'Chique'], ['Filme de dormir', 'Filme de grudar na cadeira'],
  ['Música de fossa', 'Música de festa'], ['Trabalho chato', 'Trabalho dos sonhos'], ['Superpoder inútil', 'Superpoder incrível'], ['Frescura', 'Necessidade'], ['Dinheiro jogado fora', 'Dinheiro bem gasto'],
  ['Feriado sem graça', 'Melhor feriado'], ['Lugar ruim para morar', 'Lugar ótimo para morar'], ['Viagem furada', 'Viagem inesquecível'], ['Matéria chata da escola', 'Matéria legal da escola'], ['Moda que não volta', 'Moda que tinha que voltar'],
  ['Nome ruim de cachorro', 'Nome ótimo de cachorro'], ['Vilão fraco', 'Vilão de respeito'], ['Herói sem graça', 'Herói de verdade'], ['Esporte chato de ver', 'Esporte bom de ver'], ['Novela esquecida', 'Novela que parou o país'],
  ['Tarefa de casa tranquila', 'Tarefa de casa odiada'], ['Som irritante', 'Som gostoso'], ['Invenção inútil', 'Invenção que mudou tudo'], ['Talento comum', 'Talento raro'], ['Hábito ruim', 'Hábito bom'],
  ['Brincadeira chata', 'Brincadeira que não envelhece'], ['Coisa de criança', 'Coisa de adulto'], ['Coisa de manhã', 'Coisa de madrugada'], ['Coisa de verão', 'Coisa de inverno'], ['Coisa de praia', 'Coisa de montanha'],
  // Gente e convivência
  ['Mentirinha de nada', 'Mentira cabeluda'], ['Vizinho dos sonhos', 'Vizinho de se mudar'], ['Visita que podia ficar', 'Visita que não vai embora'], ['Assunto ruim no primeiro encontro', 'Assunto bom no primeiro encontro'], ['Mico pequeno', 'Mico para a vida toda'],
  ['Ninguém nota', 'Todo mundo comenta'], ['Falta de educação leve', 'Falta de educação grave'], ['Perdoo na hora', 'Não perdoo nunca'], ['Assunto ruim de elevador', 'Assunto bom de elevador'], ['Elogio que ofende', 'Elogio que ganha o dia'],
  ['Conselho péssimo', 'Conselho de ouro'], ['Fofoca fraca', 'Fofoca de parar tudo'], ['Faço na frente de todos', 'Só faço sozinho'], ['Dá preguiça', 'Dá vontade'], ['Dá sono', 'Tira o sono'],
  ['Relaxa', 'Estressa'], ['Dá para emprestar', 'Não empresto nem morto'], ['Pode chegar atrasado', 'Tem que chegar antes'], ['Vou de chinelo', 'Vou de roupa social'], ['Ruim de fazer sozinho', 'Melhor sozinho'],
  ['Aprende em um minuto', 'Leva a vida para aprender'], ['Medo bobo', 'Medo com razão'], ['Pouca coragem', 'Coragem demais'], ['Surpresa ruim', 'Surpresa boa'], ['Mania normal', 'Mania esquisita'],
  // Bem daqui
  ['Dá para resolver com jeitinho', 'Não tem jeitinho que resolva'], ['Resolve com fita adesiva', 'Chama um profissional'], ['Fila que anda', 'Fila sem fim'], ['Festa caída', 'Festa de fechar a rua'], ['Pouca chance no amigo secreto', 'Todo mundo quer no amigo secreto'],
  ['Prato raro no almoço de domingo', 'Prato certo no almoço de domingo'], ['Grito baixinho', 'Grito de gol'], ['Fantasia ruim de Carnaval', 'Fantasia ótima de Carnaval'], ['Música ruim de karaokê', 'Música perfeita de karaokê'], ['Mensagem que pode esperar', 'Mensagem para responder já'],
  ['Áudio de dez segundos', 'Áudio de dez minutos'], ['Vergonha no grupo da família', 'Sucesso no grupo da família'], ['Vou a pé', 'Só vou de avião'], ['Chuvinha', 'Pé-d’água'], ['Pechincha', 'Assalto'],
  ['Dá azar', 'Dá sorte'], ['Simpatia que não funciona', 'Simpatia que funciona'], ['Cura com chá', 'Só no hospital'], ['Promessa fácil de cumprir', 'Promessa de Ano-Novo'], ['Dá para levar na marmita', 'Nunca ponha na marmita'],
  // Absurdas
  ['Ruim como chapéu', 'Bom como chapéu'], ['Perderia uma luta para um ganso', 'Ganharia de um ganso'], ['Ruim como arma contra zumbis', 'Ótimo contra zumbis'], ['Bicho péssimo como motorista', 'Bicho ótimo como motorista'], ['Inútil numa ilha deserta', 'Essencial numa ilha deserta'],
  ['Ruim para assustar ladrão', 'Ótimo para assustar ladrão'], ['Péssimo travesseiro', 'Ótimo travesseiro'], ['Bicho que guarda segredo', 'Bicho fofoqueiro'], ['Ruim se fosse gigante', 'Ótimo se fosse gigante'], ['Faria um ET ir embora', 'Faria um ET ficar'],
  ['Objeto sem personalidade', 'Objeto cheio de si'], ['Nome ruim de banda', 'Nome ótimo de banda'], ['Péssimo para jogar pela janela', 'Ótimo para jogar pela janela'], ['Fantasma camarada', 'Fantasma de mudar de casa'], ['Ruim para levar à Lua', 'Bom para levar à Lua'],
  ['Bicho ruim de abraçar', 'Bicho bom de abraçar'], ['Não caberia numa geladeira', 'Mora na geladeira'], ['Dragão não comeria', 'Dragão repetiria o prato'], ['Péssima estátua na praça', 'Ótima estátua na praça'], ['Bicho ruim de dança', 'Bicho bom de dança'],
];
