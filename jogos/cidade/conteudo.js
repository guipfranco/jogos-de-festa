// Crônicas da noite, das mortes, dos salvamentos e das despedidas. Uma por linha, todas próprias. {n} é o nome da pessoa.
// Nada de artigo, adjetivo ou pronome que dependa do gênero de {n}. A sala guarda posições: texto novo entra no fim.
const lista = t => t.trim().split('\n');

// Abre a noite.
export const NOITE = {
  geral: lista(`
A cidade dorme. Só o cachorro do vizinho continua com assuntos a tratar.
Meia-noite. O último bar fechou e alguém ainda está explicando a conta.
A cidade dorme. Uma geladeira faz barulho e finge que não foi ela.
Noite fechada. O carro da pamonha passou pela última vez, em tom de ameaça.
A cidade dorme. Em algum lugar, um grupo da família recebe um bom dia adiantado.
Tudo quieto. Até o alarme do carro da esquina resolveu respeitar.
A cidade dorme. Três pessoas juram que só vão ver mais um episódio.
Noite de lua cheia. O gato da praça sabe de tudo e não vai contar.
A cidade dorme. Alguém acaba de lembrar que deixou a roupa na máquina.
Silêncio. O mosquito esperou exatamente você deitar.
A cidade dorme. O semáforo continua trabalhando para ninguém.
Madrugada. O padeiro acordou, e não está gostando do que ouviu.
A cidade dorme. Uma porta range, embora ninguém tenha porta que range.
Noite calma, calma demais, como diz quem quer arrumar confusão.`),
  reveillon: lista(`
A cidade dorme. Sobrou um rojão, e o tio garante que sabe usar.
Noite de verão. O ventilador gira, mas só para o outro lado.
A cidade dorme. A lentilha da virada continua na geladeira, sem dono.`),
  praia: lista(`
A cidade dorme. O mar leva um chinelo e devolve outro.
Noite na praia. Vinte pessoas na casa, um banheiro, nenhum acordo.
A cidade dorme. A caixa de som da barraca vizinha não foi avisada.`),
  saopaulo: lista(`
São Paulo dorme. Mentira, mas esta parte da cidade fingiu muito bem.
Madrugada na Marginal. O trânsito diminuiu e todos desconfiaram.
A cidade dorme. A garoa caiu de lado, só para pegar quem tinha guarda-chuva.`),
  minas: lista(`
A cidade dorme. O sino da igreja bateu treze vezes e ninguém quis perguntar.
Noite em Minas. O café acabou de passar, e é aí que mora o perigo.
A cidade dorme. Atrás do morro tem outro morro, e atrás dele alguém cochichando.`),
};

