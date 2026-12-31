/* node pruebas/motor.test.js  → comprueba el motor
   La dificultad se mira con: node herramientas/ajustar.js --mirar */
const assert = require('assert');
const { Tablero, TIPOS, N } = require('../js/nucleo/tablero.js');
const { NIVELES } = require('../js/nucleo/niveles.js');

// Tablero con un dibujo fijo: patrón sin combinaciones + retoques.
function fijo(retoques) {
  const t = new Tablero({ semilla: 1 });
  for (let i = 0; i < 64; i++) t.celdas[i] = t.pieza([(i % 8) % 2 ? 4 : 3, (i % 8) % 2 ? 3 : 5][Math.floor(i / 8) % 2]);
  Object.entries(retoques).forEach(([i, v]) => (t.celdas[i] = typeof v === 'string' ? t.pieza(-1, v) : t.pieza(v)));
  return t;
}
function sano(t, donde) {
  assert.strictEqual(t.celdas.length, 64);
  t.celdas.forEach((p, i) => {
    if (t.hueco[i]) return assert.strictEqual(p, null, donde + ': pieza en un hueco');
    assert(p, donde + ': hueco');
    assert(p.hielo ? p.tipo === -1 : p.esp ? p.tipo === -1 : p.tipo >= 0 && p.tipo < 6, donde + ': pieza inválida ' + JSON.stringify(p));
  });
  assert.strictEqual(new Set(t.celdas.filter(Boolean).map((p) => p.id)).size, t.celdas.filter(Boolean).length, donde + ': ids repetidos');
  assert.strictEqual(t.lineas().length, 0, donde + ': quedan combinaciones');
  assert(t.hayMovimientos(), donde + ': sin movimientos');
}
// Reproduce los pasos como lo hace la pantalla y compara con el motor.
function espejo(antes, r, a, b) {
  const m = new Map(antes.map((p, i) => p && [p.id, i]).filter(Boolean));
  if (a !== undefined) { const x = antes[a].id, y = antes[b].id; m.set(x, b); m.set(y, a); }
  for (const p of r.pasos) {
    if (p.tipo === 'eliminar') {
      p.quitar.forEach((q) => assert(m.delete(q.id), 'quita pieza inexistente'));
      p.nacen.forEach((q) => m.set(q.id, q.i));
      p.caen.forEach((q) => { assert.strictEqual(m.get(q.id), q.de); m.set(q.id, q.a); });
      p.nuevas.forEach((q) => m.set(q.id, q.a));
    } else if (p.tipo === 'reorganizar' || p.tipo === 'viento') p.mueve.forEach((q) => m.set(q.id, q.a));
    else if (p.tipo === 'renovar') { m.clear(); p.piezas.forEach((q) => m.set(q.id, q.a)); }
  }
  return m;
}

