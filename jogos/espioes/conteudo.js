// Palavras da grade: substantivos de até 9 letras (cabem num quinto de um celular de 360 px), de preferência com mais de um sentido.
// Nos pacotes temáticos, palavras que também se ligam para fora do tema. Palavra nova entra no fim: a sala guarda posições.
const lista = t => t.trim().split(/\s+/);
export const PACOTES = {
  geral: lista(`
manga banco pena rede vela bateria folha fita linha ponto
asa bico cabo canto carta chave concha coroa corrente costela
cravo cuca dado dama dente disco dobra escala estante faixa
ficha figo filme flauta foco fogo fonte forno freio galho
gancho garfo garganta gema giro golpe goma grade grampo gravata
grilo grua guia haste ilha jogo juba laço lance lata
leque letra lima limpador língua lixa lobo lona louro lua
luva maca malha mala manto mapa marca marcha maré martelo
mata medalha meia mel mesa moldura milho mina moeda mola
molho monte mosca motor muda mural nave navio nervo ninho
nota novela nuvem oitava olho onda ordem orelha ouro ovo
pacote palco palha palma palmito panela papel parafuso parede partida
passo pasta pastel pato pé pedal pedra peito peixe pente
peça pérola peso piano pilha pincel pinha pipa pipoca pista
placa planta plateia pluma poço poeira polvo ponte porca porta
porto poste prancha prata prato prego prensa prova pulga pulso
punho quadra quadro queda queijo quilha quina raia rainha
raio raiz ralo ramo rampa raquete raspa rato reboque recibo
recife regra régua relógio remo renda retrato rei rio risco
roda rolha rolo rosa roteiro rua ruga sala salto
sapo seda sela selo semente serra seta sino sirene sobra
soco sola soldado sombra sonda sono sopro suporte surpresa tábua
tabela tacho talão tambor tampa tanque tapete tecla teia tela
telha tempo tenda tênis terno terra tigre tinta tira toalha
toca tocha toque tomada torneira torre touca touro traço trança
trave trem trena trilha trilho troco trombone tronco tropa trufa
tubo turma unha urso uva vagão vale vapor vara varanda
vaso véu verso vidro vinagre violão viola visita volante
volta vulcão xadrez xale xarope zebra zíper abacaxi abelha açúcar
agenda agulha alarme alça alface alho almofada altar anel anjo
antena apito aquário aranha arco areia argola armário arroz artista
árvore assento astro atalho avião azeite bacia balança balanço balão
balcão balde baleia bandeira bandeja banho baralho barba barco barra
barraca barril base bastão batata beijo berço bigode bilhete bloco
boia bola bolha bolo bolsa bomba boneca boné borboleta borda
borracha bota botão braço brinco broca bronze bússola cabide cabine
cabra cacho café caixa calda caldo calha câmara cama camada
caminho campo caneca canela caneta canoa cano capa capela capital
capitão caracol carimbo carneiro carro cartão carvão casa casca casco
castelo cavalete cavalo cebola cena cerca cereja chama chapa chapéu
chuva chuveiro cinto circo círculo coco código coelho cofre cola
colar colher colina coluna comando cometa copa copo coral corda
coração correio cortina coruja couro cozinha creme crista cruz cubo
deserto diamante diário doce dragão duna eco elástico elefante escada
escama escola escova escudo esfera esmalte espelho espinho esponja esquadro
estação estrela etiqueta exame fábrica fada farinha farol feijão feira
gaiola galã galáxia galera gás gaveta geleia geleira gêmeo gênio gesso gibi gigante ginásio girafa gol gorila gorro gota granada granizo
grão guarda guerra guitarra herói herança hino hipnose hospital hotel iglu ímã império incêndio inferno inseto inverno jacaré janela jardim
jarra jaula joelho joia jornal juiz júri labirinto lábio ladrão lagarta lagarto lágrima laje lâmina lâmpada lança laranja laser lava leão
lente limão livro lixo lombada lousa lupa macaco machado maestro mágico mamute mancha manivela manteiga maquete máquina maratona marfim
margem marido mármore marreta massa mastro matriz mecânico médico memória mercúrio mestre microfone míssil mochila modelo moinho molde
monstro moto múmia muralha músculo musa nariz navalha nó noite noiva norte núcleo número oásis óculos ópera operação orelhão órgão orquestra
osso ouriço ouvido paciente padrinho palavra palito panda pandeiro pântano papagaio parto pasto patrulha pavão peão pelúcia penhasco
persiana peruca pescoço pétala petróleo picareta pilar pílula pimentão pinguim pino pinta piranha pires pirâmide pirulito planeta plano
plástico poeta polegar polo pólvora pomada porão portão praça praga prêmio presente presunto princesa prisão processo professor projeto
pudim pulmão pulseira pupila quarto quartel rã rabo rádio rali receita reflexo refrão registro relâmpago remédio remendo reserva retalho
revista rima robô rocha roleta romance rosto roupa rubi ruína sabonete saco saia salada sangue satélite secador semana sentença série
serpente serrote seringa silêncio símbolo sinal sofá solo sonho sopa sorriso sótão sucata suco susto tamanco tapa tartaruga teclado telefone
telhado tempero terremoto tesoura testa teste texto tigela tijolo tomate torta tosse travessa triângulo trigo tromba trono truque tulipa
tumba turbante turbina unicórnio uniforme universo urna urubu vacina valsa vampiro vassoura veia veneno vento verniz vespa vigia vilão vinil
vírgula vírus vitamina vitória vitral vogal zero zumbi abismo acento ácido águia algodão alicate alvo armadilha armadura asfalto assalto
atleta átomo aula azulejo bainha baile bala balé banana banda barata batalha batida baú beco besouro bife bispo bode boxe bruxa bucha búfalo
cacto cadeado caderno cálculo cálice camaleão camisa campainha canal canção canguru canhão canivete capacete cartola cassino castor
cauda caverna cela celular cenoura cérebro chaminé charuto chiclete chumbo chupeta cinema cinza cisne clipe clube cobra cobre colônia
compasso conta contrato corneta corte cotovelo cratera cristal cupim curso curva degrau depósito desenho detetive dinamite direção dominó
drible duelo eixo enigma ensaio envelope enxame equipe espada espaço espião espiral esqueleto esquilo esquina estátua estojo estufa fábula
faca falcão fantasma faraó febre feitiço ferradura ferrugem fígado filtro fio fivela flecha floresta foca fóssil fruta funil furacão furo
`),
  reveillon: lista(`
estalinho champanhe taça rojão virada contagem branco lentilha romã amuleto sorte simpatia promessa desejo meta janeiro dezembro verão ceia peru
rabanada panetone castanha noz farofa pernil brinde abraço festa confete purpurina vestido cueca amarelo dourado dinheiro viagem estrada
pedágio feriado férias calor suor sorvete piscina mangueira churrasco espeto melancia gelo cigarra mosquito repelente trovão temporal
oferenda flor santo milagre futuro passado segundo foguete faísca estouro céu multidão convite dieta academia madrugada primo
`),
  praia: lista(`
sunga biquíni canga sol mar siri ostra tubarão golfinho gaivota sereia âncora cais quiosque picolé camarão lagosta arrastão pescador
surfista bronzeado mergulho máscara colete jangada veleiro lancha iate maiô cadeira sombrinha isopor mate água espuma pá frescobol vôlei
peteca caiaque alga sal sardinha mangue baía costa orla calçadão oceano bermuda chinelo regata rasteira camelô naufrágio tesouro pirata
garrafa proa convés caravela medusa arpão anzol isca boto brisa horizonte
`),
  saopaulo: lista(`
metrô catraca paulista avenida viaduto minhocão garoa marginal liberdade paraíso saúde luz república pinheiros trânsito buzina rodízio radar
multa motoboy semáforo prédio cobertura concreto elevador portaria crachá reunião planilha firma negócio pressa fila padaria coxinha
mortadela pizza cantina sushi mercado loja vitrine shopping museu bienal grafite skate parque capivara túnel represa estádio torcida timão
porco clássico autódromo corrida piloto samba rap garagem vaga táxi terminal cerejeira lanterna fumaça teatro ingresso sebo galeria zona
centro pedestre ciclovia obra andaime pombo
`),
  minas: lista(`
pamonha broa biscoito fogão lenha goiabada leite curral vaca boi fazenda porteira cachaça torresmo leitão tutu tropeiro couve angu quiabo
frango galinha rapadura paçoca fubá bule coador ladeira montanha morro gruta cachoeira garimpo minério ferro esmeralda igreja procissão
padre barroco profeta romaria folia sanfona moda causo prosa compadre carroça burro mula onça tatu sertão neblina cobertor bordado crochê
barro sabão traidor galo raposa cruzeiro lagoa marciano balaio colheita quintal varal roça fogueira quadrilha espiga berrante trator
`),
  adulto: lista(`
boteco chope cerveja vinho uísque vodca tequila catuaba dose porre ressaca gole garçom comanda gorjeta petisco amendoim azeitona sinuca taco
truco aposta blefe isqueiro boate balada dança camarote segurança motel suíte lençol algema chicote fantasia lingerie calcinha sutiã
decote pijama perfume batom cantada flerte paquera ficante namoro amante ciúme traição divórcio aliança solteiro viúva sogra chifre encontro
charme suspiro pegada mordida massagem cafuné segredo pecado tentação nudez tatuagem paixão química atração perfil vácuo pimenta morango
camisinha bafômetro carona vexame mico
`),
};
