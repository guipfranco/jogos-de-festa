import info from '../../public/jogos/termometro/info.js';
// Esqueleto: abre e acaba. O contrato está no CLAUDE.md.
export default { info, comeca(S) { S.tela = 'inicio'; S.d = {}; }, acoes: {}, segue(S) { S.tela = 'fim'; }, saiu() {}, visao() { return {}; } };
