// Tipos de gesto. `ordem` monta a frase de quem sabe; `finge`, a de quem não sabe (mesmo tamanho, para não se notar de longe).
// `na`: o que aparece grande no instante do gesto, igual para todos; `segura`: o que manter até o fim.
export const TIPOS = {
  mao: { nome: 'Levantar a mão', ordem: t => `Levante a mão se você ${t}.`, finge: 'Só você não sabe a ordem. Levante a mão ou não, e disfarce.', na: 'Mão erguida ou mão parada', segura: 'Mantenha a mão assim' },
  cabeca: { nome: 'Sim ou não com a cabeça', ordem: t => `Responda com a cabeça: ${t}`, finge: 'Só você não sabe a pergunta. Faça que sim ou que não, e disfarce.', na: 'Sim ou não com a cabeça', segura: 'Continue balançando' },
  dedos: { nome: 'Mostrar um número', ordem: t => `Mostre com os dedos: ${t}`, finge: 'Só você não sabe a pergunta. Mostre um número de 0 a 10, e disfarce.', na: 'Mostre o número com os dedos', segura: 'Mantenha os dedos no alto' },
  apontar: { nome: 'Apontar para alguém', ordem: t => `Aponte para ${t}.`, finge: 'Só você não sabe a ordem. Aponte para alguém da roda, e disfarce.', na: 'Aponte para alguém da roda', segura: 'Continue apontando' },
  careta: { nome: 'Fazer uma cara', ordem: t => `Faça a cara de ${t}.`, finge: 'Só você não sabe a ordem. Faça uma cara qualquer, e disfarce.', na: 'Faça a cara', segura: 'Mantenha a cara' },
};
// O gesto dura isto; antes dele, na mesma etapa, vem a contagem. O celular troca sozinho pelo relógio, sem esperar a rede.
export const LER = 15, CONTA = 5, GESTO = 8;
