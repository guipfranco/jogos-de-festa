// Uma por linha: pergunta | unidade | máximo ou mínimo-máximo | casas decimais (se houver).
// Unidade: "vez/vezes" (um/vários), "R$" ou "" (número puro). Pergunta nova entra no fim do pacote: a sala guarda posições.
const lista = t => t.trim().split('\n').map(l => {
  const [t, u, lim, dec] = l.split('|').map(x => x.trim()), [um, varios = um] = u.split('/'), [a, b] = lim.split('-').map(Number);
  return { t, um, varios, min: b === undefined ? 0 : a, max: b ?? a, dec: Number(dec ?? 0) };
});
export const PACOTES = {
  geral: lista(`
Quantos estados do Brasil você já pisou, contando o seu? | estado/estados | 1-27
Em quantas casas diferentes você já morou? | casa/casas | 1-60
Quantos primos de primeiro grau você tem? | primo/primos | 0-150
Quantas tias e tios de sangue você tem, contando quem já se foi? | pessoa/pessoas | 0-40
Quantos bichos de estimação você já teve na vida? | bicho/bichos | 0-300
Em quantas escolas você estudou até o fim do ensino médio? | escola/escolas | 0-20
Quantos professores seus você ainda sabe pelo nome? | professor/professores | 0-100
Com quantos anos você aprendeu a andar de bicicleta? | ano/anos | 2-80
Com quantos anos você ganhou o primeiro celular? | ano/anos | 1-80
Com quantos anos você foi ao primeiro show? | ano/anos | 0-80
Com quantos anos você viu o mar pela primeira vez? | ano/anos | 0-80
Com quantos anos você parou de acreditar no Papai Noel? | ano/anos | 0-40
Com quantos anos você andou de avião pela primeira vez? | ano/anos | 0-90
Com quantos anos você viajou sem a família pela primeira vez? | ano/anos | 0-80
Com quantos anos você fritou o primeiro ovo? | ano/anos | 3-80
Com quantos anos você foi à padaria sem adulto pela primeira vez? | ano/anos | 3-40
Quantas vezes você já quebrou a tela de um celular? | vez/vezes | 0-50
Quantos celulares você já teve? | celular/celulares | 0-60
Quantos aplicativos abertos tem no seu celular agora, no chute? | aplicativo/aplicativos | 0-300
Quantos grupos de mensagem você acompanha de verdade? | grupo/grupos | 0-100
Quantas conversas não lidas tem no seu celular agora, no chute? | conversa/conversas | 0-5000
Quantos alarmes você põe para acordar num dia de semana? | alarme/alarmes | 0-30
Quantos minutos você fica na cama depois que o despertador toca? | minuto/minutos | 0-240
Quantos minutos dura o seu banho num dia comum? | minuto/minutos | 1-120
Quantos minutos você leva para se arrumar para uma festa? | minuto/minutos | 1-300
Quantos minutos você costuma se atrasar para um encontro com amigos? | minuto/minutos | 0-240
Quantos minutos você aguenta numa fila de restaurante antes de desistir? | minuto/minutos | 0-240
Quantas horas dormiu na noite passada? | hora/horas | 0-20 | 1
Qual foi o maior número de horas que você já dormiu de uma vez? | hora/horas | 4-48
Qual foi o maior número de horas que você já ficou sem dormir? | hora/horas | 10-120
Qual foi a viagem de ônibus mais longa que você já fez, em horas? | hora/horas | 0-120
Quantas horas por dia você passa olhando para o celular? | hora/horas | 0-20 | 1
Quantas camisetas você tem no armário? | camiseta/camisetas | 0-300
Quantos pares de meia você tem? | par/pares | 0-200
Quantos bonés e chapéus você tem? | peça/peças | 0-200
Quantas canecas tem na sua casa? | caneca/canecas | 0-200
Quantos travesseiros tem na sua cama? | travesseiro/travesseiros | 0-15
Quantas plantas vivas tem na sua casa? | planta/plantas | 0-500
Quantos livros você leu inteiros neste último ano? | livro/livros | 0-300
Quantos livros tem na sua casa, no chute? | livro/livros | 0-5000
Quantos filmes você viu no cinema neste último ano? | filme/filmes | 0-150
Quantas vezes você já viu o seu filme preferido? | vez/vezes | 1-200
Quantas séries você começou e largou no meio? | série/séries | 0-200
Quantos shows você já viu ao vivo na vida? | show/shows | 0-1000
Quantas músicas você sabe cantar do começo ao fim? | música/músicas | 0-2000
Quantas músicas você sabe tocar em algum instrumento? | música/músicas | 0-1000
Quantas pessoas tinha na maior festa de aniversário que você já deu? | pessoa/pessoas | 0-1000
A quantos casamentos você já foi? | casamento/casamentos | 0-200
Quantas vezes você foi padrinho ou madrinha de alguém? | vez/vezes | 0-50
Quantos telefones você sabe de cor, contando o seu? | telefone/telefones | 0-50
Quantos aniversários de amigos você sabe de cor? | aniversário/aniversários | 0-100
Quantas pessoas da sua rua você sabe pelo nome? | pessoa/pessoas | 0-200
Há quantos anos você conhece o seu amigo mais antigo? | ano/anos | 0-90
Quantas pessoas você consegue hospedar em casa hoje à noite? | pessoa/pessoas | 0-50
Quantas pessoas você chamaria para um churrasco em casa? | pessoa/pessoas | 0-300
Quantas mudanças de amigos você já ajudou a carregar? | mudança/mudanças | 0-60
Quantos ovos você come por semana? | ovo/ovos | 0-100
Quantos pães de queijo você come de uma vez, com fome? | pão de queijo/pães de queijo | 0-60
Quantos pedaços de pizza você come num rodízio? | pedaço/pedaços | 0-40
Quantos brigadeiros você come numa festa? | brigadeiro/brigadeiros | 0-60
Quantas coxinhas de festa você come sem perceber? | coxinha/coxinhas | 0-60
Quantos copos de água você bebeu hoje? | copo/copos | 0-40
Quantas xícaras de café você toma por dia? | xícara/xícaras | 0-30
Quantas colheres de açúcar você põe no café? | colher/colheres | 0-10 | 1
Quantas vezes você pediu comida em casa neste último mês? | vez/vezes | 0-90
Quantos pratos você sabe cozinhar sem olhar a receita? | prato/pratos | 0-200
Quantas vezes por semana você come arroz com feijão? | vez/vezes | 0-21
Quantos potes sem tampa tem na sua cozinha, no chute? | pote/potes | 0-100
Quantos dias você aguenta comendo a mesma marmita? | dia/dias | 0-60
Quantos dias um resto de comida fica na sua geladeira até você jogar fora? | dia/dias | 0-60
Quanto você pagou no último corte de cabelo? | R$ | 0-2000
Quanto você tem na carteira agora, em dinheiro vivo? | R$ | 0-5000
Quanto custou o sapato mais caro que você já comprou? | R$ | 0-20000
Quanto você acha justo pagar por um pastel de feira? | R$ | 0-100
Quanto você acha justo pagar por uma pizza grande? | R$ | 0-300
Até quanto você pagaria para ver o seu artista preferido de perto? | R$ | 0-20000
Quanto você gasta num presente de amigo-secreto da turma? | R$ | 0-2000
Até quanto você paga de entrada numa festa sem reclamar? | R$ | 0-1000
Quanto dinheiro você precisaria achar na rua para sair contando para todo mundo? | R$ | 0-100000
Por quanto você rasparia a cabeça hoje? | R$ | 0-1000000
Por quanto você ficaria uma semana sem celular? | R$ | 0-1000000
Por quanto você comeria uma colher de pimenta agora? | R$ | 0-100000
Qual é a sua altura? | cm | 100-230
Qual é o número do seu calçado? | | 28-52
Quantos centímetros tem o seu palmo, no chute? | cm | 8-35
Quantos centímetros o seu cabelo tem hoje, no fio mais comprido? | cm | 0-200
Quantas cicatrizes você tem com uma história para contar? | cicatriz/cicatrizes | 0-60
Quantos ossos você já quebrou? | osso/ossos | 0-40
Quantos segundos você aguenta sem respirar, no chute? | segundo/segundos | 5-600
Quantos segundos você aguenta num pé só, de olhos fechados? | segundo/segundos | 0-3600
Quantas flexões você faz agora, sem parar? | flexão/flexões | 0-200
Quantos quilômetros você consegue correr sem parar? | km | 0-100 | 1
Qual foi a maior distância que você já andou a pé num dia, em quilômetros? | km | 0-100 | 1
Quantos andares de escada você sobe sem reclamar? | andar/andares | 0-60
Qual é o seu recorde de embaixadinhas? | embaixadinha/embaixadinhas | 0-5000
Quantos gols você já fez na vida, no chute, contando a escola? | gol/gols | 0-5000
Quantas vezes você já foi a um estádio ver futebol? | vez/vezes | 0-1000
Quantas camisas de time você tem? | camisa/camisas | 0-200
Quantos jogos de tabuleiro e baralhos tem na sua casa? | jogo/jogos | 0-500
Quantas vezes você já trocou de corte ou cor de cabelo para valer? | vez/vezes | 0-100
Quantas tatuagens você tem, contando as que quer fazer? | tatuagem/tatuagens | 0-100
Quantos furos de brinco e piercing você já fez? | furo/furos | 0-40
Quantos óculos de sol você já perdeu ou quebrou? | óculos/óculos | 0-100
Quantos guarda-chuvas você já esqueceu por aí? | guarda-chuva/guarda-chuvas | 0-100
Quantas vezes você já perdeu a chave de casa? | vez/vezes | 0-100
Quantas vezes você já perdeu documento ou carteira? | vez/vezes | 0-50
Quantas vezes você já ficou para fora de casa? | vez/vezes | 0-60
Quantas vezes você já perdeu um ônibus de viagem ou um voo? | vez/vezes | 0-40
Quantas vezes você já andou de avião? | vez/vezes | 0-2000
Quantas cidades você visitou neste último ano? | cidade/cidades | 0-100
Quantos quilômetros tem da sua casa até onde você nasceu? | km | 0-20000
Quantos minutos você leva de casa até o trabalho ou a escola? | minuto/minutos | 0-300
Quantas peças de roupa você leva para uma semana de viagem? | peça/peças | 0-100
Quantas mudas de roupa a mais você leva numa viagem, por garantia? | muda/mudas | 0-30
Quantas fotos tem no seu celular, no chute? | foto/fotos | 0-200000
Quantas fotos você tirou nesta última semana, no chute? | foto/fotos | 0-3000
Quantas senhas diferentes você usa no dia a dia? | senha/senhas | 1-300
Quantos idiomas você consegue usar para pedir uma água? | idioma/idiomas | 1-30
Quantas palavras você sabe falar em japonês, no chute? | palavra/palavras | 0-5000
Quantos apelidos você já teve? | apelido/apelidos | 0-60
Quantos empregos e bicos você já teve? | trabalho/trabalhos | 0-60
Quantas entrevistas de emprego você já fez na vida? | entrevista/entrevistas | 0-200
Quantas vezes você já dormiu em aula ou reunião? | vez/vezes | 0-1000
Quantas recuperações você pegou na escola? | recuperação/recuperações | 0-60
Quantas vezes você já foi parar na diretoria? | vez/vezes | 0-200
Quantas vezes você já matou aula, no chute? | vez/vezes | 0-1000
Quantos cursos você começou e não terminou? | curso/cursos | 0-60
Quantas vezes você já chorou vendo filme, no chute? | vez/vezes | 0-1000
Há quantos dias você comeu chocolate pela última vez? | dia/dias | 0-10000
Quantas gargalhadas de verdade você deu hoje? | gargalhada/gargalhadas | 0-200
Quantas vezes você já caiu em público, no chute? | vez/vezes | 0-300
Quantas vezes você já mandou mensagem para a pessoa errada? | vez/vezes | 0-300
Quantas vezes você já fingiu que não viu alguém na rua neste último ano? | vez/vezes | 0-300
Quantas vezes você já cantou em karaokê? | vez/vezes | 0-500
Quantas vezes você já falou num microfone para muita gente? | vez/vezes | 0-1000
Quantas pessoas famosas você já viu de perto? | pessoa/pessoas | 0-500
Quantas vezes você já apareceu na televisão? | vez/vezes | 0-300
Quantos autógrafos ou fotos com gente famosa você tem? | item/itens | 0-300
Quantas vezes você já acampou? | vez/vezes | 0-300
Quantas vezes você já andou a cavalo? | vez/vezes | 0-1000
Em quantas cachoeiras você já entrou? | cachoeira/cachoeiras | 0-300
Quantas árvores você já plantou? | árvore/árvores | 0-5000
Quantas baratas você já matou neste último ano? | barata/baratas | 0-500
Quantas picadas de abelha ou vespa você já levou? | picada/picadas | 0-200
Quantas rifas você já comprou na vida, no chute? | rifa/rifas | 0-1000
Quantas vezes você já ganhou sorteio, bingo ou rifa? | vez/vezes | 0-100
Quantas vezes você jogou na loteria neste último ano? | vez/vezes | 0-400
Quantas compras pela internet você fez neste último mês? | compra/compras | 0-100
Quantas sacolas de plástico tem guardadas na sua casa, no chute? | sacola/sacolas | 0-1000
Quantos carregadores velhos tem na sua gaveta? | carregador/carregadores | 0-60
Quantos controles remotos tem na sua casa? | controle/controles | 0-40
Quantas canetas que funcionam tem na sua casa, no chute? | caneta/canetas | 0-500
Quantos dias você passa sem lavar uma calça jeans? | dia/dias | 0-365
Há quantos dias você trocou o lençol da cama? | dia/dias | 0-120
Quantas vezes por semana você lava a louça em casa? | vez/vezes | 0-40
Quantas ligações de número desconhecido você atendeu neste último mês? | ligação/ligações | 0-300
Quantos minutos durou a sua ligação mais longa, no chute? | minuto/minutos | 1-1000
Quantos segundos de áudio você manda antes de ficar com vergonha? | segundo/segundos | 0-900
Quantas vezes você apertou o botão soneca nesta última semana? | vez/vezes | 0-100
Quantas vezes por dia você abre a geladeira sem querer nada? | vez/vezes | 0-50
Quantas fantasias você já usou na vida? | fantasia/fantasias | 0-100
Quantas quadrilhas de festa junina você já dançou? | quadrilha/quadrilhas | 0-60
Quantas voltas no quarteirão você daria antes de pagar estacionamento? | volta/voltas | 0-30
Quantos quilômetros você andaria a pé para não pagar um táxi? | km | 0-50
Quantas multas você já levou na vida, no chute? | multa/multas | 0-200
Até que idade você espera viver? | ano/anos | 40-150
Quantos anos você diria que tem por dentro? | ano/anos | 0-120
Quantos dias de férias seguidos você aguenta antes de enjoar? | dia/dias | 1-365
Quantos dias você aguentaria sem ninguém numa ilha deserta? | dia/dias | 0-3650
Quantos segundos você aguentaria num ringue com um boxeador profissional? | segundo/segundos | 0-600
Quantas galinhas bravas você enfrentaria de uma vez? | galinha/galinhas | 0-500
Quantas crianças de cinco anos você conseguiria vigiar sem ajuda num parque? | criança/crianças | 0-60
Se ganhasse na loteria, para quantas pessoas você contaria? | pessoa/pessoas | 0-1000
De 0 a 100, quanto você gosta de acordar cedo? | | 0-100
De 0 a 100, quanto você é uma pessoa pontual? | | 0-100
De 0 a 100, quanto você dança bem? | | 0-100
De 0 a 100, quanto você canta bem? | | 0-100
De 0 a 100, quanto você cozinha bem? | | 0-100
De 0 a 100, quanto você gosta de coentro? | | 0-100
De 0 a 100, quanto você gosta de uva-passa na comida? | | 0-100
De 0 a 100, quanto você acredita em signo? | | 0-100
De 0 a 100, quanto você acredita que existe vida fora da Terra? | | 0-100
De 0 a 100, quanto você é uma pessoa organizada? | | 0-100
De 0 a 100, quanto você é uma pessoa teimosa? | | 0-100
De 0 a 100, quanto medo você tem de altura? | | 0-100
De 0 a 100, quanto medo você tem de barata? | | 0-100
De 0 a 100, quanto você sabe guardar segredo? | | 0-100
De 0 a 100, quanto você dirige bem, mesmo sem carteira? | | 0-100
De 0 a 100, quanto você odeia perder num jogo de festa? | | 0-100
De 0 a 100, quanto você gosta de falar ao telefone? | | 0-100
Quantos refrões de propaganda antiga você ainda sabe cantar? | refrão/refrões | 0-200
Quantas figurinhas você manda por dia, no chute? | figurinha/figurinhas | 0-500
Quantos álbuns de figurinha você já completou? | álbum/álbuns | 0-60
De 0 a 100, quanto você sobreviveria num apocalipse zumbi? | | 0-100
De 0 a 100, quanto você mente bem? | | 0-100
De 0 a 100, qual é a bateria do seu celular agora? Sem olhar. | | 0-100
De 0 a 100, quanto você gosta de receber visita sem aviso? | | 0-100
De 0 a 100, quanto você chora fácil? | | 0-100
De 0 a 100, quanto você entende de futebol? | | 0-100
De 0 a 100, quanto você gosta de frio? | | 0-100
De 0 a 100, quanto você levaria jeito para apresentar um programa de TV? | | 0-100
De 0 a 100, quanto você acha o caminho sem mapa? | | 0-100
`),
  reveillon: lista(`
Quantas colheres de lentilha você come na virada? | colher/colheres | 0-50
Quantas ondas você já pulou na vida em viradas de ano, no chute? | onda/ondas | 0-500
Quantas viradas de ano você já passou na praia? | virada/viradas | 0-90
Em quantas cidades diferentes você já passou a virada? | cidade/cidades | 1-60
Quantas viradas de ano você já passou dormindo? | virada/viradas | 0-60
Quantas promessas de ano-novo você fez na última virada? | promessa/promessas | 0-50
Quantas promessas do último ano novo você cumpriu? | promessa/promessas | 0-50
Quantos dias costuma durar a sua promessa de ano-novo? | dia/dias | 0-365
Quantas roupas brancas você tem no armário? | peça/peças | 0-100
Quantas pessoas você abraça na virada, no chute? | pessoa/pessoas | 0-300
Quantas mensagens de feliz ano novo você manda? | mensagem/mensagens | 0-500
Até que hora da manhã já durou a sua virada? Meio-dia é 12. | | 0-24
De quantos amigos-secretos você já participou num fim de ano só? | amigo-secreto/amigos-secretos | 0-15
Quantos quilos de comida sobram na sua casa depois das festas, no chute? | kg | 0-60 | 1
Quantas rabanadas você come num fim de ano? | rabanada/rabanadas | 0-60
Quanto você gastaria numa festa de virada com tudo incluído? | R$ | 0-20000
De 0 a 100, quanto você gosta de fogos de artifício? | | 0-100
De 0 a 100, quanto você confia em simpatia de ano-novo? | | 0-100
De 0 a 100, que nota você dá para o ano que está acabando? | | 0-100
Quantos banhos você toma num dia de calor de 38 graus? | banho/banhos | 0-15
`),
  praia: lista(`
Quantos dias seguidos de praia você aguenta? | dia/dias | 0-365
Quantas praias diferentes você já conheceu, no chute? | praia/praias | 0-500
Quantos caldos feios você já levou do mar? | caldo/caldos | 0-200
Quantos minutos você leva para entrar inteiro no mar gelado? | minuto/minutos | 0-120
Quantos sorvetes e picolés você toma num dia de praia? | sorvete/sorvetes | 0-20
Quantas roupas de banho você tem? | peça/peças | 0-80
Quantos pares de chinelo você já perdeu ou arrebentou? | par/pares | 0-60
Quantas vezes você já se queimou de descascar? | vez/vezes | 0-100
Quantas águas-vivas já queimaram você? | água-viva/águas-vivas | 0-50
Quantas vezes você já tentou ficar em pé numa prancha? | vez/vezes | 0-5000
Quantos metros você consegue nadar sem parar, no chute? | metro/metros | 0-10000
Quantas horas você aguenta no sol sem ir para a sombra? | hora/horas | 0-12 | 1
Quanto você acha aceitável pagar numa água de coco? | R$ | 0-100
Quanto você acha aceitável pagar por cadeira e guarda-sol? | R$ | 0-500
Quantos milhos e queijos coalhos você come num dia de praia? | unidade/unidades | 0-20
Quantas vezes você passa protetor num dia de praia? | vez/vezes | 0-15
Quantos dias depois da viagem você ainda acha areia na mala? | dia/dias | 0-365
Qual é o seu recorde de gente dormindo na mesma casa de praia? | pessoa/pessoas | 0-80
De 0 a 100, quanto você gosta de areia no pé? | | 0-100
De 0 a 100, quanto você joga bem frescobol? | | 0-100
`),
  saopaulo: lista(`
Quantas linhas de metrô e trem de São Paulo você já usou? | linha/linhas | 0-20
Quantas estações de metrô de São Paulo você sabe de cabeça, no chute? | estação/estações | 0-100
Quantas vezes você já foi ao Parque Ibirapuera, no chute? | vez/vezes | 0-2000
Quantas vezes você já foi à Avenida Paulista num domingo? | vez/vezes | 0-1000
Quantas vezes você já foi à Rua 25 de Março? | vez/vezes | 0-1000
Quantos museus de São Paulo você já visitou? | museu/museus | 0-100
Quantas horas durou o seu pior trânsito em São Paulo? | hora/horas | 0-15 | 1
A quantas edições da Virada Cultural você já foi? | edição/edições | 0-30
Quantos blocos de carnaval de São Paulo você já seguiu? | bloco/blocos | 0-200
Quantas vezes você já comeu o sanduíche de mortadela do Mercadão? | vez/vezes | 0-100
Quantas vezes você já se perdeu numa baldeação do metrô? | vez/vezes | 0-100
Em quantos bairros de São Paulo você já morou ou dormiu? | bairro/bairros | 0-60
Qual foi o estacionamento mais caro que você já pagou em São Paulo? | R$ | 0-500
Quantos minutos de fila você encara por um restaurante da moda em São Paulo? | minuto/minutos | 0-240
Quantas vezes você já pegou as quatro estações do ano num dia só em São Paulo? | vez/vezes | 0-365
Quantos passageiros de metrô você já xingou em pensamento num dia só? | pessoa/pessoas | 0-200
De 0 a 100, quanto purê combina com cachorro-quente? | | 0-100
De 0 a 100, quanto você moraria para sempre em São Paulo? | | 0-100
`),
  minas: lista(`
Quantas cidades de Minas Gerais você já visitou, no chute? | cidade/cidades | 0-853
Quantas cidades históricas de Minas você já conheceu? | cidade/cidades | 0-60
Quantos pães de queijo você comeria num café da manhã em Minas? | pão de queijo/pães de queijo | 0-60
Quantas vezes você já subiu ladeira em Ouro Preto? | vez/vezes | 0-1000
Quantos minutos dura uma despedida no portão em Minas? | minuto/minutos | 0-300
Quantos doces de leite diferentes você já provou? | doce/doces | 0-200
Quantas vezes você fala “uai” num dia normal? | vez/vezes | 0-300
Quantas vezes você chama alguma coisa de “trem” num dia normal? | vez/vezes | 0-300
Quantos pedaços de queijo minas você come de uma vez? | pedaço/pedaços | 0-50
Quanto você pagaria num queijo canastra inteiro? | R$ | 0-1000
Quantas xícaras de café você aceita por educação numa visita em Minas? | xícara/xícaras | 0-20
Quantas horas dura uma boa prosa na cozinha, para você? | hora/horas | 0-24 | 1
Quantos quilômetros de verdade tem um “logo ali” de mineiro, para você? | km | 0-200 | 1
Quantos amigos mineiros você tem, no chute? | amigo/amigos | 0-500
Quantas vezes você já comeu feijão-tropeiro neste último ano? | vez/vezes | 0-365
Quantas pingas de alambique diferentes você já provou? | pinga/pingas | 0-200
De 0 a 100, quanto você gosta de goiabada com queijo? | | 0-100
De 0 a 100, quanto você faz bem um sotaque mineiro? | | 0-100
`),
  adulto: lista(`
Quantas bocas você já beijou na vida, no chute? | boca/bocas | 0-3000
Qual é o seu recorde de bocas beijadas numa noite só? | boca/bocas | 0-100
Com quantos anos você deu o primeiro beijo de língua? | ano/anos | 10-60
Quantas pessoas desta roda você beijaria? | pessoa/pessoas | 0-7
Quantas vezes você já se apaixonou de verdade? | vez/vezes | 0-60
Quantos namoros sérios você já teve? | namoro/namoros | 0-30
Quantos ex você ainda espia nas redes? | pessoa/pessoas | 0-50
Quantas vezes você já voltou com a mesma pessoa? | vez/vezes | 0-30
Quantos dias você leva para superar um fora? | dia/dias | 0-2000
Quantas mensagens de madrugada você já mandou e se arrependeu? | mensagem/mensagens | 0-500
Quantos encontros de aplicativo você já teve? | encontro/encontros | 0-500
Quantos minutos dura um encontro ruim antes de você inventar uma desculpa? | minuto/minutos | 0-300
Quantas doses você aguenta antes de contar um segredo? | dose/doses | 0-40
Quantas ressacas você jurou que seriam a última? | ressaca/ressacas | 0-300
Quantas vezes você já dormiu num lugar que não era cama depois de uma festa? | vez/vezes | 0-200
Quantas vezes já puseram você para fora de bar, festa ou balada? | vez/vezes | 0-50
Quantas vezes você já ficou sem roupa numa praia, rio ou piscina? | vez/vezes | 0-300
Quantas vezes você já mandou uma foto ousada? | vez/vezes | 0-1000
Quantos brinquedos de adulto tem na sua gaveta? | brinquedo/brinquedos | 0-60
Em quantos lugares proibidos ou públicos você já deu uns amassos? | lugar/lugares | 0-200
Quantos amigos dos seus amigos você já pegou? | pessoa/pessoas | 0-100
De 0 a 100, quanto você leva jeito na paquera? | | 0-100
De 0 a 100, quanto você beija bem? | | 0-100
De 0 a 100, quanto ciúme você sente? | | 0-100
`),
};
