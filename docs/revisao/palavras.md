# Revisão: jogos de palavra e desenho

Duelo, Uma Dica, Termômetro, Telefone Rabiscado e Pensei Igual. Feita em 31/12/2026, direto nas regras (`testes/ajuda.js`) e no Edge, com 3 ou 4 celulares de 360 x 640 e telão. Total: 2 Trava, 3 Atrapalha, 7 Detalhe.

## Pensei Igual (`sintonia`)
Fiel ao original e fácil de entender, mas a conferência, que é onde o ponto se acerta, tem dois furos.

### Trava: "Avó" e "Avô" contam como a mesma resposta, e não dá para separar
- **Prova (navegador, 3 pessoas):** Ana escreveu "Avó", Beto escreveu "Avô". A tela disse "Avó · Pensaram igual! Só duas pessoas. 2 pontos para cada". Na conferência o grupo aparece só como "Avó", e o botão Separar fica escondido. Os pontos errados ficam.
- A mesma pessoa também não consegue usar as duas: com "Vó" na grade, "Vô" dá "Essa você já escreveu nesta grade" e o envio trava.
- Há categorias que pedem isso, como "Quem sempre aparece na festa de família". Também se juntam "coco" e "cocô", "país" e "pai", "mal" e "mais".
- **Devia:** contar como respostas diferentes ou, no mínimo, mostrar as duas grafias e deixar separar.
- **Onde:** `public/jogos/sintonia/palavras.js:5` e `:15`; `jogos/sintonia/regras.js:81` (`separavel`) e `:135` (`lado`), que comparam sem acento.
- **Correção:** tratar vó/vô, avó/avô e coco/cocô como exceções em `iguais`; em `separavel` e `lado`, comparar a grafia com acento.

### Atrapalha: o toque em "Próxima" pode pular a conferência inteira
- **Prova (navegador, 4 pessoas):** no último grupo, uma pessoa tocou em "Próxima". 250 ms depois, outra tocou no mesmo ponto da tela. A conferência já tinha aberto, com "Tudo certo, próxima" quase no mesmo lugar (y 576 a 630; o "Próxima" ia de 566 a 620). O toque valeu e a sala foi para a categoria seguinte.
- Não há volta. Nas regras, com "calabresa" e "calabreza" ainda separadas, bastou uma terceira pessoa tocar em "Tudo certo": `juntar` passou a ser recusado e as duas ficaram com 0.
- Pelo código, o mesmo pode acontecer quando a etapa anterior avança sozinha pelo relógio (não testei esse caso).
- **Onde:** `public/jogos/sintonia/telas.js:43` e `:58`; `jogos/sintonia/regras.js:112`.
- **Correção:** ignorar `proxima` nos primeiros 2 s da conferência.

### Detalhe
- "Separar" desfaz o grupo todo. Juntei calabresa com calabreza (certo) e depois frango por engano; separar levou os três a 0, e é preciso juntar os dois primeiros de novo. `regras.js:107`. Correção: desfazer só a última junção.

### Fidelidade
JinxO: três respostas por tema, três temas, 1 ponto por acerto e mais 2 quando é só uma dupla, resposta não se repete na grade e a mesa decide a dúvida. Aqui é igual (dupla vale 3 no total). Diferenças que não pioram: 2 rodadas por padrão em vez de 3, e versão para 3 pessoas com dupla valendo 2 (o original pede de 4 a 7). Não achei o valor oficial do bônus de linha. Fonte: https://rulespal.com/jinxo/rulebook

## Termômetro (`termometro`)
Claro e gostoso de mexer, com uma falha que apaga o palpite de quem usa o tempo até o fim.

### Trava: quem está com o dedo no termômetro quando o tempo acaba perde o palpite
- **Prova (navegador, modo "Cada um por si", 30 s):** uma pessoa arrastou e ficou com o dedo na tela até o fim. Resultado: "Você não marcou", 0 ponto, e o nome dela em "Sem palpite" no telão. Outra arrastou, soltou e não travou: o palpite dela contou.
- Pelo código, quem já tinha soltado uma vez e voltou a arrastar fica com a posição antiga (não testei).
- **Devia:** valer a posição que está na tela.
- **Onde:** `public/jogos/termometro/telas.js:90` e `:77`: nesse modo, a posição só vai ao servidor quando o dedo solta.
- **Correção:** mandar a posição durante o arraste também no modo individual, ou cerca de 1 s antes do fim, como fazem os outros jogos.

### Detalhe
- A regra diz que não vale número nem palavra da escala, mas o jogo aceita. Com a escala Gelado/Pelando, passaram "80", "Pelando" e "quase pelando". `regras.js:48`. Correção: recusar dica só de número e a que contém uma palavra da escala.
- A etapa da dica não tem prazo (`regras.js:14`). Se a pessoa empaca, todos esperam até quem criou a sala achar "Seguir sem esperar" no menu, e aí ela perde a vez. Correção: depois de uns 60 s, mostrar aos outros um botão para pular.

### Fidelidade
No original são dois times; as faixas valem 4, 3 e 2, e o time adversário ganha 1 se acertar se o alvo está à esquerda ou à direita. Aqui é cada um por si ou todos juntos, sem esse palpite. Para celular é uma boa troca: todo mundo joga em toda rodada. A borda entre faixas vale o maior valor, como no original (conferido). Fonte: https://officialgamerules.org/game-rules/cmyk-wavelength/

