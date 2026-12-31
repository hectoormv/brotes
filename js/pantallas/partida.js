/* BROTES · pantalla de juego: dibuja el tablero, anima los pasos del motor
   y gestiona objetivos, movimientos, potenciadores, victoria y derrota. */
(function () {
  'use strict';
  const B = window.BROTES;
  const { N, TIPOS, Tablero, fila, col, idx, vecinas } = B.motor;
  const { C, svg, rasterizar, g, capa } = B.papel;
  const E = B.escena, S = B.sonido, G = B.guardado;
  const $ = (s) => document.querySelector(s);
  const COLOR = ['#FFC93C', '#F5818A', '#BD97E6', '#6DBE6B', '#FFFFFF', '#7CC7EE'];

  let nivel, tab, movs, puntos, faltan, piezas, activa = false, ocupado = false, fin = false;
  // Cambia en cada intento: lo que quede a medias de un intento anterior se descarta.
  let intento = 0;
  let modo = null, sel = -1, arrastre = null, pista = null, inactivo = 0, t = 0, temblor = 0;
  let anims = [], parts = [], vuelos = [], efectos = [], rotulo = null;
  let L = { x: 0, y: 0, c: 40, w: 0, h: 0 };
  // Copia de lo que se ve: el motor va por delante de la animación.
  let ve = { tierra: [], sombra: [], viento: null, marea: 1, cambio: 0 };
  let fondo = null, placa = null, jardinera = null;

  const reducido = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const espera = (ms) => anima(ms, () => {});
  function anima(ms, f, retraso) {
    return new Promise((ok) => anims.push({ t: -(retraso || 0) / 1000, d: Math.max(0.001, ms / 1000), f, ok }));
  }
  const suave = (k) => 1 - (1 - k) ** 3;
  const rebote = (k) => { const s = 1.9; return 1 + (s + 1) * (k - 1) ** 3 + s * (k - 1) ** 2; };

  /* ---------- inicio ---------- */

  function empezar(n) {
    intento++;
    nivel = B.datos.NIVELES.find((x) => x.n === n);
    tab = new Tablero(Object.assign({}, nivel, { semilla: B.semilla }));
    movs = nivel.movs; puntos = 0; fin = false; ocupado = true; modo = null; sel = -1; pista = null; inactivo = 0;
    faltan = Object.assign({}, nivel.objetivos);
    anims = []; parts = []; vuelos = []; efectos = []; rotulo = null;
    piezas = new Map(); placa = null; fondo = null;
    tab.celdas.forEach((p, i) => p && piezas.set(p.id, Object.assign(nueva(p.id, p.tipo, p.esp, col(i), fila(i) - 9), { liana: p.liana, hielo: p.hielo })));
    ve = { tierra: tab.tierra.slice(), sombra: tab.sombra.map((x) => (x ? 1 : 0)), viento: null, marea: 1, cambio: 0 };
    verMundo();
    activa = true;
    pintarHUD(); medir();
  }
  /* Segunda parte del inicio: se llama con la cortina ya abierta, para que se vea entero. */
  async function arrancar() {
    const mio = intento;
    await espera(200);
    if (mio !== intento) return;
    await Promise.all(tab.celdas.map((p, i) => {
      if (!p) return null;
      const v = piezas.get(p.id), y1 = fila(i), y0 = v.y;
      return anima(680, (k) => { v.y = y0 + (y1 - y0) * suave(k); if (k === 1) v.aplasta = 0.24; }, (7 - fila(i)) * 75 + col(i) * 28);
    }));
    if (mio !== intento) return;
    rotular('¡A brotar!'); S.tocar('nace');
    await espera(700);
    if (mio !== intento) return;
    ocupado = false; consejoInicial();
  }
  const nueva = (id, tipo, esp, x, y) => ({ id, tipo, esp, x, y, esc: 1, rot: 0, alfa: 1, aplasta: 0, fase: Math.random() * 9, feliz: 0 });

  function consejoInicial() {
    if (nivel.n === 1 && !G.estado.vistos.arrastrar) {
      pista = tab.buscarMovimiento();
      B.paneles.aviso('Arrastra una pieza para juntar tres iguales.', 'tiesto', 6000);
      G.estado.vistos.arrastrar = 1; G.guardar();
      return;
    }
    const n = NOVEDAD.find(([k, si]) => si(nivel) && !G.estado.vistos[k]);
    if (!n) return;
    G.estado.vistos[n[0]] = 1; G.guardar();
    B.paneles.aviso(n[2], n[3], 6500);
  }

  // Se explica cada mecánica la primera vez que sale.
  const NOVEDAD = [
    ['huecos', (v) => v.huecos, 'Son islas: las piezas saltan los huecos al caer.', 'tiesto'],
    ['m-sombra', (v) => v.sombra, 'Junta piezas encima o al lado de la sombra. Si no la tocas, crece.', 'sombra'],
    ['marea', (v) => v.marea, 'Cuando sube la marea, las piezas flotan hacia arriba.', 'gota'],
    ['m-hielo', (v) => v.hielo, 'Combina al lado del hielo para sacar la semilla.', 'hielo1'],
    ['m-liana', (v) => v.lianas, 'Las piezas con lianas no se mueven: combínalas para soltarlas.', 'liana'],
    ['viento', (v) => v.viento, 'El viento empujará la fila de las flechas. ¡Aprovéchalo!', 'margarita'],
    ['tierra2', (v) => v.tierra && new Set(v.tierra).size < v.tierra.length, 'La tierra oscura está dura: riégala dos veces.', 'gota'],
    ['tierra', (v) => v.tierra, 'Junta piezas encima de la tierra seca para regarla.', 'gota']
  ];
  function verMundo() {
    ve.viento = nivel.viento ? { fila: tab.vientoFila, dir: tab.vientoDir } : null;
    const falta = (n) => n - (tab.turno % n), v = [];
    if (nivel.viento) v.push('viento en ' + falta(nivel.viento));
    if (nivel.marea) v.push((tab.gravedad > 0 ? 'sube en ' : 'baja en ') + falta(nivel.marea));
    ve.ya = nivel.viento && falta(nivel.viento) === 1;
    $('#p-nivel').textContent = 'Nivel ' + nivel.n + (v.length ? ' · ' + v.join(' · ') : '');
  }

  /* ---------- HUD ---------- */

  const nombreObj = { girasol: 'girasoles', rosa: 'rosas', tulipan: 'tulipanes', cactus: 'cactus', margarita: 'margaritas', gota: 'gotas', tierra: 'casillas de tierra seca', liana: 'lianas', semilla: 'semillas heladas', sombra: 'casillas con sombra' };
  const dibujoObj = (k) => (k === 'tierra' ? B.personajes.icono('tierra') : `<canvas data-p="${k}"></canvas>`);

  function pintarHUD() {
    $('#p-objetivos').innerHTML = Object.keys(nivel.objetivos).map((k) => `<div class="obj" data-k="${k}" role="img">${dibujoObj(k)}<b></b></div>`).join('');
    B.paneles.hidratar($('#p-objetivos'));
    const max = nivel.estrellas[2] * 1.12;
    $('#p-marcas').innerHTML = nivel.estrellas.map((e, i) => `<i style="left:${i ? (e / max) * 100 : 4}%">${B.personajes.icono('estrellaNo')}</i>`).join('');
    actualizarHUD(); bandeja();
  }
  function actualizarHUD() {
    $('#p-movs').textContent = movs;
    $('#p-movs').parentElement.classList.toggle('pocos', movs <= 5 && !fin);
    $('#p-puntos').textContent = puntos.toLocaleString('es-ES');
    $('#p-barra').style.width = Math.min(100, (puntos / (nivel.estrellas[2] * 1.12)) * 100) + '%';
    const ganadas = estrellas();
    document.querySelectorAll('#p-marcas i').forEach((m, i) => {
      const si = puntos > 0 && i < ganadas;
      if (si !== m.classList.contains('si')) { m.classList.toggle('si', si); m.innerHTML = B.personajes.icono(si ? 'estrella' : 'estrellaNo'); if (si) S.tocar('estrella', i); }
    });
    for (const k in nivel.objetivos) verObjetivo(k, faltan[k]);
    const quedan = Object.values(faltan).reduce((a, b) => a + b, 0);
    $('#p-progreso').textContent = quedan ? `${quedan === 1 ? 'Falta' : 'Faltan'} ${quedan}` : '¡Hecho!';
  }
  function verObjetivo(k, n) {
    const o = document.querySelector(`.obj[data-k="${k}"]`);
    if (!o) return;
    const enVuelo = vuelos.filter((v) => v.k === k).length;
    const visto = n + enVuelo;
    o.querySelector('b').innerHTML = visto > 0 ? visto : B.personajes.icono('hecho');
    o.setAttribute('aria-label', visto > 0 ? `Faltan ${visto} ${nombreObj[k]}` : `${nombreObj[k]}: completado`);
  }
  const estrellas = () => nivel.estrellas.filter((e) => puntos >= e).length;

  const POT = [['martillo', 'Martillo'], ['bomba', 'Bomba de polen'], ['regadera', 'Regadera explosiva'], ['arcoiris', 'Flor arcoíris']];
  const AYUDA = {
    martillo: 'Toca una pieza para quitarla.', bomba: 'Toca una casilla: limpia 3 × 3.',
    regadera: 'Toca una casilla: riega su fila y su columna.', arcoiris: 'Toca una pieza: se recogen todas las iguales.'
  };
  function bandeja() {
    const b = $('#p-bandeja');
    b.innerHTML = POT.map(([k, n]) => `<button class="pot${modo === k ? ' activo' : ''}" data-k="${k}" aria-label="${n}, tienes ${G.estado.potenciadores[k]}" aria-pressed="${modo === k}"><canvas data-p="${k}"></canvas><b>${G.estado.potenciadores[k] || '+'}</b></button>`).join('');
    B.paneles.hidratar(b);
    b.querySelectorAll('.pot').forEach((x) => (x.onclick = () => elegirPot(x.dataset.k)));
  }
  function elegirPot(k) {
    if (ocupado || fin) return;
    S.tocar('toque');
    if (!G.estado.potenciadores[k]) return B.paneles.comprarPot(k, bandeja);
    modo = modo === k ? null : k; sel = -1; pista = null;
    bandeja();
    if (modo) B.paneles.aviso(AYUDA[k], k, 0); else B.paneles.quitarAviso();
  }

  /* ---------- entrada ---------- */

  function celdaEn(px, py) {
    const c = Math.floor((px - L.x) / L.c), f = Math.floor((py - L.y) / L.c);
    return c >= 0 && c < N && f >= 0 && f < N ? idx(f, c) : -1;
  }
  function abajo(x, y) {
    inactivo = 0;
    if (!activa || ocupado || fin) return;
    const i = celdaEn(x, y);
    if (i < 0 || !tab.celdas[i]) { sel = -1; return; }
    if (modo) return usarPot(i);
    if (!tab.movible(i)) { sel = -1; return sacudir(i); }
    if (sel >= 0 && vecinas(sel, i)) { const a = sel; sel = -1; return intentar(a, i); }
    arrastre = { i, x, y };
    sel = i; pista = null;
    piezas.get(tab.celdas[i].id).feliz = 0.7;
    S.tocar('toque');
  }
  function mueve(x, y) {
    if (!arrastre || ocupado) return;
    const dx = x - arrastre.x, dy = y - arrastre.y, u = L.c * 0.36;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < u) return;
    const i = arrastre.i, h = Math.abs(dx) > Math.abs(dy), d = h ? Math.sign(dx) : Math.sign(dy);
    arrastre = null; sel = -1;
    const c = col(i) + (h ? d : 0), f = fila(i) + (h ? 0 : d);
    if (c < 0 || c >= N || f < 0 || f >= N) return;
    intentar(i, idx(f, c));
  }
  function arriba() {
    if (!arrastre) return;
    const i = arrastre.i; arrastre = null;
    if (!ocupado && tab.celdas[i].esp) { sel = -1; jugar(tab.activar(i), true); }
  }

  // La pieza está sujeta: tiembla para explicarlo.
  function sacudir(i) {
    const p = tab.celdas[i], v = p && piezas.get(p.id);
    if (!v) return;
    S.tocar('malo'); S.vibrar(15);
    const x = col(i);
    anima(260, (k) => (v.x = x + Math.sin(k * 25) * 0.07 * (1 - k)));
  }

  /* ---------- jugadas ---------- */

  async function intentar(a, b) {
    if (ocupado) return;
    if (!tab.movible(a) || !tab.movible(b)) return sacudir(tab.movible(a) ? b : a);
    ocupado = true; pista = null; B.paneles.quitarAviso();
    const va = piezas.get(tab.celdas[a].id), vb = piezas.get(tab.celdas[b].id);
    const r = tab.mover(a, b);
    const mio = intento;
    const cruzar = (ida) => anima(230, (k) => {
      const q = ida ? suave(k) : 1 - suave(k);
      va.x = col(a) + (col(b) - col(a)) * q; va.y = fila(a) + (fila(b) - fila(a)) * q;
      vb.x = col(b) + (col(a) - col(b)) * q; vb.y = fila(b) + (fila(a) - fila(b)) * q;
      va.esc = 1 + Math.sin(k * 3.14) * 0.14; vb.esc = 1 - Math.sin(k * 3.14) * 0.1;
    });
    S.tocar('mover');
    await cruzar(true);
    if (mio !== intento) return;
    if (!r.valido) { S.tocar('malo'); S.vibrar(18); await espera(70); await cruzar(false); ocupado = false; return; }
    jugar(r, true);
  }
  function usarPot(i) {
    if (!tab.celdas[i]) return;
    const k = modo;
    modo = null; ocupado = true;
    G.estado.potenciadores[k]--; G.guardar();
    bandeja(); B.paneles.quitarAviso();
    jugar(tab.usar(k, i), false);
  }

  function contar(pasos) {
    // El resultado se decide ya; la animación solo lo cuenta.
    for (const p of pasos) {
      if (p.tipo === 'sombra' && faltan.sombra !== undefined) faltan.sombra++;
      if (p.tipo !== 'eliminar') continue;
      p.vuelan = {};
      for (const q of p.quitar) {
        const k = q.semilla ? 'semilla' : TIPOS[q.tipo];
        if (k && faltan[k] > 0) { faltan[k]--; p.vuelan[q.id] = k; }
        G.estado.total.piezas++;
      }
      if (faltan.tierra) { p.tierra = Math.min(faltan.tierra, p.riega.length); faltan.tierra -= p.tierra; }
      if (faltan.liana) faltan.liana = Math.max(0, faltan.liana - p.suelta.length);
      if (faltan.sombra) faltan.sombra = Math.max(0, faltan.sombra - p.luz.length);
    }
  }
  const completo = () => Object.values(faltan).every((x) => x <= 0);

  async function jugar(r, gasta) {
    ocupado = true;
    if (gasta) movs--;
    contar(r.pasos);
    // El mundo responde después de cada movimiento, salvo si ya has ganado.
    if (gasta && !completo()) { const m = tab.finTurno(); contar(m); r.pasos.push(...m); }
    $('#p-movs').textContent = movs;
    const mio = intento;
    for (const p of r.pasos) { await animarPaso(p); if (mio !== intento) return; }
    while (vuelos.length) { await espera(60); if (mio !== intento) return; }
    actualizarHUD(); verMundo();
    if (completo()) return ganar();
    if (movs <= 0) return perder();
    if (rotulo) { await finRotulo(); if (mio !== intento) return; }
    ocupado = false; inactivo = 0;
    if (movs === 5) B.paneles.aviso('Quedan 5 movimientos.', 'tiesto', 2600);
  }

  const ROTULOS = [null, null, '¡Brotan!', '¡Qué ramo!', '¡Florecida!', '¡Primavera!'];

  async function animarPaso(p) {
    if (p.tipo === 'reorganizar') {
      await finRotulo(); rotular('¡A remover la tierra!'); await espera(450);
      await Promise.all(p.mueve.map((m) => {
        const v = piezas.get(m.id), x0 = v.x, y0 = v.y;
        return anima(950, (k) => { const q = suave(k), l = Math.sin(k * 3.14); v.x = x0 + (col(m.a) - x0) * q + (3.5 - x0) * l * 0.4; v.y = y0 + (fila(m.a) - y0) * q + (3.5 - y0) * l * 0.4; v.rot = l * 0.6; });
      }));
      return;
    }
    if (p.tipo === 'sombra') {
      S.tocar('sombra');
      await anima(650, (k) => (ve.sombra[p.i] = k));
      actualizarSuave();
      return;
    }
    if (p.tipo === 'marea') {
      await finRotulo();
      ve.marea = p.gravedad; S.tocar('regadera');
      rotular(p.gravedad < 0 ? '¡Sube la marea!' : 'Baja la marea');
      await anima(1300, (k) => (ve.cambio = k)); ve.cambio = 0;
      return;
    }
    if (p.tipo === 'viento') {
      await finRotulo();
      S.tocar('viento'); rotular('¡Viento!');
      efectos.push({ clase: 'viento', y: p.fila, dir: p.dir, x: 0, t: 0, d: 1.5 });
      await espera(450);
      await Promise.all(p.mueve.map((m) => {
        const v = piezas.get(m.id), x0 = col(m.de), x1 = col(m.a), vuelta = Math.sign(x1 - x0) !== p.dir;
        return anima(800, (k) => {
          const q = suave(k);
          // La que sale por un lado entra por el otro.
          if (vuelta) v.x = q < 0.5 ? x0 + p.dir * q * 2.4 : x1 - p.dir * (1 - q) * 2.4; else v.x = x0 + (x1 - x0) * q;
          v.rot = Math.sin(k * 3.14) * 0.25 * p.dir;
        });
      }));
      return;
    }
    if (p.tipo === 'renovar') {
      await finRotulo(); rotular('¡Semillas nuevas!');
      piezas.clear();
      await Promise.all(p.piezas.map((q) => { const v = Object.assign(nueva(q.id, q.tipo, q.esp, col(q.a), fila(q.a)), { liana: q.liana, hielo: q.hielo }); v.esc = 0; piezas.set(q.id, v); return anima(450, (k) => (v.esc = rebote(k)), q.a * 14); }));
      return;
    }
    if (p.tipo === 'convertir') {
      S.tocar('arcoiris');
      await Promise.all(p.celdas.map((q, i) => anima(340, (k) => {
        const v = piezas.get(q.id);
        if (k > 0.5 && !v.esp) { v.esp = q.esp; petalos(col(q.i), fila(q.i), COLOR[q.antes], 4); }
        v.esc = k < 0.5 ? 1 - k * 1.7 : rebote((k - 0.5) * 2);
      }, i * 90)));
      await espera(300);
      return;
    }

    if (p.cascada > 1) await finRotulo();
    // Eliminar: primero las ondas de los potenciadores.
    const retraso = {};
    let maxR = 0;
    for (const e of p.efectos) {
      const base = e.onda * 280;
      anima(1, () => {}, base).then(() => explosion(e));
      for (const c of e.celdas) {
        const d = e.esp === 'regadera' || e.esp === 'tormenta' ? (Math.abs(fila(c) - fila(e.i)) + Math.abs(col(c) - col(e.i))) * 50 : e.esp === 'arcoiris' ? 420 + ((c * 37) % 9) * 45 : e.esp === 'martillo' ? 300 : 110;
        const v = base + d;
        if (retraso[c] === undefined || v < retraso[c]) retraso[c] = v;
        maxR = Math.max(maxR, v);
      }
    }
    if (!p.efectos.length) { S.tocar('brote', p.cascada); S.vibrar(12); }
    if (p.cascada > 1) rotular(ROTULOS[Math.min(5, p.cascada)], p.cascada);

    const antes = puntos, suma = p.puntos;
    puntos += suma;
    anima(650, (k) => ($('#p-puntos').textContent = Math.round(antes + suma * k).toLocaleString('es-ES')));
    // Cifra ganada, sobre el centro de lo eliminado.
    if (p.quitar.length) {
      const mx = p.quitar.reduce((s, q) => s + col(q.i), 0) / p.quitar.length, my = p.quitar.reduce((s, q) => s + fila(q.i), 0) / p.quitar.length;
      efectos.push({ clase: 'cifra', x: mx, y: my, texto: '+' + suma, t: 0, d: 1.3 });
    }

    await Promise.all(p.quitar.map((q) => {
      const v = piezas.get(q.id);
      if (!v) return null;
      v.feliz = 1;
      // Primero sonríen, luego se recogen.
      return anima(430, (k) => {
        v.esc = k < 0.5 ? 1 + Math.sin(k * 3.14) * 0.2 : Math.max(0, 1.2 * (1 - (k - 0.5) / 0.5));
        v.rot = Math.max(0, k - 0.4) * 0.6 * (v.id % 2 ? 1 : -1);
        if (k === 1) {
          piezas.delete(q.id);
          if (q.tipo >= 0 || q.semilla) petalos(col(q.i), fila(q.i), q.semilla ? '#CDECF8' : COLOR[q.tipo], p.quitar.length > 20 ? 3 : 6);
          if (p.vuelan[q.id]) volar(p.vuelan[q.id], q.i);
        }
      }, retraso[q.i] || 0);
    }));
    for (const q of p.suelta) {
      const v = piezas.get(q.id);
      if (v) { v.liana = false; v.aplasta = 0.2; }
      petalos(col(q.i), fila(q.i), '#5FA35E', 8);
      if (nivel.objetivos.liana) volar('liana', q.i);
    }
    for (const q of p.golpes) { const v = piezas.get(q.id); if (v) { v.hielo = q.hielo; v.aplasta = 0.2; } petalos(col(q.i), fila(q.i), '#CDECF8', 6); }
    if (p.golpes.length || p.quitar.some((q) => q.semilla)) S.tocar('hielo');
    for (const i of p.luz) { anima(500, (k) => (ve.sombra[i] = 1 - k)); if (p.luz.length < 9 || i % 2) volar('sombra', i); }
    if (p.riega.length) { placa = null; p.riega.forEach((i) => ve.tierra[i]--); p.riega.forEach((i, k) => { gotas(col(i), fila(i)); if (p.tierra && k < p.tierra) volar('tierra', i); }); }
    actualizarSuave();

    const nacen = [];
    for (const n of p.nacen) {
      const v = nueva(n.id, -1, n.esp, col(n.i), fila(n.i)); v.esc = 0;
      piezas.set(n.id, v);
      nacen.push(anima(480, (k) => (v.esc = rebote(k))));
      S.tocar('nace');
      explicar(n.esp);
    }
    await Promise.all(nacen);
    await espera(60);
    const caida = (v, x, y0, y1) => {
      const d = y1 - y0;
      return anima(140 + Math.sqrt(Math.abs(d)) * 185, (k) => { v.x = x; v.y = y0 + d * k * k; if (k === 1) v.aplasta = 0.2; });
    };
    const ts = [];
    for (const c of p.caen) { const v = piezas.get(c.id); ts.push(caida(v, col(c.a), v.y, fila(c.a))); }
    for (const n of p.nuevas) { const v = nueva(n.id, n.tipo, null, col(n.a), n.desdeFila); piezas.set(n.id, v); ts.push(caida(v, col(n.a), n.desdeFila, fila(n.a))); }
    await Promise.all(ts);
    await espera(210); // que asienten antes de la siguiente cascada
  }
  const actualizarSuave = () => { const m = $('#p-puntos').textContent; actualizarHUD(); $('#p-puntos').textContent = m; };

  const EXPLICA = {
    regadera: '¡Una regadera! Tócala o muévela: riega su fila y su columna.',
    bomba: '¡Una bomba de polen! Tócala o muévela: limpia 3 × 3.',
    arcoiris: '¡Una flor arcoíris! Cámbiala por una pieza y recoge todas las iguales.'
  };
  function explicar(k) {
    if (G.estado.vistos[k]) return;
    G.estado.vistos[k] = 1; G.guardar();
    B.paneles.aviso(EXPLICA[k], k, 5200);
  }

  function explosion(e) {
    S.tocar({ superbomba: 'bomba', tormenta: 'regadera', todo: 'arcoiris' }[e.esp] || e.esp);
    S.vibrar(e.esp === 'martillo' ? 20 : 35);
    efectos.push({ clase: e.esp, x: col(e.i), y: fila(e.i), celdas: e.celdas, t: 0, d: e.esp === 'arcoiris' || e.esp === 'todo' ? 1.2 : 0.85 });
    if (!reducido && e.esp !== 'martillo') temblor = Math.max(temblor, e.esp === 'regadera' ? 0.35 : 0.7);
  }
  function petalos(x, y, color, n) {
    if (parts.length > 260) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, v = 1.5 + Math.random() * 4.5;
      parts.push({ x: x + 0.5, y: y + 0.5, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2.5, t: 0, d: 0.75 + Math.random() * 0.55, r: 0.09 + Math.random() * 0.1, g: a, vg: (Math.random() - 0.5) * 12, c: color });
    }
  }
  const gotas = (x, y) => petalos(x, y, '#7CC7EE', 6);
  function volar(k, i) {
    const o = document.querySelector(`.obj[data-k="${k}"]`);
    if (!o) return;
    const r = o.getBoundingClientRect(), x0 = L.x + (col(i) + 0.5) * L.c, y0 = L.y + (fila(i) + 0.5) * L.c;
    const v = { k, x: x0, y: y0, e: 1 };
    vuelos.push(v);
    const lado = (Math.random() - 0.5) * L.c * 4, x1 = r.left + r.width * 0.35, y1 = r.top + r.height / 2;
    anima(780 + Math.random() * 220, (q) => {
      const z = q * q * (3 - 2 * q);
      v.x = x0 + (x1 - x0) * z + Math.sin(q * 3.14) * lado; v.y = y0 + (y1 - y0) * z + Math.sin(q * 3.14) * L.c * 0.7; v.e = 1 - q * 0.45;
    }, Math.random() * 90).then(() => {
      vuelos.splice(vuelos.indexOf(v), 1);
      verObjetivo(k, faltan[k]); S.tocar('objetivo');
      o.classList.remove('late'); void o.offsetWidth; o.classList.add('late');
    });
  }
  const ROTULO = 1.35;
  const rotular = (texto, n) => (rotulo = { texto, t: 0, n: n || 1 });
  // Un cartel nunca tapa a otro a medias.
  const finRotulo = async () => { if (rotulo) await espera(Math.max(0, ROTULO - rotulo.t) * 1000); };
  // Espera a que no quede nada moviéndose: pétalos, brillos, vuelos y carteles.
  async function calma() {
    const mio = intento;
    while (mio === intento && (rotulo || vuelos.length || efectos.length || parts.length)) await espera(60);
  }

  /* ---------- final ---------- */

  async function ganar() {
    fin = true; pista = null; B.paneles.quitarAviso();
    const sobran = movs, mio = intento;
    const pasos = tab.lluviaFinal(Math.min(movs, 10));
    // Se guarda antes de la animación: cerrar el juego ahora no pierde el premio.
    const total = puntos + pasos.reduce((s, p) => s + (p.puntos || 0), 0);
    const est = nivel.estrellas.filter((e) => total >= e).length;
    const res = G.premiar(nivel.n, est, total, sobran);
    contar(pasos);
    await calma();
    if (mio !== intento) return;
    rotular('¡Conseguido!', 3); S.tocar('victoria');
    for (const v of piezas.values()) v.feliz = 3;
    await espera(1700);
    if (mio !== intento) return;
    movs = 0; $('#p-movs').textContent = 0;
    for (const p of pasos) { await animarPaso(p); if (mio !== intento) return; }
    actualizarHUD();
    await calma();
    await espera(500);
    if (mio !== intento) return;
    B.paneles.victoria({ nivel, estrellas: est, puntos: total, premio: res.premio, record: res.record && !res.primera, primera: res.primera, mundo: res.mundo });
  }
  async function perder() {
    const mio = intento;
    fin = true;
    await calma();
    if (mio !== intento) return;
    S.tocar('derrota'); rotular('Sin movimientos');
    await calma();
    await espera(250);
    if (mio !== intento) return;
    B.paneles.derrota({ nivel, faltan, nombreObj, dibujoObj, seguir: () => { fin = false; ocupado = false; movs += 5; actualizarHUD(); } });
  }
  // Anula el intento en curso (reiniciar, salir): ya no puede ganar ni perder.
  function anular() { intento++; ocupado = true; fin = true; B.paneles.quitarAviso(); }
  function salir() { anular(); activa = false; fin = true; anims = []; vuelos = []; modo = null; }

  /* ---------- medidas y capas fijas ---------- */

  function medir() {
    if (!activa) return;
    const W = innerWidth, H = innerHeight;
    const arribaH = $('#p-cabeza').getBoundingClientRect().bottom + 10;
    const abajoH = Math.max(104, Math.min(150, H * 0.155)) + 14;
    const lado = Math.floor(Math.min(W - 26, H - arribaH - abajoH - 10, 660));
    const c = Math.floor(lado / N);
    L = { c, w: c * N, h: c * N, x: Math.round((W - c * N) / 2), y: 0, W, H };
    L.y = Math.round(arribaH + Math.max(6, (H - arribaH - abajoH - c * N) * 0.55));
    L.pieY = L.y + L.h + 5;
    L.pieH = H - L.pieY;
    const b = $('#p-bandeja');
    b.style.top = L.pieY + 44 + Math.max(0, (L.pieH - 44 - 76) * 0.42) + 'px';
    b.style.width = Math.min(W - 24, L.w * 0.94) + 'px';
    placa = null; jardinera = null; fondo = null;
    E.medir(W, H);
    prepararJardinera();
  }

  let pidiendo = 0, conJardinera = Promise.resolve();
  function prepararJardinera() {
    const w = Math.min(L.W + 30, L.w * 1.17), h = Math.max(130, L.pieH + 40), n = ++pidiendo, dpr = Math.min(devicePixelRatio || 1, 2);
    const k = 1000 / w, H = h * k, r = B.motor.azar(5);
    let raices = '', terrones = '', hierba = '';
    for (let i = 0; i < 9; i++) { const x = 560 + i * 34; let y = 74, d = `M${x} 60`, xx = x; for (let j = 0; j < 3 + (i % 3); j++) { xx += (r() - 0.45) * 54; y += 24 + r() * 18; d += `Q${xx - 14 + r() * 28} ${y - 14} ${xx} ${y}`; } raices += `<path d="${d}" stroke="#5B3E2B" stroke-width="${9 - (i % 3) * 2}" fill="none" stroke-linecap="round"/>`; }
    for (let i = 0; i < 30; i++) terrones += g(30 + i * 32.4, 44 + r() * 8, 1, 0, B.papel.ondas(22 + r() * 10, 7, 0.12, [C.tierra, C.tierraHonda, '#7C5540'][i % 3], r()));
    for (let i = 0; i < 16; i++) hierba += g(40 + i * 62 + r() * 20, 44, 0.9 + r() * 0.5, 0, [-24, 0, 22].map((a) => g(0, 0, 1, a + r() * 10, B.papel.hoja(36, 6, C.hojaClara, C.hoja))).join(''));
    const cuerpo = capa(terrones) + capa(hierba) +
      capa(`<path d="M44 92H956L920 ${H + 30}H80Z" fill="#A9CBA6"/>`) + `<path d="M56 128H944L938 146H62Z" fill="#8DB48D"/>` +
      capa(`<rect x="14" y="58" width="972" height="54" rx="16" fill="#C6DFBF"/>`) + `<rect x="30" y="66" width="940" height="8" rx="4" fill="#E2F0DB"/>` + capa(raices);
    conJardinera = rasterizar(svg(1000, Math.round(H), cuerpo, { borde: 5, sombra: 6, capa: 2.4, grano: 0.3 }), w * dpr, h * dpr).then((cv) => { if (n === pidiendo) jardinera = { cv, w, h }; });
  }

  function hacerPlaca() {
    const d = Math.min(devicePixelRatio || 1, 2), m = 22, cv = document.createElement('canvas');
    cv.width = (L.w + m * 2) * d; cv.height = (L.h + m * 2) * d;
    const x = cv.getContext('2d'); x.scale(d, d); x.translate(m, m);
    const [marco, clara, oscura] = B.arteMundos.TABLERO[nivel.mundo];
    const caja = (a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
    x.save(); x.shadowColor = 'rgba(20,45,30,.45)'; x.shadowBlur = 16; x.shadowOffsetY = 6; x.fillStyle = C.crema; caja(-12, -12, L.w + 24, L.h + 24, 20); x.fill(); x.restore();
    x.fillStyle = marco; caja(-8, -8, L.w + 16, L.h + 16, 16); x.fill();
    x.save(); caja(0, 0, L.w, L.h, 9); x.clip();
    for (let i = 0; i < N * N; i++) {
      const cx = col(i) * L.c, cy = fila(i) * L.c, par = (fila(i) + col(i)) % 2;
      x.fillStyle = par ? oscura : clara; x.fillRect(cx, cy, L.c, L.c);
      if (tab.hueco[i]) {
        const c = L.c;
        x.fillStyle = '#8FC1E3'; x.fillRect(cx - 0.5, cy - 0.5, c + 1, c + 1);
        x.fillStyle = '#fff'; x.beginPath(); for (const q of [[0.3, 0.6, 0.15], [0.5, 0.5, 0.2], [0.7, 0.6, 0.15]]) { x.moveTo(cx + q[0] * c, cy + q[1] * c); x.arc(cx + q[0] * c, cy + q[1] * c, q[2] * c, 0, 7); } x.fill();
        continue;
      }
      if (ve.tierra[i]) {
        const c = L.c, dura = ve.tierra[i] > 1;
        x.fillStyle = dura ? (par ? '#94694A' : '#A07452') : par ? '#BE9A70' : '#CCAA80'; x.fillRect(cx, cy, c, c);
        x.strokeStyle = dura ? '#694630' : '#94714C'; x.lineWidth = Math.max(1.4, c * 0.035); x.lineCap = x.lineJoin = 'round'; x.beginPath();
        const v = i % 2 ? 1 : -1, ox = cx + c / 2, oy = cy + c / 2;
        [[0, -0.5, 0.12, -0.2, -0.16, 0.06], [-0.16, 0.06, -0.5, 0.16], [-0.16, 0.06, 0.06, 0.3, 0, 0.5], [0.12, -0.2, 0.5, -0.12]].forEach((q) => { x.moveTo(ox + q[0] * c * v, oy + q[1] * c); for (let j = 2; j < q.length; j += 2) x.lineTo(ox + q[j] * c * v, oy + q[j + 1] * c); });
        x.stroke();
      }
    }
    x.shadowColor = 'rgba(30,60,40,.5)'; x.shadowBlur = 9; x.shadowOffsetY = 3; x.strokeStyle = marco; x.lineWidth = 6; caja(-3, -3, L.w + 6, L.h + 6, 11); x.stroke();
    x.restore();
    placa = { cv, m };
  }

  // El invernadero real del jugador (mundo 1) o el paisaje del mundo, desenfocados.
  function hacerFondo() {
    const k = 0.22, a = document.createElement('canvas'); a.width = Math.ceil(L.W * k); a.height = Math.ceil(L.H * k);
    const x = a.getContext('2d'), guardaX = E.cam.x;
    const mundo = B.arteMundos.pintar(nivel.mundo, x, a.width, a.height);
    if (!mundo) {
      E.cam.x = 0; E.medir(a.width, a.height);
      E.dibujar(x, 0, { sinHabitantes: true, sinPrimerPlano: true });
      E.cam.x = guardaX; E.medir(L.W, L.H);
    }
    const b = document.createElement('canvas'); b.width = a.width; b.height = a.height;
    const y = b.getContext('2d'); y.filter = mundo ? 'blur(1.1px)' : 'blur(2.6px) saturate(1.05)'; y.drawImage(a, 0, 0);
    fondo = b;
  }

  /* ---------- dibujo ---------- */

  function sprite(v) {
    if (v.hielo) return E.img[`p:hielo${Math.min(2, v.hielo)}:normal`];
    if (v.esp) return E.img[`p:${v.esp}:normal`];
    const id = TIPOS[v.tipo], e = v.feliz > 0 ? 'feliz' : (t + v.fase) % 5.3 < 0.13 ? 'parpadeo' : 'normal';
    return E.img[`p:${id}:${e}`];
  }

  function dibujar(ctx, dt) {
    t += dt;
    for (let i = anims.length - 1; i >= 0; i--) {
      const a = anims[i]; a.t += dt;
      if (a.t < 0) continue;
      const k = Math.min(1, a.t / a.d); a.f(k);
      if (k === 1) { const j = anims.indexOf(a); if (j >= 0) anims.splice(j, 1); a.ok(); }
    }
    if (!activa && !tab) return;
    if (!fondo) hacerFondo();
    if (!placa) hacerPlaca();
    const c = L.c;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(fondo, -4, -4, L.W + 8, L.H + 8);
    ctx.fillStyle = 'rgba(214,232,206,.2)'; ctx.fillRect(0, 0, L.W, L.H);

    ctx.save();
    if (temblor > 0) { temblor = Math.max(0, temblor - dt * 2.4); ctx.translate((Math.random() - 0.5) * temblor * 9, (Math.random() - 0.5) * temblor * 9); }
    ctx.drawImage(placa.cv, L.x - placa.m, L.y - placa.m, L.w + placa.m * 2, L.h + placa.m * 2);
    if (jardinera) ctx.drawImage(jardinera.cv, (L.W - jardinera.w) / 2, L.pieY - 13, jardinera.w, jardinera.h);

    // Pista tras unos segundos sin tocar.
    if (!ocupado && !modo && !fin) { inactivo += dt; if (inactivo > 6 && !pista) pista = tab.buscarMovimiento(); }

    ctx.save();
    ctx.beginPath(); ctx.rect(L.x, L.y - 2, L.w, L.h + 4); ctx.clip();
    ctx.translate(L.x, L.y);
    if (sel >= 0) { ctx.fillStyle = 'rgba(255,250,225,.75)'; ctx.beginPath(); ctx.roundRect(col(sel) * c + 2, fila(sel) * c + 2, c - 4, c - 4, c * 0.2); ctx.fill(); }
    if (modo) { ctx.fillStyle = `rgba(255,245,200,${0.18 + Math.sin(t * 5) * 0.1})`; ctx.fillRect(0, 0, L.w, L.h); }
    const idsPista = pista ? new Set(pista.celdas.map((i) => tab.celdas[i].id)) : null;
    if (ve.viento && !fin) flechas(ctx, c);
    for (const v of piezas.values()) {
      if (v.y < -1.2 || v.y > 8.2 || v.esc <= 0.01) continue;
      const s = sprite(v);
      if (!s) continue;
      if (v.feliz > 0) v.feliz -= dt;
      if (v.aplasta > 0) v.aplasta = Math.max(0, v.aplasta - dt);
      let sx = v.esc, sy = v.esc, rot = v.rot, dy = 0;
      if (v.aplasta > 0) { const q = Math.sin((v.aplasta / 0.2) * 3.14) * 0.13; sx *= 1 + q; sy *= 1 - q; }
      if (v.esp) { const q = Math.sin(t * 4 + v.fase) * 0.035; sx *= 1 + q; sy *= 1 + q; if (v.esp === 'arcoiris') rot += Math.sin(t * 1.5) * 0.14; }
      else { rot += Math.sin(t * 1.4 + v.fase) * 0.022; }
      if (idsPista && idsPista.has(v.id)) { dy = -Math.abs(Math.sin(t * 5)) * 0.11; v.feliz = 0.1; }
      const tam = c * 1.03;
      ctx.save();
      ctx.translate((v.x + 0.5) * c, (v.y + 0.98 + dy) * c);
      ctx.rotate(rot); ctx.scale(sx, sy);
      if (v.esc !== 1 && v.esc < 1) ctx.translate(0, (-(1 - v.esc) * c * 0.5) / Math.max(0.05, v.esc));
      ctx.drawImage(s, (-tam * 1.04) / 2, -tam * 0.965, tam * 1.04, tam);
      if (v.liana) ctx.drawImage(E.img['p:liana:normal'], (-tam * 1.04) / 2, -tam * 0.965, tam * 1.04, tam);
      ctx.restore();
    }
    oscuridad(ctx, c); agua(ctx, c);
    ctx.restore();

    for (let i = efectos.length - 1; i >= 0; i--) { const e = efectos[i]; e.t += dt; if (e.t >= e.d) efectos.splice(i, 1); else if (e.clase !== 'cifra') efecto(ctx, e, e.t / e.d); }
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.t += dt;
      if (p.t >= p.d) { parts.splice(i, 1); continue; }
      p.vy += 9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.g += p.vg * dt;
      E.petalo(ctx, L.x + p.x * c, L.y + p.y * c, p.r * c, p.g, p.c, 1 - p.t / p.d);
    }
    for (const e of efectos) if (e.clase === 'cifra') efecto(ctx, e, e.t / e.d);
    ctx.restore();

    if (rotulo) {
      rotulo.t += dt;
      const k = rotulo.t / ROTULO;
      if (k >= 1) rotulo = null;
      else {
        const s = Math.min(L.w * 0.13, 62) * (0.9 + Math.min(4, rotulo.n) * 0.05) * (k < 0.3 ? rebote(k / 0.3) : 1);
        ctx.save(); ctx.globalAlpha = k > 0.8 ? (1 - k) * 5 : 1; ctx.translate(L.W / 2, L.y + L.h * 0.42 - k * 26); ctx.rotate(-0.05);
        ctx.font = `800 ${s}px Grandstander, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
        const an = ctx.measureText(rotulo.texto).width; if (an > L.w * 0.94) ctx.scale((L.w * 0.94) / an, (L.w * 0.94) / an);
        ctx.strokeStyle = 'rgba(30,60,42,.35)'; ctx.lineWidth = s * 0.3; ctx.strokeText(rotulo.texto, 0, s * 0.09);
        ctx.strokeStyle = C.crema; ctx.lineWidth = s * 0.27; ctx.strokeText(rotulo.texto, 0, 0);
        ctx.fillStyle = ['#2F5F49', '#2F5F49', '#C93F55', '#C93F55', '#7449AB', '#D9730D'][Math.min(5, rotulo.n)]; ctx.fillText(rotulo.texto, 0, 0); ctx.restore();
      }
    }
  }

  // Fila que se llevará el viento, con flechas que corren en su dirección.
  function flechas(ctx, c) {
    const { fila: f, dir } = ve.viento, a = ve.ya ? 0.95 : 0.6;
    ctx.save(); ctx.fillStyle = `rgba(255,255,255,${a * 0.6})`; ctx.fillRect(0, f * c, L.w, c);
    ctx.strokeStyle = `rgba(47,95,73,${a})`; ctx.lineWidth = c * 0.07; ctx.lineCap = ctx.lineJoin = 'round';
    for (let i = 0; i < 4; i++) {
      const x = ((((i * 2 + dir * t * (ve.ya ? 1.6 : 0.5)) % 8) + 8) % 8) * c, y = (f + 0.5) * c, r = c * 0.17;
      ctx.beginPath(); ctx.moveTo(x - dir * r, y - r); ctx.lineTo(x, y); ctx.lineTo(x - dir * r, y + r); ctx.stroke();
    }
    ctx.restore();
  }
  function oscuridad(ctx, c) {
    for (let i = 0; i < 64; i++) {
      const s = ve.sombra[i];
      if (!s) continue;
      const x = col(i) * c, y = fila(i) * c;
      ctx.fillStyle = `rgba(38,32,82,${0.52 * s})`; ctx.fillRect(x, y, c, c);
      ctx.fillStyle = `rgba(190,180,255,${s * (0.35 + 0.3 * Math.sin(t * 2 + i))})`;
      ctx.beginPath(); ctx.arc(x + c * (0.2 + ((i * 37) % 7) * 0.1), y + c * 0.16, c * 0.035, 0, 7); ctx.arc(x + c * (0.85 - ((i * 13) % 5) * 0.1), y + c * 0.86, c * 0.028, 0, 7); ctx.fill();
    }
  }
  function agua(ctx, c) {
    const nivelAgua = ve.cambio ? (ve.marea < 0 ? ve.cambio : 1 - ve.cambio) : ve.marea < 0 ? 1 : 0;
    if (!nivelAgua) return;
    const y0 = L.h * (1 - nivelAgua * 1.03);
    ctx.fillStyle = 'rgba(74,172,214,.26)'; ctx.beginPath(); ctx.moveTo(0, L.h);
    for (let i = 0; i <= 16; i++) ctx.lineTo((i / 16) * L.w, y0 + Math.sin(i * 0.9 + t * 2.4) * c * 0.09);
    ctx.lineTo(L.w, L.h); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    for (let i = 0; i < 12; i++) { const q = (t * (0.09 + (i % 4) * 0.03) + i * 0.137) % 1, y = L.h * (1 - q); if (y > y0) { ctx.beginPath(); ctx.arc(((i * 0.618) % 1) * L.w + Math.sin(t * 2 + i) * c * 0.1, y, c * (0.04 + (i % 3) * 0.02), 0, 7); ctx.fill(); } }
  }

  function efecto(ctx, e, k) {
    const c = L.c, x = L.x + (e.x + 0.5) * c, y = L.y + (e.y + 0.5) * c;
    ctx.save();
    if (e.clase === 'cifra') {
      ctx.globalAlpha = k > 0.6 ? (1 - k) * 2.5 : 1; ctx.font = `800 ${Math.max(17, c * 0.46)}px Grandstander, sans-serif`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
      ctx.lineWidth = c * 0.13; ctx.strokeStyle = C.crema; ctx.strokeText(e.texto, x, y - k * c * 0.8); ctx.fillStyle = '#2F5F49'; ctx.fillText(e.texto, x, y - k * c * 0.8);
    } else if (e.clase === 'bomba' || e.clase === 'superbomba') {
      const r = c * (e.clase === 'bomba' ? 1.9 : 3.1) * suave(k);
      ctx.globalAlpha = 1 - k; ctx.fillStyle = '#FFE58A'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      ctx.lineWidth = c * 0.22 * (1 - k); ctx.strokeStyle = '#FFF5DE'; ctx.stroke();
      for (let i = 0; i < 14; i++) { const a = i * 0.449; E.petalo(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, c * 0.2, a + 1.57, '#FFC93C', 1 - k); }
    } else if (e.clase === 'regadera' || e.clase === 'tormenta') {
      const g0 = c * (e.clase === 'regadera' ? 0.72 : 2.5) * Math.sin(Math.min(1, k * 1.15) * 3.14), l = c * 8.4 * suave(Math.min(1, k * 1.7));
      ctx.beginPath(); ctx.rect(L.x, L.y, L.w, L.h); ctx.clip();
      ctx.globalAlpha = 0.85; ctx.fillStyle = '#7CC7EE';
      ctx.beginPath(); ctx.roundRect(x - l, y - g0 / 2, l * 2, g0, g0 / 2); ctx.roundRect(x - g0 / 2, y - l, g0, l * 2, g0 / 2); ctx.fill();
      ctx.fillStyle = '#E4F6FF'; ctx.beginPath(); ctx.roundRect(x - l, y - g0 * 0.16, l * 2, g0 * 0.32, g0 * 0.16); ctx.roundRect(x - g0 * 0.16, y - l, g0 * 0.32, l * 2, g0 * 0.16); ctx.fill();
    } else if (e.clase === 'arcoiris' || e.clase === 'todo') {
      const cs = ['#E8505B', '#F58A3C', '#FFC93C', '#6DBE6B', '#4FA9DE', '#9B6BD1'];
      ctx.lineCap = 'round';
      e.celdas.slice(0, 40).forEach((i, j) => {
        const x1 = L.x + (col(i) + 0.5) * c, y1 = L.y + (fila(i) + 0.5) * c, q = Math.min(1, k * 2.4);
        ctx.globalAlpha = (1 - k) * 0.9; ctx.strokeStyle = cs[j % 6]; ctx.lineWidth = c * 0.13;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo((x + x1) / 2 + (y1 - y) * 0.2, (y + y1) / 2 - (x1 - x) * 0.2, x + (x1 - x) * q, y + (y1 - y) * q); ctx.stroke();
      });
    } else if (e.clase === 'viento') {
      ctx.lineCap = 'round'; ctx.strokeStyle = '#fff';
      for (let i = 0; i < 6; i++) {
        const q = ((k * 1.5 - i * 0.09) * (L.w + c * 3)) - c * 1.5, x0 = e.dir > 0 ? L.x + q : L.x + L.w - q, yy = L.y + (e.y + 0.12 + i * 0.155) * c;
        ctx.globalAlpha = 0.85 * Math.sin(k * 3.14); ctx.lineWidth = c * 0.06; ctx.beginPath(); ctx.moveTo(x0 - e.dir * c * 1.6, yy); ctx.quadraticCurveTo(x0 - e.dir * c * 0.6, yy - c * 0.14, x0, yy); ctx.stroke();
      }
    } else if (e.clase === 'martillo') {
      const s = E.img['p:martillo:normal'], a = k < 0.4 ? -1 + k * 2.5 * 1.3 : 0.3;
      ctx.globalAlpha = k > 0.6 ? (1 - k) * 2.5 : 1; ctx.translate(x + c * 0.5, y + c * 0.5); ctx.rotate(-a - 0.4); ctx.drawImage(s, -c * 1.2, -c * 1.4, c * 1.6, c * 1.55);
    }
    ctx.restore();
  }
  // Las piezas recogidas vuelan por encima del HUD, en su propio lienzo.
  function dibujarVuelos(ctx) {
    for (const v of vuelos) {
      const s = v.k === 'tierra' ? E.img['p:gota:feliz'] : E.img[`p:${v.k}:feliz`], w = L.c * v.e;
      if (s) ctx.drawImage(s, v.x - w / 2, v.y - w / 2, w, w);
    }
    return vuelos.length;
  }

  B.partida = {
    empezar, arrancar, lista: () => conJardinera, anular, salir, medir, dibujar, dibujarVuelos, abajo, mueve, arriba, estrellas, bandeja,
    get activa() { return activa; }, get nivel() { return nivel; },
    // Solo para las pruebas automáticas.
    _ver: () => ({ tab, movs, puntos, faltan, ocupado, fin, L, piezas })
  };
})();
