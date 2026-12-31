/* BROTES · escena del invernadero: carga de recursos, cámara, luz y vida.
   La misma escena, desenfocada, es el fondo del tablero: las dos pantallas
   muestran siempre el mismo invernadero y su estado actual. */
(function () {
  'use strict';
  const B = window.BROTES;
  const { svg, rasterizar } = B.papel;
  const A = B.arteInvernadero, P = B.personajes;

  const img = {};      // mapas de bits por clave
  const pendientes = {};
  let K = 1;           // píxeles por unidad de mundo

  const borde = 6;
  function pedir(clave, hacer) {
    if (img[clave]) return Promise.resolve(img[clave]);
    return (pendientes[clave] = pendientes[clave] || hacer().then((c) => (img[clave] = c)));
  }
  const objeto = (o) => pedir('o:' + o.id, () => {
    const w = o.w + borde * 2, h = o.h + borde * 2, k = K * o.s;
    return rasterizar(svg(w, h, `<g transform="translate(${borde} ${borde})">${o.cuerpo()}</g>`, { borde: o.borde / o.s, sombra: 5, capa: 1.6, grano: 0.32, freq: 0.4 }), w * k, h * k);
  });
  const lamina = (clave, w, h, f) => pedir(clave, () => rasterizar(svg(w, h, f(), { borde: 0, sombra: 0, capa: 2.6, grano: 0.3, freq: 0.35 }), w * K, h * K));

  /* Personaje como mapa de bits: B.escena.personaje('girasol','feliz') */
  const TAM = 176;
  const dibujoDe = (id, e) => (P.piezas[id] || P.otros[id] || P.especiales[id])(e);
  const personaje = (id, e) => pedir(`p:${id}:${e}`, () => rasterizar(svg(104, 100, `<g transform="translate(${id === 'tiesto' ? 0 : 2} 0)">${dibujoDe(id, e)}</g>`, { borde: 3.6, grano: 0.3 }), TAM * 1.04, TAM));

  const est = () => B.guardado.estado;
  const enObra = new Set(); // pagadas y guardadas, pero su animación aún no ha terminado
  const hecha = (id) => est().mejoras.includes(id) && !enObra.has(id);
  const abierta = (z) => !z || z === 'rotonda' || hecha('zona-' + z);
  const FACTOR = { cristales: 0.24, parterres: 0.26, fuente: 0.12, camino: 0.18, farolillos: 0.1, estanque: 0.04, estanteria: 0.03, hortensias: 0.03 };
  const vida = () => Object.keys(FACTOR).reduce((s, k) => s + (hecha(k) ? FACTOR[k] : 0), 0);

  function visible(o) {
    if (o.si && !hecha(o.si)) return false;
    if (o.no && hecha(o.no)) return false;
    if (o.zona && !abierta(o.zona)) return false;
    if (o.nozona && abierta(o.nozona)) return false;
    if (o.deco) return !!(est().decos[o.deco] && est().decos[o.deco].puesta);
    return true;
  }
  const necesarios = () => A.OBJETOS.filter(visible);

  async function cargar(progreso) {
    const alto = Math.max(window.innerHeight, (window.innerWidth / A.ANCHO) * A.ALTO);
    K = Math.min(1.35, Math.max(0.75, (alto * Math.min(window.devicePixelRatio || 1, 2)) / A.ALTO));
    const t = [];
    const add = (f) => t.push(f);
    for (const id of B.motor.TIPOS) for (const e of ['normal', 'parpadeo', 'feliz']) add(() => personaje(id, e));
    for (const id of ['bomba', 'regadera', 'arcoiris', 'martillo']) add(() => personaje(id, 'normal'));
    for (const id of ['tiesto', 'seta']) for (const e of ['normal', 'parpadeo', 'feliz']) add(() => personaje(id, e));
    for (const id of ['hielo1', 'hielo2', 'liana', 'semilla', 'sombra']) for (const e of ['normal', 'feliz']) add(() => personaje(id, e));
    add(() => lamina('paisaje', A.ANCHO, 860, A.paisaje));
    laminas().forEach((l) => add(l));
    necesarios().forEach((o) => add(() => objeto(o)));
    let hechos = 0;
    // De cuatro en cuatro: rápido sin bloquear el móvil.
    await Promise.all([0, 1, 2, 3].map(async () => {
      while (t.length) { await t.shift()(); progreso(++hechos / (hechos + t.length)); }
    }));
  }
  const laminas = () => {
    const c = hecha('cristales') ? 'limpia' : 'rota', s = hecha('camino') ? 'limpio' : 'sucio', r = hecha('parterres');
    return [
      () => lamina('estructura-' + c, A.ANCHO, 860, () => A.estructura(c === 'rota')),
      () => lamina('suelo-' + s, A.ANCHO, 860, () => A.suelo(s === 'limpio')),
      () => pedir('rincon-' + r, () => rasterizar(svg(700, 440, A.rincon(120, 91, r), { borde: 4, sombra: 6, capa: 2, grano: 0.3 }), 700 * K, 440 * K))
    ];
  };
  const preparar = () => Promise.all([...laminas().map((f) => f()), ...necesarios().map(objeto)]);

  /* ---------- habitantes ---------- */
  const HABITANTES = [
    { id: 'girasol', x: 1322, y: 1210, s: 0.72 }, { id: 'rosa', x: 1118, y: 1180, s: 0.62 },
    { id: 'margarita', x: 1150, y: 1440, s: 0.7 }, { id: 'gota', x: 1290, y: 1030, s: 0.54 },
    { id: 'tulipan', x: 660, y: 1400, s: 0.72, zona: 'estanque' }, { id: 'cactus', x: 1790, y: 1400, s: 0.76, zona: 'taller' },
    { id: 'seta', x: 2070, y: 1380, s: 0.85, zona: 'taller' }
  ];
  function descubierto(id) {
    const f = P.FICHAS.find((x) => x.id === id);
    if (!f || !f.como) return true;
    return f.como.mejora ? hecha(f.como.mejora) : !!est().estrellas[f.como.nivel];
  }

  /* ---------- partículas de ambiente ---------- */
  const motas = Array.from({ length: 34 }, (_, i) => ({ x: Math.random() * A.ANCHO, y: 200 + Math.random() * 1100, f: Math.random() * 6.28, v: 0.4 + Math.random() * 0.8, r: 2 + Math.random() * 3.4, i }));
  const maris = Array.from({ length: 9 }, (_, i) => ({ f: i * 2.1, x: 820 + ((i * 397) % 780), y: 560 + ((i * 211) % 560), c: ['#F58A5B', '#EE86A6', '#8FC1EE', '#FFD45E'][i % 4], v: 0.5 + (i % 3) * 0.16 }));
  const estallidos = [];
  const recien = {}; // mejora → momento en que se hizo: lo nuevo crece desde el suelo
  const estrenar = (id) => (recien[id] = tiempo);
  function celebrar(x, y, n) {
    for (let i = 0; i < (n || 46); i++) {
      const a = Math.random() * 6.28, v = 160 + Math.random() * 420;
      estallidos.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 260, t: 0, d: 1.7 + Math.random() * 1.1, r: 9 + Math.random() * 13, g: Math.random() * 6, c: ['#F5818A', '#FFC93C', '#8FCB7A', '#9BD8F2', '#BD97E6', '#FFF5DE'][i % 6] });
    }
  }

  const cam = { x: 0, vx: 0 };
  const vista = { w: 0, h: 0, e: 1, ox: 0, oy: 0, lim: 0 };
  function medir(w, h) {
    vista.w = w; vista.h = h;
    vista.e = Math.max(h / A.ALTO, w / A.ANCHO);
    vista.lim = Math.max(0, (A.ANCHO - w / vista.e) / 2);
    // Si sobra alto (pantallas anchas) se recorta más cielo que suelo.
    vista.oy = -(A.ALTO * vista.e - h) * 0.62;
    cam.x = Math.max(-vista.lim, Math.min(vista.lim, cam.x));
  }
  const aPantalla = (x, y, f) => ({ x: vista.w / 2 + (x - 1200 - cam.x * (f || 1)) * vista.e, y: vista.oy + y * vista.e });

  let tiempo = 0, tiesto = { x: 1235, dir: 1, gesto: 0 };

  function dibujar(ctx, dt, op) {
    const o = op || {}, e = vista.e, W = vista.w, H = vista.h, v = vida();
    tiempo += dt;
    const t = tiempo;
    const pon = (c, x, y, w, h, f) => {
      const q = aPantalla(x, y, f);
      if (q.x > W || q.x + w * e < 0 || !c) return;
      ctx.drawImage(c, q.x, q.y, w * e, h * e);
    };
    pon(img.paisaje, 0, 0, A.ANCHO, 860, 0.8);
    pon(img[hecha('cristales') ? 'estructura-limpia' : 'estructura-rota'], 0, 0, A.ANCHO, 860, 1);
    pon(img[hecha('camino') ? 'suelo-limpio' : 'suelo-sucio'], 0, A.SUELO, A.ANCHO, 860, 1);

    const lista = necesarios().map((q) => ({ z: q.z || q.y, o: q }));
    if (!o.sinHabitantes) {
      HABITANTES.forEach((h, i) => abierta(h.zona) && descubierto(h.id) && lista.push({ z: h.y, h, i }));
      lista.push({ z: 1390, tiesto: 1 });
    }
    lista.sort((a, b) => a.z - b.z);
    for (const q of lista) {
      if (q.o) {
        const s = q.o, c = img['o:' + s.id];
        if (!c) { objeto(s); continue; }
        const w = (s.w + borde * 2) * s.s, h = (s.h + borde * 2) * s.s;
        const arriba = s.ancla === 'arriba';
        const p = aPantalla(s.x, arriba ? s.ytop : s.y);
        if (p.x + w * e < 0 || p.x - w * e > W) continue;
        ctx.save();
        ctx.translate(p.x, p.y);
        const nac = recien[s.si] === undefined ? 1 : (tiempo - recien[s.si]) / 0.9;
        if (nac < 1) { const q = nac - 1, z = 0.35 + 0.65 * (1 + 2.6 * q ** 3 + 1.6 * q * q); ctx.scale(z, z); ctx.globalAlpha = Math.min(1, nac * 4); }
        if (s.gira) { ctx.rotate(t * s.gira); ctx.drawImage(c, (-w / 2) * e, (-h / 2) * e, w * e, h * e); }
        else {
          if (s.mece) ctx.transform(1, 0, Math.sin(t * 1.1 + s.x) * s.mece * (arriba ? 1 : -1) * 2, 1, 0, 0);
          ctx.drawImage(c, (-w / 2) * e, (arriba ? 0 : -h) * e, w * e, h * e);
        }
        ctx.restore();
        if (s.luz) halo(ctx, aPantalla(s.x, s.y - 70 * s.s), 130 * s.s * e, s.luz, 0.5 + Math.sin(t * 2 + s.x) * 0.12);
      } else if (q.h) personita(ctx, q.h.id, q.h.x, q.h.y, 120 * q.h.s * 1.25, t + q.i * 1.7, false);
      else {
        tiesto.x += tiesto.dir * dt * 7;
        if (tiesto.x > 1290) tiesto.dir = -1; else if (tiesto.x < 1160) tiesto.dir = 1;
        tiesto.gesto = Math.max(0, tiesto.gesto - dt);
        personita(ctx, 'tiesto', tiesto.x, 1310, 178, t, tiesto.gesto > 0, tiesto.dir);
      }
    }
    if (hecha('fuente')) chorro(ctx, t, e);

    // Primer plano: hojas grandes en las esquinas, más cerca que el resto.
    const r = img['rincon-' + hecha('parterres')];
    if (r && !o.sinPrimerPlano) {
      const k = Math.min(e, W / 900), w = 700 * k, h = 440 * k, mov = Math.sin(t * 0.8) * 0.012, d = cam.x * e * 0.12;
      for (const l of [-1, 1]) { ctx.save(); ctx.translate(l < 0 ? -w * 0.5 - d : W + w * 0.5 - d, H + h * 0.24); ctx.scale(-l, 1); ctx.transform(1, 0, mov, 1, 0, 0); ctx.drawImage(r, 0, -h, w, h); ctx.restore(); }
    }
    // Luz: penumbra fría que se va retirando y rayos de sol al reparar la cúpula.
    const penumbra = Math.max(0, 0.5 - v * 0.62);
    if (penumbra > 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = penumbra; ctx.fillStyle = '#5F7E90'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (hecha('cristales')) rayos(ctx, t, e, H);
    if (hecha('farolillos')) for (const l of A.LUCES) halo(ctx, aPantalla(l[0], l[1]), 170 * e, '#FFE58A', 0.55 + Math.sin(t * 1.7 + l[0]) * 0.07);

    ctx.save();
    for (const m of motas) {
      m.y -= m.v * dt * 14; if (m.y < 160) m.y = 1300;
      const q = aPantalla(m.x + Math.sin(t * 0.5 + m.f) * 26, m.y);
      ctx.globalAlpha = (0.25 + 0.35 * Math.sin(t * 1.3 + m.f) ** 2) * (0.6 + v * 0.4);
      ctx.fillStyle = v > 0.4 ? '#FFF1A8' : '#E6EFE6';
      ctx.beginPath(); ctx.arc(q.x, q.y, m.r * e, 0, 7); ctx.fill();
    }
    ctx.restore();
    if (!o.sinHabitantes) maris.slice(0, Math.round(v * 9)).forEach((m) => mariposa(ctx, m, t, e));

    for (let i = estallidos.length - 1; i >= 0; i--) {
      const p = estallidos[i]; p.t += dt; p.vy += 380 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.g += dt * 5;
      if (p.t > p.d) { estallidos.splice(i, 1); continue; }
      const q = aPantalla(p.x, p.y);
      petalo(ctx, q.x, q.y, p.r * e * 1.5, p.g, p.c, 1 - p.t / p.d);
    }
  }

  function petalo(ctx, x, y, r, giro, color, alfa) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(giro); ctx.globalAlpha = Math.max(0, Math.min(1, alfa * 1.6));
    ctx.beginPath(); ctx.moveTo(0, r); ctx.bezierCurveTo(r * 0.9, r * 0.3, r * 0.7, -r, 0, -r); ctx.bezierCurveTo(-r * 0.7, -r, -r * 0.9, r * 0.3, 0, r);
    ctx.lineWidth = r * 0.34; ctx.strokeStyle = '#FFF5DE'; ctx.stroke(); ctx.fillStyle = color; ctx.fill(); ctx.restore();
  }
  const halos = {};
  function halo(ctx, p, r, color, a) {
    let c = halos[color];
    if (!c) {
      c = halos[color] = document.createElement('canvas'); c.width = c.height = 128;
      const x = c.getContext('2d'), d = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      d.addColorStop(0, color); d.addColorStop(1, color + '00'); x.fillStyle = d; x.fillRect(0, 0, 128, 128);
    }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * 0.42; ctx.drawImage(c, p.x - r, p.y - r, r * 2, r * 2); ctx.restore();
  }
  function rayos(ctx, t, e, H) {
    ctx.save(); ctx.globalCompositeOperation = 'soft-light';
    for (let i = 0; i < 5; i++) {
      const p = aPantalla(1420 - i * 95, 60), w = (60 + i * 16) * e, l = Math.min(H, 1150 * e);
      const d = ctx.createLinearGradient(0, p.y, 0, p.y + l);
      d.addColorStop(0, 'rgba(255,240,170,0)'); d.addColorStop(0.25, 'rgba(255,240,170,.85)'); d.addColorStop(1, 'rgba(255,240,170,0)');
      ctx.globalAlpha = 0.55 + Math.sin(t * 0.6 + i * 1.3) * 0.25; ctx.fillStyle = d;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + w, p.y); ctx.lineTo(p.x + w * 1.5 - l * 0.45, p.y + l); ctx.lineTo(p.x - w * 0.9 - l * 0.45, p.y + l); ctx.fill();
    }
    ctx.restore();
  }
  function chorro(ctx, t, e) {
    ctx.save(); ctx.fillStyle = '#EAF9FF';
    for (let i = 0; i < 26; i++) {
      const f = (t * 0.9 + i / 26) % 1, l = i % 2 ? 1 : -1, piso = i % 3;
      const x = 1200 + l * ([14, 66, 104][piso] + f * [34, 16, 12][piso]), y = piso === 0 ? 645 - Math.sin(f * 3.14) * 34 : piso === 1 ? 690 + f * f * 60 : 762 + f * f * 95;
      const q = aPantalla(x, y);
      ctx.globalAlpha = 0.9 * (1 - f * 0.6); ctx.beginPath(); ctx.arc(q.x, q.y, 4.2 * e, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
  function mariposa(ctx, m, t, e) {
    const x = m.x + Math.sin(t * m.v + m.f) * 120, y = m.y + Math.sin(t * m.v * 1.7 + m.f) * 60, q = aPantalla(x, y);
    const ala = 0.25 + Math.abs(Math.sin(t * 9 + m.f)) * 0.75;
    ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(Math.cos(t * m.v + m.f) * 0.5); ctx.scale(e * 1.25, e * 1.25); ctx.strokeStyle = '#FFF5DE'; ctx.lineWidth = 4; ctx.fillStyle = m.c;
    for (const l of [-1, 1]) { ctx.save(); ctx.scale(l * ala, 1); ctx.beginPath(); ctx.ellipse(11, -7, 11, 9, 0.5, 0, 7); ctx.ellipse(8, 7, 7.5, 6.5, -0.4, 0, 7); ctx.stroke(); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = '#4B3A29'; ctx.beginPath(); ctx.ellipse(0, 0, 2, 9, 0, 0, 7); ctx.fill(); ctx.restore();
  }
  function personita(ctx, id, x, y, tam, t, feliz, dir) {
    const c = img[`p:${id}:${feliz ? 'feliz' : t % 3.7 < 0.16 ? 'parpadeo' : 'normal'}`];
    if (!c) return;
    const p = aPantalla(x, y), s = tam * vista.e, b = Math.sin(t * (id === 'seta' ? 1.2 : 2.4));
    ctx.save(); ctx.translate(p.x, p.y); ctx.scale((dir || 1) * (1 + b * 0.018), 1 - b * 0.025 + (feliz ? Math.abs(Math.sin(t * 9)) * 0.07 : 0)); if (id !== 'tiesto') ctx.rotate(Math.sin(t * 1.3) * 0.04);
    ctx.drawImage(c, (-s * 1.04) / 2, -s, s * 1.04, s); ctx.restore();
  }

  B.escena = { img, cargar, preparar, objeto, personaje, dibujar, medir, aPantalla, cam, vista, vida, hecha, abierta, descubierto, celebrar, estrenar, enObra, petalo, halo, HABITANTES, tiesto, TAM };
})();