## Uma Dica (`umadica`)
Bom. As telas dizem o que fazer, e as dicas repetidas somem como deviam.

### Atrapalha: um acerto vira erro definitivo se alguém passar de rodada antes do "valeu"
- **Prova (regras):** palavra "Leão", palpite "o leão": deu "errado". Quem adivinhou tocou em "Próxima rodada"; o "valeu" dos outros foi recusado com "O jogo já passou dessa etapa", e a rodada ficou como erro no placar.
- Na tela de quem adivinhou, "Próxima rodada" é o único botão, e nada avisa que o grupo ainda pode aceitar (visto no navegador).
- Também dão "errado": "Uma capivara", "capivra", "lobisomen", "médica" para Médico.
- **Onde:** `jogos/umadica/regras.js:65` e `:73`; `public/jogos/umadica/telas.js:47`.
- **Correção:** ignorar artigo no palpite e, quando der "errado", deixar o "Próxima rodada" só com quem deu dica.

### Atrapalha: uma pessoa só encerra a conferência das dicas
- **Prova (navegador):** com 4 pessoas, assim que a última dica chegou, um único toque em "Mostrar" levou as dicas a quem adivinha. O que ainda não tinha sido anulado já foi visto. O jogo só tira sozinho repetição e plural: "gato", "gata" e "gatinho" passam, e "carnaval" e "carnval" também.
- **Onde:** `jogos/umadica/regras.js:61`.
- **Correção:** liberar o "Mostrar" uns 3 s depois de a tela abrir.

### Detalhe
- Palavra curta barra dica legítima, porque basta as letras aparecerem dentro da dica: Mel recusa "caramelo", Rei recusa "areia", Rede recusa "parede", Mar recusa "marujo", Ovo recusa "novo". A mensagem "A dica não pode ter a própria palavra" confunde. `public/jogos/umadica/dica.js:15`. Correção: para palavras de até 4 letras, barrar só a dica que começa com ela.
- Errar e passar custam o mesmo, então nunca vale a pena passar. No original, errar tira também a carta seguinte, e é isso que dá peso à escolha. Correção: errar custa uma rodada, ou tirar o "Passar".

### Fidelidade
Fora a punição acima, segue o original: dicas iguais ou da mesma família caem, e com 3 pessoas cada uma dá duas dicas. "Uma volta" no lugar das 13 cartas é boa para festa. Fontes: https://ultraboardgames.com/just-one/game-rules.php e https://officialgamerules.org/game-rules/just-one/

## Duelo (`duelo`)
Está bom. Não achei nada que trave nem atrapalhe.

- Conferi: partida com 3, 4, 8 e 12 pessoas até o fim, empate (50 a 50), ninguém responde nada (chega ao fim), resposta vazia (recusada), texto de 500 letras (corta em 60), resposta igual com acento diferente (viram uma e dividem os pontos).
- Testei se o toque em "Próximo duelo" caía em cima de uma resposta e virava voto sem querer: não aconteceu em nenhuma das 9 tentativas.
- Duração simulada, com 45 s para escrever, 10 s por voto e 8 s por resultado: 4 min com 3 pessoas, 8 min com 8, 10 min com 12.

### Detalhe
- "O pavê" e "pavê" viram duas respostas na votação. `jogos/duelo/regras.js:36`. Correção: usar a comparação do Pensei Igual, que ignora artigo e plural.

### Fidelidade
No Quiplash, resposta igual não dá ponto a ninguém ("jinx"); aqui os dois dividem, o que é mais simpático. Na final, o original dá três votos a cada pessoa e aqui é um: com 12 pessoas, mais gente termina a final com zero. Vale pensar em três votos quando houver 6 ou mais. Fonte: https://en.wikipedia.org/wiki/Quiplash

## Telefone Rabiscado (`rabisco`)
Muito bom. O roteiro de fotos passou inteiro: toque, segundo dedo, desfazer, limpar, pausa e recarga no meio do desenho. A folha e as ferramentas cabem em 360 x 640.

- Conferi: cadernos com 3, 4, 5, 6, 7 e 12 pessoas terminam em frase; todo mundo em branco chega ao fim; saída no meio não trava.

### Detalhe
- Se alguém sai depois da primeira frase, parte dos cadernos termina em desenho, sem ninguém dizer o que viu. De 4 para 3 pessoas, foram 3 dos 4 cadernos. `jogos/rabisco/regras.js:95`. Correção: nesses cadernos, pedir mais uma frase no fim.

### Fidelidade
Telestrations: com número ímpar, o caderno passa antes do primeiro desenho, para acabar em palpite; a pontuação amistosa premia o desenho e o palpite favoritos. Aqui há um voto por caderno, e ninguém desenha a própria frase logo de cara. As duas mudanças são boas. Fonte: https://officialgamerules.org/game-rules/telestrations/

## O que não verifiquei
- Celular de verdade: teclado do Android e do iPhone, dedo real, vibração e barulho de festa. O toque do Rabiscado foi simulado; o arraste do Termômetro foi feito com o mouse.
- Entrada de gente no meio da partida: não joguei esse papel em nenhum dos cinco.
- Mesa cheia: 12 pessoas no Duelo e no Rabiscado e 8 no Pensei Igual, por roteiro. Termômetro com 16 e Uma Dica com 9, só por fotos da primeira leva; Uma Dica com 10, não vi.
- Quanto tempo gente de verdade leva para abrir os 12 cadernos do Rabiscado.
- As regras do Dito!: não achei fonte. Comparei só com o JinxO.
