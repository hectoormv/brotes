/* Calcula movimientos y estrellas de cada nivel simulando partidas y los escribe en niveles.js.
   node herramientas/ajustar.js            → recalcula y guarda
   node herramientas/ajustar.js --mirar    → solo muestra cuántas gana el robot */
const fs = require('fs'), path = require('path');
const { NIVELES } = require('../js/nucleo/niveles.js');
const { partida } = require('../pruebas/robot.js');
const mirar = process.argv.includes('--mirar'), P = 200;
const q = (v, p) => v.sort((a, b) => a - b)[Math.min(v.length - 1, Math.floor(v.length * p))];
// Dentro de cada mundo se empieza fácil y se acaba apretando; cada mundo pide un poco más.
const meta = (n) => { const i = (n - 1) % 10, m = Math.floor((n - 1) / 10); return Math.max(0.5, 0.95 - i * 0.03 - m * 0.012 - (i === 9 ? 0.05 : 0)); };
const filas = [];
for (const nv of NIVELES) {
  const js = Array.from({ length: P }, (_, s) => partida(nv, s * 977 + nv.n * 13, 90));
  const usados = js.map((x) => (x.gana ? x.usados : 999));
  let movs = nv.movs;
  if (!mirar) movs = nv.n === 1 ? 25 : Math.max(15, Math.min(45, q(usados.slice(), meta(nv.n)) + 1));
  const ganadas = js.filter((x) => x.gana && x.usados <= movs);
  const pts = ganadas.map((x) => x.lluvia(movs - x.usados));
  const c = (x) => Math.round(x / 100) * 100;
  filas.push(`    ${nv.n}: [${movs}, ${c(q(pts, 0.35))}, ${c(q(pts, 0.72))}]`);
  console.log(`${String(nv.n).padStart(2)} ${nv.nombre.padEnd(24)} movs ${movs}  gana ${Math.round((ganadas.length / P) * 100)}%  típico ${q(usados, 0.5)}  ${JSON.stringify(nv.objetivos)}`);
}
if (!mirar) {
  const f = path.join(__dirname, '../js/nucleo/niveles.js'), s = fs.readFileSync(f, 'utf8');
  fs.writeFileSync(f, s.replace(/\/\*AJUSTE\*\/[\s\S]*?\/\*FIN\*\//, `/*AJUSTE*/\n  // nivel: [movimientos, puntos para 2 estrellas, puntos para 3]\n  const AJUSTE = {\n${filas.join(',\n')}\n  };\n  /*FIN*/`));
}