// Quem os assassinos levaram.
export const MORTE = {
  geral: lista(`
{n} clicou em “aceito os termos” sem ler. Os termos vieram buscar.
{n} entrou na fila do banco às dez para as quatro. A fila fechou por dentro.
{n} respondeu “quem é?” para o moço do gás. Não era o moço, nem era o gás.
{n} abriu o pote de sorvete e era feijão. O coração não resistiu à decepção.
{n} disse “pior que está não fica”. Ficou.
{n} foi buscar uma cadeira de plástico no fundo do quintal. A pilha venceu.
{n} atendeu um número desconhecido e aceitou o plano. Agora mora no plano.
{n} tentou dobrar um lençol de elástico sem ajuda. O lençol ganhou.
{n} perguntou no grupo do condomínio de quem era a vaga. Foi a última mensagem.
{n} disse “deixa que eu carrego tudo numa viagem só”. As sacolas ficaram no portão.
{n} provou o molho que dizia “arde pouco”. A cidade viu o clarão.
{n} puxou assunto com quem vende consórcio. A reunião ainda não acabou.
{n} elogiou a comida e ganhou marmita, bolo e mais marmita. O elevador não aguentou.
{n} encostou na tinta fresca para ver se estava fresca. Virou parte do muro.
{n} disse que ia só dar uma olhadinha na loja de um real. A última notícia veio da seção de potes.
{n} esbarrou no dominó dos aposentados. O tribunal da praça foi rápido.
{n} montou um guarda-roupa sem manual. Entrou para apertar um parafuso e sobrou só o parafuso.
{n} pediu para baixar o som do paredão. O paredão respondeu.
{n} aceitou carona de um pedalinho em forma de cisne. O cisne tinha outros planos.
{n} descobriu quem comeu o último pedaço de pizza. Sabia demais.
{n} esqueceu a senha, errou três vezes e foi embora junto com a conta.
{n} foi conferir um barulho na cozinha. A panela de pressão também foi conferir.
{n} prometeu chegar em cinco minutos. A cidade parou de esperar às quatro da manhã.
{n} saiu na foto oficial piscando. A vergonha fez o resto.
{n} tentou cancelar a internet por telefone. Foi transferência atrás de transferência, até o além.
{n} pisou numa pecinha de montar no escuro. O grito foi ouvido em três bairros.
{n} levou a sério o horóscopo, que mandava evitar terças. Era terça.
{n} disse em voz alta que nunca pega gripe. A gripe estava passando na rua.
{n} aceitou segurar a porta para uma pessoa. Já passaram quatrocentas, e a porta voltou sem ninguém.
{n} foi ao karaokê e escolheu a música mais longa da lista. O público tomou providências.
{n} alimentou um pombo. Os outros pombos souberam.
{n} pediu a receita secreta da vizinha. Agora faz parte do segredo.`),
  reveillon: lista(`
{n} pulou sete ondas. A oitava não estava combinada.
{n} abriu o espumante apontando para si. A rolha levou a melhor.
{n} comeu doze uvas de uma vez, e os doze pedidos se atenderam todos juntos.
{n} vestiu preto na virada. O branco da família inteira se vingou.
{n} foi buscar gelo às onze e cinquenta. O gelo voltou, com notícias tristes.
{n} prometeu que este ano começava a academia. A academia começou primeiro.
{n} guardou lugar para ver os fogos desde o meio-dia. O sol guardou o lugar também.
{n} mexeu na farofa da sogra. A lei ali é outra.`),
  praia: lista(`
{n} dormiu ao sol com um chapéu no rosto. Só o chapéu acordou.
{n} foi correr atrás do guarda-sol. Os dois foram vistos passando pelo Uruguai.
{n} negou milho a uma gaivota. A gaivota tinha contatos.
{n} pediu para o tio do espetinho caprichar na pimenta. Capricho não faltou.
{n} deitou na boia e fechou os olhos por um minuto. A África manda lembranças.
{n} cavou um buraco na areia para as crianças. As crianças acharam ótimo e taparam.
{n} pechinchou uma canga até sair de graça. O preço apareceu depois.
{n} entrou no banana boat na ponta. A ponta foi por outro caminho.`),
  saopaulo: lista(`
{n} ficou do lado esquerdo da escada rolante, sem andar. A cidade não perdoa.
{n} tentou trocar de linha na Sé às seis da tarde. A maré decidiu o destino.
{n} disse “é rapidinho, vou pela Marginal”. Ainda está indo.
{n} pôs purê no cachorro-quente e disse que não precisava. O purê ouviu.
{n} saiu sem casaco porque fazia sol. Às duas veio o inverno, às três a enchente.
{n} parou para tirar foto na Paulista em dia de corrida. Dez mil tênis depois, nada.
{n} pediu pizza com ketchup em voz alta na Mooca. O silêncio foi total.
{n} entrou num prédio com porteiro novo. Até hoje a subida não foi autorizada.`),
  minas: lista(`
{n} perguntou se era longe. Disseram que era logo ali. Já faz três dias.
{n} recusou o segundo café. Nunca se recusa o segundo café.
{n} disse que pão de queijo é tudo igual. A cidade fechou as janelas.
{n} aceitou só um pedacinho de queijo em cada barraca do mercado. Eram noventa barracas.
{n} foi atrás de um trem e era outro trem. O primeiro trem não gostou.
{n} subiu a ladeira de Ouro Preto de salto. A ladeira desceu.
{n} abriu a porteira e não fechou. As vacas organizaram uma comissão.
{n} mexeu o doce de leite para o lado errado. O tacho tomou satisfação.`),
};

