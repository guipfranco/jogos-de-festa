# Jogos de festa

Jogos para jogar na mesma sala física, cada pessoa no próprio celular e, se houver, uma TV como telão. Protótipos para testar com gente. Português do Brasil em tudo. Os jogos aparecem com o nome oficial, em português quando ele existe (pedido do Guilherme, 31/12/2026; uso só entre amigos). Textos, cartas, desenhos e letreiros são próprios: nunca copie arte, logotipo, personagem ou conteúdo do original.

## Quem é dono do quê
- Base, comum: `nucleo.js` (sala, gente, relógio, pausa, fim), `worker.js` (Cloudflare), `local.js` (servidor local), `public/sala.js`, `public/base.css`, `public/cartaz.js`, `public/index.html`, `testes/ajuda.js`, `testes/navegador.mjs`, `testes/base.test.js`.
- `public/jogos/originais.js`: nome completo e autoria de cada original, mostrados na página do jogo e na sala.
- `caderno.js`: notas, recados e a ficha de cada partida (jogo, pessoas, duração, se acabou ou em que etapa foi largada), sem nome de ninguém. Vê-se em `/notas`, com a chave (`CHAVE` na Cloudflare; no PC, `local`). Sala criada com `teste: true` não anota: use em todo teste contra o endereço publicado.
- Cada jogo só mexe em: `jogos/<id>/`, `public/jogos/<id>/`, `testes/<id>.test.js`, `testes/<id>.foto.mjs`.

## Contrato de um jogo
`public/jogos/<id>/info.js` (servidor e navegador): `{ nome, resumo, min, max, cor, como: [3 a 5 frases], cfg: { chave: { rotulo, padrao, opcoes: [[valor, 'texto'], ...], varios?: true } }, minutos, tv: a TV ajuda?, facil: explica em um minuto?, melhor: [de, até] pessoas, capa, umCelular?: '/pagina.html', grupo?: true ou cfg => bool }` (`grupo`: cooperativo, sem ranking por pessoa no menu). Se o mínimo ou o máximo mudam com as opções: `vagas: cfg => ({ min, max })`, só com o que muda. Com `varios`, a pessoa liga várias opções: `padrao` e `S.cfg[chave]` são listas, nunca vazias.

`jogos/<id>/regras.js`, funções sobre a sala `S`, que é JSON puro (é gravada; nada de Set, Map, função ou undefined que importe):
- `S.jog` pessoas `{id, nome, cor, pontos, fora}`; use `ativos(S)`. `S.cfg` opções. `S.tela` nome da etapa. `S.d` é todo seu.
- `comeca(S, agora)`: monta `S.d` e põe `S.tela` na primeira etapa. Os pontos já chegam zerados.
- `acoes: { nome(S, j, m, agora) }`: `j` é quem tocou, `m` os dados. Tudo que vem em `m` é suspeito: confira tipo, vez, etapa (`S.tela`) e se já respondeu, com `exige(condição, 'frase para a pessoa')`. Nomes já usados pela base: `escolher, cfg, comecar, lobby, seguir, pausar, retomar, tirar, virarHost, avaliar, recado`.
- `segue(S, agora)`: chamada quando o prazo acaba OU quando quem criou a sala toca "Seguir sem esperar". Avança a etapa atual com o que houver, em qualquer etapa. Chamada repetidas vezes, chega a `S.tela = 'fim'`.
- `saiu(S, j, agora)`: alguém foi tirado no meio (já não está em `S.jog`, e ainda há o mínimo). Limpe referências e não trave: se só faltava essa pessoa, avance; se era a vez dela, passe.
- `visao(S, j, agora)`: o que o aparelho de `j` pode ver. `j` é `null` no telão e em quem assiste: só o que é público. SEGREDO NUNCA VAI PARA QUEM NÃO PODE VER, nem escondido no HTML: qualquer um abre as ferramentas do navegador.
- Do núcleo: `exige, Recusa, texto(v, max), mix(lista), normal(t)` (compara sem acento, maiúscula nem pontuação), `ativos, pessoa(S, id), prazo(S, agora, segundos ou null), sorteia(S, chave, lista, n)` (sem repetir na sala). Ao mudar de etapa, chame sempre `prazo` (com null se não há tempo), senão o anterior continua valendo.
- `sorteiaPacotes(S, chave, { id: lista }, ligados, n)`: o mesmo, com os pacotes ligados na opção `pacotes` (ids iguais em todo jogo: geral, reveillon, praia, saopaulo, minas, adulto; só o geral vem ligado); com o geral e temáticos, metade vem dos temáticos.
- Telas reservadas: `lobby` e `fim`. No `fim`, a base já mostra ranking, "Jogar de novo" e "Trocar de jogo"; `telas.fim` é opcional e substitui só o miolo.

