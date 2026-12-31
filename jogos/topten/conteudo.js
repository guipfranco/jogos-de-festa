// Cada tema: [situação, o que é nível 1, o que é nível 10]. Tema novo entra no fim do pacote: a sala guarda posições.
const temas = t => t.trim().split('\n').map(l => l.split('|'));
export const PACOTES = {
  geral: temas(`
Você chegou três horas atrasado. Qual é a desculpa?|Todo mundo acredita|Ninguém fala mais com você
O que o vizinho está fazendo às três da manhã?|Nem acorda a gente|Caso de polícia
Você abre a marmita no trabalho. O que tem dentro?|De dar pena|De dar inveja
Sua tia achou uma foto sua e mostrou para a família. O que aparece?|Que gracinha|Mudo de sobrenome
O que você grita quando uma barata voa?|Calma de monge|O prédio inteiro desce
Um nome para o seu novo cachorro|Já tem dez na rua|O veterinário pede para repetir
Você ganhou um superpoder. Qual?|Não serve para nada|Domino o planeta
O que caiu atrás do sofá e ficou lá um ano?|Limpo com um paninho|Vendo a casa com o sofá
Seu chefe curtiu uma postagem sua. Qual era?|Alívio|Atualizo o currículo
O que você faria para furar a fila do banco?|Discreto|Sai no jornal da noite
O encanador olhou o seu cano e disse uma frase. Qual?|Conserto em cinco minutos|Adeus, casa
Um conselho da sua avó sobre a vida|Anoto num caderno|Finjo que não ouvi
Você tem dez segundos de discurso num casamento. O que diz?|Todos choram de emoção|O casamento acaba ali
Que barulho o seu carro está fazendo? Imite.|Quase novo|Desçam todos e corram
O presente que você tirou no amigo-secreto|Troco amanhã cedo|Durmo abraçado com ele
O que você achou no bolso de um casaco velho?|Lixo|Paro de trabalhar
Você vai cozinhar para impressionar. Qual é o prato?|Pedimos uma pizza|Ganha estrela de guia
Sua dança secreta quando ninguém está olhando. Mostre.|Só o pezinho|Quebra um móvel
O que você responde quando perguntam “e os namoradinhos?”|Educação de embaixador|Fim do almoço
Um ET pousou no seu quintal. O que ele diz primeiro?|Só queria uma informação|Fim da humanidade
O motorista do aplicativo começou a contar uma história. Qual?|Durmo no banco|Peço mais uma volta no quarteirão
O que você levou escondido para o cinema?|Cabe no bolso|Precisa de extensão e fogão
Um mandamento novo para grupos de família|Ninguém nota|Metade sai do grupo
O que o seu gato pensa de você?|Me ama|Planeja a minha queda
Você virou prefeito por um dia. Primeira medida?|Aprovada por todos|Os vereadores fogem
O bilhete que o síndico colou no elevador|Um doce de pessoa|Declaração de guerra
Você caiu na rua na frente de todo mundo. O que faz em seguida?|Levanto com classe|Piora muito
Um brinquedo que nunca deveria ter sido vendido|Só um pouco chato|Proibido em trinta países
Seu celular leu em voz alta sua última pesquisa. Qual era?|Previsão do tempo|Peço asilo em outro país
A sobremesa que mudou a sua vida|Mudou para pior|Vi Deus
O que você diz para o dentista com a boca aberta? Imite.|Dá para entender tudo|Ele chama ajuda
O papagaio da casa aprendeu uma frase. Qual?|Pode falar com visita|Vendo o papagaio
Um esporte olímpico inventado agora|Dá sono|O mundo para para ver
O pior lugar para o celular tocar alto|Um risinho|Expulso para sempre
O que tem na bolsa da sua tia?|O básico|Dá para sobreviver a um apagão
Você recebeu um áudio de nove minutos. Sobre o que é?|Nem precisava|Escuto duas vezes, em pé
Um nome de banda para a sua família|Toca em aniversário infantil|Lota estádio
O que você faz quando o garçom esquece o seu pedido?|Espero sorrindo|Assumo a cozinha
Um jeito de pedir silêncio na biblioteca|Quase um carinho|Chamam o bombeiro
Uma mentira que você contou no currículo|Todo mundo conta essa|Fui contratado como piloto
Seu primo abriu um negócio. Qual?|Fecha em uma semana|Peço emprego para ele
O que o bebê do lado fez no avião?|Um anjinho|Pouso de emergência
Como você mata um pernilongo?|Um tapinha|O quarto não existe mais
Uma fantasia feita só com o que tem na cozinha|Ninguém percebe que é fantasia|Primeiro lugar no concurso
O que você sente quando o elevador para entre dois andares? Faça a cara.|Tédio|Despedida da vida
Você achou uma lâmpada mágica com defeito. O que ela concede?|Uma decepção|Melhor que a original
Uma regra da casa quando você era criança|Bem razoável|Quartel
O que estava escrito no biscoito da sorte?|Nenhuma sorte|Largo tudo e obedeço
O cheiro que saiu da geladeira|Um jardim|Isolam o bairro
Seu grito de guerra antes de lavar a louça|Um suspiro|Exército inteiro
O que o robô aspirador fez enquanto você estava fora?|Limpou direitinho|Tomou a casa
Um elogio para a comida ruim da sogra|Ela acredita|Ela entende tudo
Um motivo para sair mais cedo do trabalho|Liberado na hora|Chamam o jurídico
O que você faria com um milhão, mas só até meia-noite?|Uma poupança|Vira lenda na cidade
Como você acorda alguém que está atrasado?|Beijinho na testa|Precisa de terapia depois
Uma placa que você poria na porta de casa|Bem-vindos|Nem o carteiro chega perto
Você entrou na reunião por vídeo sem perceber a câmera ligada. O que fazia?|Tomava água|Virei assunto de treinamento
Seu animal de estimação virou gente. Qual é a profissão dele?|Vive de bico|Presidente da República
O brinde da festa infantil|Vai para o lixo no caminho|Os adultos brigam por ele
O que você diria a si mesmo de dez anos atrás?|Continue assim|Corra
Uma ideia para se livrar de visita que não vai embora|Um bocejo|Alarme de incêndio
O que deu errado na mudança?|Um copo quebrado|A casa era outra
Conte o fim de um filme que não existe|Durmo antes|Saio aplaudindo de pé
A senha do seu cofre|O ladrão acerta de primeira|Nem eu lembro mais
Um remédio caseiro da família|Até funciona|Mais perigoso que a doença
O que você pediu para o entregador além da comida?|Um guardanapo|Ele é padrinho do meu filho
Imite o seu despertador|Passarinhos|Fim do mundo
Um motivo para brigar por causa de um pote de plástico|Deixo para lá|Dez anos sem se falar
A carta que você mandou para o prefeito|Obrigado pela praça|Escolta policial
Uma tatuagem feita por impulso|Ficou linda|Só uso manga comprida
O que o seu travesseiro sabe sobre você?|Que eu ronco|Conta em troca de milhões
O segurança da loja está te seguindo. O que você fez?|Só olhei a vitrine|Tem helicóptero
Qual é o talento que você mostra no programa de auditório?|Cortam no intervalo|O auditório chora
Você vai acampar e esqueceu uma coisa. Qual?|Nem faz falta|Voltamos de resgate
O que a professora escreveu no seu boletim?|Orgulho da escola|A escola fechou
Um jeito de carregar todas as sacolas de uma vez. Mostre.|Duas viagens tranquilas|Perco um braço
O aviso do piloto que ninguém quer ouvir|Dez minutos de atraso|Alguém aí sabe pilotar?
Uma coisa para dizer quando você esqueceu o nome da pessoa|Sai com elegância|Ela nunca perdoa
O que o fantasma da sua casa faz?|Ajuda na faxina|Eu é que mudei
Seu plano para ficar famoso|Três curtidas|Estátua na praça
Uma moda que você vai lançar|Só minha mãe usa|Paris copia
O que você faz quando o time perde?|Boa noite, gente|A televisão era nova
Um jeito de recusar uma rifa|Compro três|Nunca mais me oferecem nada
O que você encontrou no fundo da piscina de bolinhas?|Uma bolinha|Chamem um cientista
Sua risada de vilão. Faça.|Vilão de creche|A criançada chora
Um item para levar na nave rumo a Marte|Peso morto|Salva a missão
A nova função secreta da sua geladeira|Faz gelo|Manda em mim
Um motivo para ligar para a sua mãe agora|Só saudade|Mãe, senta
O que tem no seu armário que ninguém pode ver?|Uma meia furada|Me chamam no documentário
Como você se vinga de quem comeu o seu iogurte na firma?|Um bilhetinho|A firma troca de endereço
Uma frase para vender um ventilador quebrado|Ninguém compra|Vendo dez
O que você faz se ficar preso no supermercado à noite?|Espero sentado no caixa|Reino dos congelados
Uma reação ao abrir a conta de luz. Só com a cara.|Nem pisca|Morte cênica
Um pedido de desculpas para a planta que morreu|Foi mal|Missa de sétimo dia
O que o apresentador do tempo previu para amanhã?|Leve o guarda-chuva|Leve a arca
Seu dublê faz as partes chatas da sua vida. Qual é a primeira?|Dá para aguentar|Vale o salário dele
Uma história para explicar o braço engessado|Tropecei no tapete|Vira filme de ação
O que você cantaria para uma plateia de cachorros?|Saem de fininho|Uivam em coro
Um castigo para quem não devolve livro|Um olhar triste|Inquisição
O jeito de chegar numa festa onde você não conhece ninguém. Mostre.|Atrás da planta|Descendo do teto
O que saiu no lugar do bolo quando abriram a caixa?|Quase igual|A festa foi evacuada
`),
  reveillon: temas(`
Sua promessa de ano-novo|Cumpro até dormindo|Nem com milagre
O que explodiu junto com os fogos?|Um balão|Aparece no mapa
A simpatia que a sua tia mandou fazer à meia-noite|Comer uma uva|Precisa de advogado
A pior coisa para acontecer às 23h59|Acabou o gelo|Volta o ano do começo
O discurso do tio antes da ceia|Curto e bonito|Passamos a virada ouvindo
O que o primo levou para a ceia comunitária?|Um saco de gelo|Banquete de rei
A roupa que você escolheu para a virada|Pijama|Desce do helicóptero
Como você grita “feliz ano novo”? Mostre.|Sussurrando|Acordo o outro lado do mundo
O que você jogou fora com o ano velho?|Um recibo|A casa inteira
O estado do peru quando saiu do forno|Capa de revista|Reconhecido pela arcada
Uma resolução para o seu vizinho cumprir|Um favorzinho|Mudar de planeta
Que calor é esse? Descreva a sua noite de verão.|Dormi de coberta|Derreti com o colchão
O que você faz com sete ondinhas e muita pressa?|Pulo com calma|A onda pede desculpas
A mensagem de ano-novo que você mandou para o grupo errado|Feliz ano novo|Já estou sem emprego
O que sobrou da ceia no dia 2?|Uma azeitona|Como até o Carnaval
A previsão da vidente para o seu ano|Um ano comum|Ela devolve o dinheiro e chora
O abraço da meia-noite. Mostre no ar.|Dois tapinhas|Quebra costela
Quem apareceu na festa sem convite?|Um vizinho simpático|Precisamos de segurança
O que tinha dentro do espumante barato?|Até que bom|Tira tinta de parede
Um jeito de acordar no dia 1º|Corrida na praça|Em outro estado, sem sapato
O que a criança pediu para a virada?|Dormir cedo|Um vulcão de verdade
`),
  praia: temas(`
O que a onda levou de você?|Um grão de areia|A dignidade e a sunga
O que o vendedor da praia está oferecendo?|Milho de sempre|Compro três e volto amanhã
O que você achou enterrado na areia?|Uma tampinha|Interditam a praia
O tamanho do seu castelo de areia|Um montinho|Tem elevador
A cor em que você ficou depois do sol|Igual ao inverno|Dá para me ver do espaço
O que tinha no isopor do vizinho de guarda-sol?|Água morna|Peço para ser adotado
O que o salva-vidas gritou para você?|Bom dia|Todo mundo olhou
Um jeito de entrar na água gelada. Mostre.|Pontinha do dedo|Tubarão sai correndo
Você alugou uma casa de praia pela foto. O que encontrou?|Igual à foto|Não tem casa
O bicho que mordeu o seu pé no mar|Um peixinho|Vira filme de terror
O som que o vizinho de guarda-sol colocou. Cante um pedaço.|Canto junto|Vou para a montanha
O que você esqueceu na viagem de seis horas até a praia?|Um chinelo|Uma pessoa
Um jeito de tirar a areia do corpo|Uma chuveirada|Caminhão-pipa e reza
Sua reação ao preço do pastel no quiosque|Pago sorrindo|Parcelo em doze vezes
A sua manobra na prancha|Fiquei deitado|O oceano aplaudiu
O que a gaivota roubou?|Uma batatinha|O almoço da família toda
O que você gritou no banana boat?|Uhu|Meu testamento
Uma lenda da praia contada por um pescador|Pode ser verdade|O peixe pilotava o barco
O jeito de segurar o guarda-sol no vento. Mostre.|Com dois dedos|Fui parar na África
Como estava o banheiro do quiosque?|Moro lá|Prefiro o mar aberto
Como coube todo mundo no apartamento da temporada?|Um quarto para cada um|Dormi dentro do armário
`),
  saopaulo: temas(`
O que atrasou o metrô hoje?|Um minutinho|Conto para os netos
O que você faz no trânsito da marginal?|Ouço uma música|Crio um filho
Uma coisa que o paulistano põe no cachorro-quente|Só salsicha|A salsicha não cabe mais
O tamanho do apartamento que o corretor chamou de aconchegante|Cabe a família|Durmo em pé
O que você viu na Avenida Paulista num domingo?|Um ciclista|Até o paulistano parou para olhar
O tempo mudou em São Paulo. O que caiu do céu?|Uma garoa|Barco na avenida
Como você pede licença na escada rolante?|Por gentileza|Abro o mar como Moisés
O que você comprou na 25 de Março?|Um elástico de cabelo|Preciso de um caminhão
A fila do restaurante da moda. O que você fez enquanto esperava?|Li o cardápio|Terminei a faculdade
Um jeito de entrar no metrô às seis da tarde. Mostre.|Deslizo com calma|Entro sem encostar no chão
Uma desculpa de paulistano para não encontrar o amigo que mora longe|Está chovendo|Precisa de passaporte
O que tinha na pizza que fez o pizzaiolo chorar?|Um pouco de ketchup|Fecharam o Bixiga
O nome de um café novo e caro em Pinheiros|Eu até entraria|Cobram para ler a placa
O que o motoboy entregou?|Um envelope|Ele merece uma estátua
Um motivo para a reunião não ser um e-mail|Convence todo mundo|Era para ser um bilhete
O que o vizinho do 82 está reformando?|Trocou um quadro|Achou o metrô
O sanduíche de mortadela ideal|Uma fatia tímida|Precisa de andaime
O que você faria pela vaga na rua?|Dou outra volta|Compro o carro da frente
Um programa de sábado à noite no centro|Durmo às nove|Volto na terça
O que o pombo da praça fez com você?|Me ignorou|Preciso de roupa nova e abraço
O que você gritou quando o ônibus passou direto?|Um suspiro|O motorista voltou para se desculpar
`),
  minas: temas(`
O mineiro disse que é logo ali. Onde é?|Virando a esquina|Outro fuso horário
O que tem no pão de queijo da sua avó?|Só ar|Segredo de estado
Um causo contado na beira do fogão|Aconteceu mesmo|Até o santo duvida
O tamanho da ladeira que você subiu|Uma rampinha|Cheguei no céu
O que fez a visita ficar mais três horas?|Um cafezinho|Já tem quarto e chave
A assombração da cidade histórica. Faça o som dela.|Dá até dó|Esvazia Ouro Preto
Uma coisa que o mineiro chama de trem|Um trem de verdade|Nem o mineiro entende
O que você faria por um queijo da Canastra?|Pago o preço|Vendo o irmão
Um jeito de dizer não sem dizer não|Quase um sim|Continuam esperando até hoje
O que o ET de Varginha pediu na padaria?|Pão com manteiga|Fecharam a padaria
A força do café coado agora|Chá de meia|O morto levantou
A fofoca da missa de domingo|O padre espirrou|Rezam um terço por ela
O tombo na rua de pedra. Mostre em câmera lenta.|Uma tropeçadinha|Fui parar em outra cidade
Como a galinha escapou da panela?|Saiu andando|Tinha cúmplices
O doce de leite da fazenda|Deixo metade|Brigo com a colher
O que tem no baú da casa da fazenda?|Pano de prato|Muda a história do Brasil
Um remédio da benzedeira para dor nas costas|Um chazinho|A dor saiu correndo de medo
Quanta comida tinha no almoço só para beliscar?|Um torresmo|Saí de carrinho de mão
A desconfiança do mineiro com um vendedor de curso. Faça a cara.|Compra o curso|Põe o cadeado no portão
A quermesse saiu do controle. O que houve?|Acabou a pipoca|O santo desceu do andor
O que o seu tio pescou na represa?|Uma bota|Precisou de guindaste
`),
  adulto: temas(`
Uma cantada para quem está na fila do pão|Ganho um sorriso|Mudo de padaria
O que você mandou para o ex às três da manhã?|Mensagem apagada a tempo|Troco de número e de cidade
Um apelido carinhoso para usar na cama|Fofo|Acabou o clima
O que deu errado no primeiro encontro?|Pedi o prato errado|Conto na terapia
O que a sua mãe achou na sua gaveta?|Uma carta de amor|Ela também quer um
Um lugar para dar uns beijos escondido|Atrás da porta|Sai no boletim de ocorrência
A sua ressaca de hoje|Um copo de água resolve|Li a extrema-unção
O que você fez na festa da firma?|Fui embora às dez|Mudaram o estatuto
Um motivo para terminar por mensagem|Compreensível|Conto em toda mesa de bar
Um gemido que assusta o vizinho. Faça, se tiver coragem.|Parece um bocejo|Batem na parede
Um drinque batizado com o seu nome|Suco de caixinha|Acordo casado
O que tem no quarto do motel que ninguém explicou?|Um cinzeiro|Precisa de manual e capacete
Um jeito de sair de fininho na manhã seguinte|Deixo um bilhete e café|Pela janela, do quarto andar
Um fetiche inventado agora|Até minha avó aprova|Nem a internet conhece
A desculpa para o chupão no pescoço|Foi um mosquito|Convoco uma coletiva
O que o casal do lado está discutindo no restaurante?|A sobremesa|Puxo a cadeira para ouvir
O nome de um filme adulto feito numa repartição pública|Passa à tarde|Precisa de alvará
Uma dança sensual com um objeto da sala. Mostre.|Tia em casamento|Chamem os bombeiros
O que você confessa depois da quinta dose?|Gosto muito de vocês|Amanhã mudo de nome
Um item para apimentar o casamento, comprado no mercado|Uma velinha|O caixa pediu demissão
O que apareceu na tela quando você espelhou o celular na TV da família?|Fotos do almoço|Acabou o Natal
`),
};
