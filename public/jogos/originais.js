// De onde vem cada um: [nome completo, autoria]. Aparece na página do jogo e na sala.
export const ORIGINAL={
 impostor:['The Chameleon','da Big Potato Games'],
 duelo:['Quiplash','da Jackbox Games'],
 umadica:['Just One','de Ludovic Roudy e Bruno Sautter'],
 lorota:['Fibbage','da Jackbox Games'],
 termometro:['Sintonia (Wavelength)','de Alex Hague, Justin Vickers e Wolfgang Warsch'],
 espioes:['Codinomes (Codenames)','de Vlaada Chvátil'],
 crime:['Deception: Murder in Hong Kong (CS Files)','de Tobey Ho'],
 fileira:['Scout','de Kei Kajino'],
 rabisco:['Telestrations e Gartic Phone',''],
 sintonia:['Dito! (JinxO)','de Martin Ang'],
 fogos:['Hanabi','de Antoine Bauza'],
 fios:['Bomb Busters','de Hisashi Hayashi'],
 topten:['Top Ten','de Aurélien Picolet'],
 mind:['The Mind','de Wolfgang Warsch'],
 fatos:['Fun Facts','de Kasper Lapp'],
 camelo:['Camel Up','de Steffen Bogen'],
 finge:["Fakin' It",'da Jackbox Games'],
 racha:["Split the Room",'da Jackbox Games'],
 quadro:["Drawful",'da Jackbox Games'],
 cidade:["Máfia e Lobisomem",'de Dmitry Davidoff'],
};
export const inspirado=id=>ORIGINAL[id]?`${id==='impostor'?'Parecido com':'Versão caseira de'} ${ORIGINAL[id][0]}${ORIGINAL[id][1]?', '+ORIGINAL[id][1]:''}`:'';