// Noite em que o anjo acertou: ninguém morreu.
export const SALVO = {
  geral: lista(`
Bateram na porta errada, pediram desculpas e ainda levaram um pedaço de bolo. Ninguém morreu.
O plano era perfeito, mas começou a chover e ninguém tinha guarda-chuva. Ninguém morreu.
Um anjo passou, trocou a fechadura e não cobrou visita. Ninguém morreu.
O cachorro caramelo latiu na hora certa. A cidade deve um churrasco a ele. Ninguém morreu.
Alguém dormiu com a televisão ligada, e os assassinos ficaram para ver o final. Ninguém morreu.
Tropeçaram no tapete, acordaram a avó e tomaram uma bronca. Ninguém morreu.
O portão eletrônico abriu e fechou nove vezes. Eles desistiram na sétima. Ninguém morreu.
A armadilha era boa, mas o entregador chegou antes e resolveu tudo. Ninguém morreu.
Na hora H, acabou a luz no quarteirão. Todo mundo saiu para a calçada e virou festa. Ninguém morreu.
O endereço estava certo, o número também, mas era o bloco B. Ninguém morreu.`),
  reveillon: lista(`
Confundiram a sirene com a contagem regressiva e saíram abraçando todo mundo. Ninguém morreu.
O pano de prato na cabeça do tio foi tomado por assombração. Ninguém morreu.`),
  praia: lista(`
Os assassinos pararam para uma água de coco e perderam a hora. Ninguém morreu.
A areia estava quente demais para uma fuga descalça. Plano adiado. Ninguém morreu.`),
  saopaulo: lista(`
Os assassinos pegaram a linha certa no sentido errado. Ninguém morreu.
O rodízio era justo no final da placa deles. Ninguém morreu.`),
  minas: lista(`
Entraram na casa, foram recebidos com café e saíram três horas depois, com queijo. Ninguém morreu.
Era logo ali, mas não acharam. Ninguém morreu.`),
};

// Primeira noite: sempre sem morte.
export const CALMA = lista(`
A primeira noite passou sem mortes. Mas alguém nesta roda dormiu de sapato.
Todo mundo acordou inteiro. Só que agora existe um clima.
Nada aconteceu, e foi justamente isso que deixou a cidade desconfiada.
Ninguém morreu. Alguém, porém, anda sorrindo sem motivo.
A noite foi tranquila. O gato da praça olhou para um de vocês e atravessou a rua.
Primeira noite, zero ocorrências. O delegado comemorou cedo demais.`);

// Quem a votação tirou.
export const ADEUS = {
  geral: lista(`
{n} vai embora de ônibus intermunicipal, na poltrona ao lado do banheiro.
{n} deixa a cidade com uma mala, um ventilador e nenhuma explicação.
{n} sai do grupo. A cidade vê a mensagem “saiu do grupo” e suspira.
{n} recebe da prefeitura um diploma de despedida, com o nome escrito errado.
{n} vai morar numa cidade onde ninguém joga este jogo. É muito triste lá.
{n} sai andando devagar, na esperança de alguém chamar de volta. Ninguém chama.
{n} foi parar no carro da pamonha, no banco de trás, com destino ignorado.
{n} parte num balão de festa junina. Pelo menos a vista é boa.
{n} leva o carregador que era de outra pessoa. Só vão notar amanhã.
{n} tenta um discurso, mas já puseram música.
{n} sai de cena com a dignidade de quem empurra uma porta escrita “puxe”.
{n} vai viver de vender capinha de celular na divisa do estado.
{n} vira visita permanente da cidade vizinha. A vizinha ainda não sabe.
{n} se despede de um por um, e isso leva quarenta minutos.
{n} deixa em testamento uma sacola cheia de sacolas.
{n} vai embora de patinete, com uma roda só funcionando.
{n} entra num táxi e diz “segue aquele carro”. Não havia carro.
{n} some no horizonte e volta, porque esqueceu a chave. Some de novo.`),
  reveillon: lista(`
{n} sai na contagem regressiva, antes de chegar no zero.
{n} vai embora com a roupa branca manchada de molho e a cabeça erguida.
{n} parte levando o resto do pernil. Isso sim foi crime.`),
  praia: lista(`
{n} vai embora com areia em lugares que só vai descobrir em março.
{n} sai remando num colchão inflável, contra a corrente.
{n} pega a estrada no domingo às cinco da tarde. Pena máxima.`),
  saopaulo: lista(`
{n} vai embora pela Marginal, na chuva, numa sexta. A cidade chegou a ter pena.
{n} recebe um bilhete único sem saldo e um aperto de mão.
{n} se muda para depois da última estação. Dizem que há vida lá.`),
  minas: lista(`
{n} vai embora, mas em Minas isso ainda leva duas horas no portão.
{n} pega o trem. Qual trem, ninguém especificou.
{n} parte com um queijo debaixo do braço e a consciência pesada.`),
};