const pruebas = {
  'el tablero inicial no trae combinaciones y tiene jugadas'() {
    for (let s = 0; s < 300; s++) sano(new Tablero({ semilla: s }), 'semilla ' + s);
  },
  'un movimiento sin combinación se rechaza y no cambia nada'() {
    const t = fijo({});
    const antes = t.celdas.map((p) => p.id).join();
    assert.strictEqual(t.mover(0, 1).valido, false);
    assert.strictEqual(t.mover(0, 9).valido, false, 'diagonal');
    assert.strictEqual(t.celdas.map((p) => p.id).join(), antes);
  },
  'tres en línea se eliminan y caen piezas'() {
    const t = fijo({ 56: 0, 57: 0, 50: 0 });
    const r = t.mover(50, 58);
    assert(r.valido);
    assert.strictEqual(r.pasos[0].quitar.filter((q) => q.tipo === 0).length, 3);
    assert(r.pasos[0].nuevas.length >= 3);
  },
  'cuatro en línea crea regadera, L crea bomba, cinco crea arcoíris'() {
    let r = fijo({ 56: 0, 57: 0, 59: 0, 50: 0 }).mover(50, 58);
    assert.strictEqual(r.pasos[0].nacen[0].esp, 'regadera');
    assert.strictEqual(r.pasos[0].nacen[0].i, 58);
    r = fijo({ 56: 0, 57: 0, 50: 0, 42: 0, 59: 0 }).mover(59, 58);
    assert.strictEqual(r.pasos[0].nacen[0].esp, 'bomba');
    r = fijo({ 56: 0, 57: 0, 59: 0, 60: 0, 50: 0 }).mover(50, 58);
    assert.strictEqual(r.pasos[0].nacen[0].esp, 'arcoiris');
  },
  'bomba 3x3, regadera fila y columna, arcoíris todo un tipo'() {
    let t = fijo({ 27: 'bomba' });
    assert.strictEqual(t.activar(27).pasos[0].quitar.length, 9);
    t = fijo({ 27: 'regadera' });
    assert.strictEqual(t.activar(27).pasos[0].quitar.length, 15);
    t = fijo({ 27: 'arcoiris' });
    const tipo = t.celdas[28].tipo;
    const n = t.celdas.filter((p) => p.tipo === tipo).length;
    const r = t.mover(27, 28);
    assert.strictEqual(r.pasos[0].quitar.length, n + 1);
    assert(r.pasos[0].quitar.every((q) => q.tipo === tipo || q.esp));
  },
  'combinaciones de potenciadores'() {
    assert.strictEqual(fijo({ 27: 'bomba', 28: 'bomba' }).mover(27, 28).pasos[0].quitar.length, 25);
    assert.strictEqual(fijo({ 27: 'arcoiris', 28: 'arcoiris' }).mover(27, 28).pasos[0].quitar.length, 64);
    assert(fijo({ 27: 'bomba', 28: 'regadera' }).mover(27, 28).pasos[0].quitar.length >= 39);
    const r = fijo({ 27: 'arcoiris', 28: 'bomba' }).mover(27, 28);
    assert.strictEqual(r.pasos[0].tipo, 'convertir');
    assert(r.pasos[1].quitar.length > 30);
  },
  'los potenciadores se encadenan'() {
    const r = fijo({ 27: 'bomba', 36: 'regadera' }).activar(27);
    assert.strictEqual(r.pasos[0].efectos.length, 2);
  },
  'los cuatro potenciadores del inventario funcionan'() {
    for (const [c, n] of [['martillo', 1], ['bomba', 9], ['regadera', 15]]) {
      const t = fijo({});
      assert.strictEqual(t.usar(c, 27).pasos[0].quitar.length, n, c);
    }
    const t = fijo({}), tipo = t.celdas[27].tipo, k = t.celdas.filter((p) => p.tipo === tipo).length;
    assert.strictEqual(t.usar('arcoiris', 27).pasos[0].quitar.length, k);
  },
  'sin jugadas posibles el tablero se reorganiza'() {
    const t = new Tablero({ semilla: 3 });
    // Patrón diagonal de seis tipos: no admite ninguna jugada.
    for (let i = 0; i < 64; i++) t.celdas[i] = t.pieza((Math.floor(i / 8) * 2 + (i % 8)) % 6);
    assert.strictEqual(t.lineas().length, 0);
    assert(!t.hayMovimientos());
    const p = t.reorganizar();
    assert(['reorganizar', 'renovar'].includes(p.tipo));
    sano(t, 'reorganizado');
  },
  'la tierra seca se riega una vez'() {
    const t = fijo({ 56: 0, 57: 0, 50: 0 });
    t.tierra[56] = 1;
    assert.deepStrictEqual(t.mover(50, 58).pasos[0].riega, [56]);
    assert.strictEqual(t.tierra[56], 0);
  },
  'las lianas sujetan la pieza y una combinación las suelta'() {
    const t = fijo({ 56: 0, 57: 0, 50: 0 });
    t.celdas[56].liana = true;
    assert.strictEqual(t.mover(56, 48).valido, false);
    const id = t.celdas[56].id, r = t.mover(50, 58);
    assert.deepStrictEqual(r.pasos[0].suelta, [{ i: 56, id }]);
    assert.strictEqual(r.pasos[0].quitar.length, 2);
  },
  'el hielo se rompe desde al lado y suelta una semilla'() {
    const t = fijo({ 56: 0, 57: 0, 50: 0 });
    t.celdas[59] = Object.assign(t.pieza(-1), { hielo: 2 });
    assert.strictEqual(t.mover(59, 60).valido, false);
    const r = t.mover(50, 58);
    assert.strictEqual(r.pasos[0].golpes[0].hielo, 1);
    const u = fijo({ 56: 0, 57: 0, 50: 0 });
    u.celdas[59] = Object.assign(u.pieza(-1), { hielo: 1 });
    assert.strictEqual(u.mover(50, 58).pasos[0].quitar.filter((q) => q.semilla).length, 1);
  },
  'el viento desplaza la fila anunciada'() {
    const t = fijo({}); t.viento = 1; t.vientoFila = 3; t.vientoDir = 1;
    const p = t.finTurno()[0];
    assert.strictEqual(p.tipo, 'viento'); assert.strictEqual(p.fila, 3);
    assert(p.mueve.some((q) => q.de === 31 && q.a === 24));
  },
  'con la marea alta las piezas entran por abajo'() {
    const t = fijo({ 0: 0, 1: 0, 10: 0 }); t.marea = 1; t.finTurno();
    const r = t.mover(10, 2);
    assert(r.pasos[0].nuevas.every((q) => q.desdeFila >= 8));
  },
  'la sombra se ilumina al lado y crece si no'() {
    const t = fijo({ 56: 0, 57: 0, 50: 0 }); t.sombra[59] = true;
    assert(t.mover(50, 58).pasos[0].luz.includes(59));
    assert(!t.finTurno().length);
    t.sombra[0] = true; const n = t.sombra.filter(Boolean).length;
    assert.strictEqual(t.finTurno()[0].tipo, 'sombra'); assert.strictEqual(t.sombra.filter(Boolean).length, n + 1);
  },
  'los 80 niveles se pueden jugar y animar sin romperse'() {
    assert.strictEqual(NIVELES.length, 80);
    for (const nv of NIVELES) for (let s = 0; s < 6; s++) {
      const t = new Tablero(Object.assign({}, nv, { semilla: s * 7 + nv.n }));
      sano(t, 'nivel ' + nv.n);
      for (let k = 0; k < 30; k++) {
        const antes = t.celdas.slice(), e = t.celdas.findIndex((p) => p && p.esp), m = t.buscarMovimiento();
        let r, a, b;
        if (e >= 0) r = t.activar(e); else { a = m.a; b = m.b; r = t.mover(a, b); }
        assert(r.valido);
        r.pasos.push(...t.finTurno());
        const v = espejo(antes, r, a, b);
        sano(t, 'nivel ' + nv.n + ' jugada ' + k);
        t.celdas.forEach((p, i) => p && assert.strictEqual(v.get(p.id), i, 'animación distinta en el nivel ' + nv.n));
      }
      t.lluviaFinal(4); sano(t, 'lluvia');
    }
  },
  'las versiones se comparan bien y coinciden con package.json'() {
    const v = require('../js/nucleo/version.js');
    assert(v.masNueva('v0.10.0', '0.9.0') && v.masNueva('1.0.0', '0.9.9') && !v.masNueva('0.4.0', '0.4.0') && !v.masNueva('0.3.9', '0.4.0'));
    assert.strictEqual(v.VERSION, require('../package.json').version, 'cambia el número en js/nucleo/version.js y en package.json');
  },
  '400 partidas al azar mantienen el tablero sano'() {
    for (let s = 0; s < 400; s++) {
      const t = new Tablero({ semilla: 9000 + s });
      for (let k = 0; k < 25; k++) {
        const antes = t.celdas.slice();
        const e = t.celdas.findIndex((p) => p.esp);
        let r, a, b;
        if (e >= 0 && k % 3 === 0) r = t.activar(e);
        else if (e >= 0) { a = e; b = e % 8 ? e - 1 : e + 1; r = t.mover(a, b); }
        else if (k % 7 === 0) r = t.usar(['martillo', 'bomba', 'regadera', 'arcoiris'][s % 4], (s * 7 + k) % 64);
        else { const m = t.buscarMovimiento(); a = m.a; b = m.b; r = t.mover(a, b); }
        assert(r.valido);
        const m = espejo(antes, r, a, b);
        sano(t, 'partida ' + s + ' jugada ' + k);
        t.celdas.forEach((p, i) => assert.strictEqual(m.get(p.id), i, 'la animación no coincide con el motor'));
      }
      t.lluviaFinal(5);
      sano(t, 'lluvia');
    }
  }
};

let mal = 0;
for (const [n, f] of Object.entries(pruebas)) {
  try { f(); console.log('  ok   ' + n); } catch (e) { mal++; console.log('  MAL  ' + n + '\n       ' + e.stack.split('\n').slice(0, 4).join('\n       ')); }
}
console.log(mal ? mal + ' pruebas fallan' : 'Todas las pruebas pasan');

if (mal) process.exit(1);
