import impostor from './impostor/info.js';
import duelo from './duelo/info.js';
import umadica from './umadica/info.js';
import lorota from './lorota/info.js';
import termometro from './termometro/info.js';
import espioes from './espioes/info.js';
import crime from './crime/info.js';
import fileira from './fileira/info.js';
import rabisco from './rabisco/info.js';
import sintonia from './sintonia/info.js';
import fogos from './fogos/info.js';
import fios from './fios/info.js';
import topten from './topten/info.js';
import mind from './mind/info.js';
import fatos from './fatos/info.js';
import camelo from './camelo/info.js';
export const INFO = { impostor, duelo, umadica, lorota, termometro, espioes, crime, fileira, rabisco, sintonia, fogos, fios, topten, mind, fatos, camelo };
// Os que aparecem na lista. Esqueleto (uma frase só em `como`) fica de fora até ficar pronto.
export const LISTA = Object.entries(INFO).filter(([, i]) => i.como.length > 1);
