/* Jugador simulado: mira nueve jugadas al azar y elige la que más ayuda al objetivo. */
const { Tablero, TIPOS } = require('../js/nucleo/tablero.js');

function partida(nv, semilla, tope) {
  const t = new Tablero(Object.assign({}, nv, { semilla }));
  const falta = { ...nv.objetivos };
  let usados = 0, puntos = 0;
  const contar = (pasos) => pasos.forEach((p) => {
    if (p.tipo === 'sombra' && 'sombra' in falta) falta.sombra++;
    if (p.tipo !== 'eliminar') return;
    puntos += p.puntos;
    const baja = (k, n) => { if (falta[k] > 0) falta[k] = Math.max(0, falta[k] - n); };
    p.quitar.forEach((q) => baja(q.semilla ? 'semilla' : TIPOS[q.tipo], 1));
    baja('tierra', p.riega.length); baja('liana', p.suelta.length); baja('sombra', p.luz.length);
  });
  const hecho = () => Object.values(falta).every((x) => x <= 0);
  const lado = (c) => [c - 8, c + 8, c % 8 ? c - 1 : -1, c % 8 < 7 ? c + 1 : -1].filter((k) => k >= 0 && k < 64);
  while (usados < tope && !hecho()) {
    const op = [];
    for (let i = 0; i < 64; i++) {
      if (t.celdas[i] && t.celdas[i].esp) op.push({ act: i, v: 8 });
      for (const j of [i + 1, i + 8]) {
        if (j > 63 || (j === i + 1 && j % 8 === 0) || !t.movible(i) || !t.movible(j) || t.celdas[i].esp || t.celdas[j].esp) continue;
        t.cambiar(i, j);
        const gs = t.grupos([i, j]);
        let v = 0;
        for (const y of gs) {
          v += (falta[TIPOS[y.tipo]] > 0 ? y.celdas.length * 1.5 : 1) + (y.esp ? 3 : 0);
          for (const c of y.celdas) {
            if (t.tierra[c]) v += 1.5;
            if (t.celdas[c].liana) v += 2;
            for (const k of [c, ...lado(c)]) { if (t.sombra[k]) v += 0.7; if (t.celdas[k] && t.celdas[k].hielo) v += 2; }
          }
        }
        t.cambiar(i, j);
        if (gs.length) op.push({ a: i, b: j, v });
      }
    }
    for (let k = op.length - 1; k > 0; k--) { const q = Math.floor(t.rnd() * (k + 1)); [op[k], op[q]] = [op[q], op[k]]; }
    const m = op.slice(0, 9).sort((x, y) => y.v - x.v)[0];
    contar((m.act !== undefined ? t.activar(m.act) : t.mover(m.a, m.b)).pasos);
    usados++;
    if (!hecho()) contar(t.finTurno());
  }
  return { gana: hecho(), usados, lluvia: (sobran) => { contar(t.lluviaFinal(Math.min(sobran, 10))); return puntos; } };
}
module.exports = { partida };
