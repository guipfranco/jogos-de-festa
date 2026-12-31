# Como revisar

Quem revisa não corrige: acha, prova e escreve. A correção vem depois, num lugar só, para dois revisores não mexerem no mesmo arquivo.

## Regras da casa
- Pasta: `E:\repos\jogos-de-festa-leva2`. Leia o `CLAUDE.md` de lá (contrato e jeito das telas).
- Não altere nenhum arquivo do projeto, não faça commit, stash, checkout nem publique. Só escreva o seu relatório em `docs/revisao/<seu nome>.md`. Roteiros de teste seus vão na pasta temporária, não no repo.
- Teste só no servidor local, numa porta livre sua (`import { servidor } from './local.js'`; `await servidor(0)`), ou direto nas regras com `testes/ajuda.js`. Não mande nada ao endereço publicado.
- O disco D deste PC falhou em 31/12/2026: não leia nem escreva nada nele e não tente consertar. O `git` do PATH fica lá; se precisar ler o histórico, use `C:\Users\guilh\AppData\Local\GitHubDesktop\app-4.0.1\resources\app\git\cmd\git.exe`. Prefira o PowerShell ao Bash.
- Pouca memória: mantenha 2 GB livres. Um navegador por vez, sempre por `comSala` de `testes/navegador.mjs`; se estiver ocupado, faça outra coisa e tente depois. Antes de abrir navegador, veja as fotos que já existem em `fotos/<id>/` (também em `E:\repos\jogos-de-festa\fotos\<id>\`, da primeira leva, que podem ser de uma versão um pouco anterior).
- Encerre os processos que abrir, e só eles.

## O que é um achado
Uma coisa que atrapalha gente jogando numa festa, com prova: o passo a passo ou o roteiro que reproduz, o que aconteceu e o que devia acontecer, arquivo e linha. Se só leu o código e não reproduziu, diga. Não encha: gosto pessoal e hipótese rara ficam de fora ou numa linha no fim. Se um jogo está bom, diga que está bom.

Gravidade:
- **Trava**: a partida para, o segredo vaza, o ponto sai errado ou não dá para entender o que fazer.
- **Atrapalha**: dá para seguir, mas a mesa se confunde, espera à toa ou perde a graça.
- **Detalhe**: o resto que valha a pena.

## Relatório
Por jogo: uma frase de veredito, depois os achados por gravidade, cada um com prova e a correção sugerida em uma linha. No fim, o que você não conseguiu verificar. Devolva na resposta final só um resumo: contagem por gravidade, todos os "Trava" e os "Atrapalha" mais importantes.