`public/jogos/<id>/telas.js`: `export default { <tela>: (v, h) => html, liga?(v, h, app, mudou) }`. Uma função por valor de `S.tela`.
- `v`: `eu` (meu id ou null), `host`, `jog`, `cfg`, `d` (o que a sua `visao` devolveu), `fimEm`. O cabeçalho com relógio e menu já vem da base.
- `h`: `esc` (use em TODO texto que veio de gente), `botao(texto, acao, dados, classe, atributos)`, `gente(ids, idsProntos)`, `ranking()`, `nome(id)` (já escapado), `cor(id)`, `plural`, `telao` (letra grande, sem botões), `assiste` (quem não joga: sem botões), `manda(acao, dados)`, `aviso(texto)`, `segredo(html, rotulo?, chave?)` (texto secreto atrás de um toque, que se fecha sozinho em 4 s).
- `d.vez` igual ao meu id: a base pinta o topo na cor do jogo e vibra quando a vez chega. O jogo não precisa vibrar por isso.
- `<form data-f="acao">` manda os campos pelo `name`. Campo com `id` guarda o que está sendo digitado quando a sala muda; dê id diferente a cada rodada (ex.: `resp-3`).
- `liga` roda depois de cada desenho, para controles próprios (arrastar etc.). Só há novo desenho quando o HTML muda: dado que o controle precisa receber tem de aparecer no HTML (ex.: num `data-`).
- O telão é opcional: o jogo tem de funcionar só com celulares. Tudo que é público também aparece no celular.
- Estilo em `estilo.css`, sempre com `[data-jogo=<id>]` na frente.

## Identidade de um jogo
Cada jogo tem um mundo visual próprio, reconhecível de longe, na capa e em todas as telas. Referência pronta: `duelo` (Quiplash).
- `info.js`: `capa: { cor: '#hex', tinta: '#hex', tam?: 1 }` (fundo do cartaz, letra sobre ele com contraste de 4,5, tamanho do nome); `resumo` diz o que a pessoa FAZ, em até 90 letras (cabem umas 4 linhas curtas).
- `capa.svg`: `viewBox="0 0 400 260"`, até 40 KB, sem `<text>`, imagem ou script. O desenho fica à direita (x acima de 200) e enche a altura. Onde vai o texto (x até 245, y acima de 90) fica calmo, com contraste. A borda esquerda (x de 0 a 20) é lisa, na `capa.cor`: em tela larga a cor continua dali. Poucas formas, grandes e confiantes, uma cena ou personagem que conte o jogo.
- `fonte.woff2`: a letra do nome e dos títulos (`h1` já usa). Baixe com `node ferramentas/fonte.mjs public/jogos/<id>/fonte.woff2 "Família" [peso]`. Uma família diferente para cada jogo; confira ã, ç, é, ô.
- `estilo.css` começa com `body[data-jogo=<id>]{...}` trocando `--fundo, --papel, --tinta, --cinza, --linha, --canto, --naj` (letra sobre `--j`). Fundo escuro pode: a base usa as variáveis em tudo; troque também qualquer `#fff` fixo do jogo. `--j` é a `cor` do info.js e tem de se ler sobre `--fundo` e `--papel`. Como a página do jogo é clara, jogo de fundo escuro pode trocar `--j` dentro da sala com `!important`. A classe `.casa` é da base (o link do topo): dentro do jogo, use outro nome.
- A identidade não atrapalha: contraste de 4,5 em texto, letra de texto corrido continua a da base, nada pisca, e movimento só em transform e opacity.

## Jeito das telas
- A pessoa olha para o celular por segundos, em festa, com barulho: uma frase dizendo o que fazer agora, letra grande, um botão principal. Sem emoji, sem enfeite, sem explicar o que já se vê.
- Quem já respondeu vê que foi e quem falta. Quem espera sabe o que está esperando. Ninguém fica preso: toda etapa anda por prazo, por ação de alguém ou por "Seguir".
- Passar de etapa de leitura (resultado, placar) é botão de qualquer pessoa.
- Alvo de toque de pelo menos 44 px. Nada rola de lado em 360 px.

## Testar
- `node --test testes/<id>.test.js testes/base.test.js`. Em `testes/ajuda.js`: `sala(jogo, n, cfg)` com `faz(i, acao, dados)`, `ve(i)` (0 é o telão), `passa(segundos)`, `zera()`.
- Todo jogo testa: partida inteira, pontuação, segredo (percorra `ve(k)` de todos em todas as etapas), saída de gente no meio, ação fora de hora ou repetida.
- `node testes/<id>.foto.mjs` abre a sala de verdade no Edge, em vários celulares e no telão, e fotografa em `fotos/<id>/`. O PC tem pouca memória e só um navegador abre por vez: junte tudo num roteiro só, de menos de um minuto, com no máximo 4 celulares. Se disser que está ocupado, faça outra coisa e tente de novo.
- Jogar à mão: `npm start` e abrir o endereço "Na rede" nos celulares do mesmo Wi-Fi.
- Não suba `wrangler dev` (memória). Mantenha pelo menos 2 GB livres.
