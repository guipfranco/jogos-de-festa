// Cada escala: [embaixo, em cima]. Curtas, para caber em uma ou duas linhas no celular.
// Escala nova entra no fim do pacote: a sala guarda posições.
const pares = t => t.trim().split('\n').map(l => l.split('|'));
export const PACOTES = {
  geral: [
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
  ['Dá para resolver com jeitinho', 'Não tem jeitinho que resolva'], ['Resolve com fita adesiva', 'Chama um profissional'], ['Fila que anda', 'Fila sem fim'], ['Festa caída', 'Festa de fechar a rua'], ['Pouca chance no amigo-secreto', 'Todo mundo quer no amigo-secreto'],
  ['Prato raro no almoço de domingo', 'Prato certo no almoço de domingo'], ['Grito baixinho', 'Grito de gol'], ['Fantasia ruim de Carnaval', 'Fantasia ótima de Carnaval'], ['Música ruim de karaokê', 'Música perfeita de karaokê'], ['Mensagem que pode esperar', 'Mensagem para responder já'],
  ['Áudio de dez segundos', 'Áudio de dez minutos'], ['Vergonha no grupo da família', 'Sucesso no grupo da família'], ['Vou a pé', 'Só vou de avião'], ['Chuvinha', 'Pé-d’água'], ['Pechincha', 'Assalto'],
  ['Dá azar', 'Dá sorte'], ['Simpatia que não funciona', 'Simpatia que funciona'], ['Cura com chá', 'Só no hospital'], ['Promessa fácil de cumprir', 'Promessa de ano-novo'], ['Dá para levar na marmita', 'Nunca ponha na marmita'],
  // Absurdas
  ['Ruim como chapéu', 'Bom como chapéu'], ['Perderia uma luta para um ganso', 'Ganharia de um ganso'], ['Ruim como arma contra zumbis', 'Ótimo contra zumbis'], ['Bicho péssimo como motorista', 'Bicho ótimo como motorista'], ['Inútil numa ilha deserta', 'Essencial numa ilha deserta'],
  ['Ruim para assustar ladrão', 'Ótimo para assustar ladrão'], ['Péssimo travesseiro', 'Ótimo travesseiro'], ['Bicho que guarda segredo', 'Bicho fofoqueiro'], ['Ruim se fosse gigante', 'Ótimo se fosse gigante'], ['Faria um ET ir embora', 'Faria um ET ficar'],
  ['Objeto sem personalidade', 'Objeto cheio de si'], ['Nome ruim de banda', 'Nome ótimo de banda'], ['Péssimo para jogar pela janela', 'Ótimo para jogar pela janela'], ['Fantasma camarada', 'Fantasma de mudar de casa'], ['Ruim para levar à Lua', 'Bom para levar à Lua'],
  ['Bicho ruim de abraçar', 'Bicho bom de abraçar'], ['Nunca vai à geladeira', 'Mora na geladeira'], ['Dragão não comeria', 'Dragão repetiria o prato'], ['Péssima estátua na praça', 'Ótima estátua na praça'], ['Bicho ruim de dança', 'Bicho bom de dança'],
  ],
  reveillon: pares(`
Promessa que morre em janeiro|Promessa que muda a vida
Simpatia sem sentido|Simpatia que eu faço todo ano
Cor ruim para virar o ano|Cor perfeita para virar o ano
Prato que ninguém toca na ceia|Prato que some da ceia
Pior jeito de passar a virada|Melhor jeito de passar a virada
Presente para trocar no dia 26|Presente para guardar a vida toda
Música que esvazia a pista|Música que levanta a virada
Calor de abrir a janela|Calor de dormir no chão
Desejo pequeno|Desejo que nem gênio realiza
Dá para fazer de ressaca|Impossível de ressaca
Companhia ruim de estrada|Companhia ótima de estrada
Começo no dia 1º|Enrolo até dezembro
Ruim para brindar|Ótimo para brindar
Férias que cansam|Férias que descansam
Assunto proibido na ceia|Assunto que salva a ceia
Dura até a meia-noite|Dura até o sol nascer
Só vale se for de branco|Vale até de pijama
Deixo no ano velho|Levo para o ano novo
Esfria a festa|Esquenta a festa
Barulhinho|Barulho de fogos à meia-noite
Não refresca nada|Salva no calor
Sobremesa esquecida na mesa|Sobremesa que dá briga
Chega duas horas antes da festa|Chega depois da virada
Compra de fim de ano por impulso|Compra planejada o ano todo
Previsão que nunca acontece|Previsão que sempre acontece
Esqueço de pôr na mala|Primeira coisa que vai na mala
Lugar vazio em janeiro|Lugar lotado em janeiro
Gasto que esqueço logo|Gasto que pago até dezembro
`),
  praia: pares(`
Não levo para a praia|Não vou à praia sem
Ruim com areia|Fica bom até com areia
Mar de piscina|Mar de filme de desastre
Comida arriscada na praia|Comida perfeita na praia
Vizinho de guarda-sol dos sonhos|Vizinho de guarda-sol do terror
Boia em qualquer onda|Afunda feito pedra
Picada de nada|Picada de sair correndo
Dá para esquecer na areia|Volto nadando para buscar
Água de gelar a alma|Água de banho-maria
Bicho do mar que dá medo|Bicho do mar que dá vontade de levar
Programa de dia nublado|Programa de sol forte
Praia para ficar sozinho|Praia para ver gente
Não combina com chinelo|Nasceu de chinelo
Some na primeira onda|Dura o verão inteiro
Preço de mercadinho|Preço de quiosque na alta temporada
Som ruim para ouvir na praia|Som perfeito para ouvir na praia
Vai bem na sombra|Só presta no sol
Seguro para criança|Só com salva-vidas do lado
Ruim de vender na areia|Vende tudo antes do meio-dia
Péssimo capitão de navio|Ótimo capitão de navio
Tesouro de pirata pobre|Tesouro de pirata rico
Esporte de praia preguiçoso|Esporte de praia que acaba comigo
Nada como um prego|Nada como um golfinho
Não vale uma foto|Mil fotos do mesmo ângulo
Companhia ruim para casa de praia|Companhia ótima para casa de praia
Some no primeiro banho|Gruda até o Natal
Jogo fora se achar na areia|Guardo se achar na areia
`),
  saopaulo: pares(`
Perto para paulistano|Longe até para paulistano
Vale enfrentar trânsito|Não vale nem atravessar a rua
Reunião que podia ser um e-mail|Reunião que valeu a pena
Pressa de turista|Pressa de paulistano
Heresia na pizza|Obrigatório na pizza
Aluguel que cabe no bolso|Aluguel de vender um rim
Dá para fazer no metrô|Não faça isso no metrô
Programa de graça|Programa de um salário inteiro
Barulho que nem noto|Barulho que me faz mudar de prédio
Ruim num apartamento pequeno|Ótimo num apartamento pequeno
Não vale nem fila de dois|Vale três horas de fila
Coisa de cidade pequena|Coisa de cidade grande
Programa de dia de sol|Programa de dia de garoa
Trabalho de sexta à tarde|Trabalho de segunda cedo
Some na multidão|Para a Avenida Paulista
Sanduíche magrinho|Sanduíche de mortadela do Mercadão
Museu de dormir em pé|Museu de voltar no dia seguinte
Vou de carro|Vou de metrô
Vista para a parede|Vista de cartão-postal
Pechincha da 25 de Março|Vitrine de loja de luxo
Conversa curta de elevador|Conversa de atrasar o serviço
Ruim às seis da tarde|Bom às seis da tarde
Péssimo de pedir por entrega|Ótimo de pedir por entrega
Emprego moleza|Emprego que ninguém aguenta
Bom só para visitar|Bom para morar a vida toda
Atraso de cinco minutos|Atraso de culpar a marginal
Roupa ruim para a firma|Roupa certa para a firma
`),
  minas: pares(`
Fica ruim com queijo|Fica ótimo com queijo
Dá para ir a pé|Melhor levar lanche para o caminho
Café fraco|Café de levantar defunto
Causo em que eu acredito|Causo de pescador
Visita de médico|Visita que fica até a janta
Comida de panela pequena|Comida para trinta pessoas
Ladeirinha|Ladeira de Ouro Preto
Doce que enjoa|Doce de raspar o tacho
Silêncio de roça|Barulho de feira
Desconfiado de tudo|Acredita até em ET
Resolve com um cafezinho|Nem com dez cafezinhos
Coisa de fazenda|Coisa de apartamento
Pouca prosa|Prosa que não acaba
Não ponho no fogão a lenha|Melhor no fogão a lenha
Frio de blusinha|Frio de três cobertores
Trem pequeno|Trem grande demais
Segredo que o mineiro conta|Segredo que o mineiro não conta
Ruim para tomar com café|Perfeito para tomar com café
Uma colher já basta|Repito três vezes
Estrada boa|Estrada de quebrar o carro
Resolvo sozinho|Só com promessa para o santo
Bicho que eu criaria em casa|Bicho que só quero ver de longe
Quieto como cidadezinha às dez|Agitado como quermesse
Vale uma pepita|Vale a mina inteira
Receita que passo adiante|Receita que levo para o túmulo
Deixo para amanhã|Acordo com o galo para fazer
Nem precisa oferecer à visita|Não oferecer à visita é ofensa
`),
  adulto: pares(`
Péssimo num encontro|Ótimo num encontro
Cantada de sair correndo|Cantada que funciona
Bebida de começo de noite|Bebida de fim de noite
Corta o clima|Cria o clima
Perdoo no namoro|Termino na hora
Mensagem sóbria|Mensagem de três da manhã
Ressaca leve|Ressaca de jurar que nunca mais
Nada sensual|Sensual até demais
Conto no bar|Não conto nem bêbado
Ciúme fofo|Ciúme de fazer as malas
Apelido que derrete|Apelido que acaba o namoro
Presente de ficante|Presente de casamento
Ruim de fazer a dois|Melhor a dois
Música de elevador|Música de motel
Lugar ruim para um beijo|Lugar ótimo para um beijo
Ex que virou amigo|Ex de mudar de cidade
Roupa de ficar em casa|Roupa de quem quer ser notado
Dá para fazer de luz acesa|Só de luz apagada
Conversa de primeiro encontro|Conversa de dez anos de casado
Segredo que conto no namoro|Segredo que apago do celular
Dou conta sóbrio|Só depois da terceira dose
Defeito que tem seu charme|Defeito que espanta qualquer um
Vexame de rir depois|Vexame de trocar de bar
Desculpa ruim para não dormir junto|Desculpa boa para não dormir junto
Profissão sem charme nenhum|Profissão que ganha na paquera
Fantasia boba|Fantasia ousada
A sogra aprova|A sogra desmaia
`),
};
