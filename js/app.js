/* BROTES · arranque, bucle de dibujo y navegación entre pantallas. */
(function () {
  'use strict';
  const B = window.BROTES;
  const $ = (s) => document.querySelector(s);
  const E = B.escena, S = B.sonido, G = B.guardado, A = B.arteInvernadero, P = B.personajes, Q = B.paneles;
  const lienzo = $('#lienzo'), ctx = lienzo.getContext('2d'), aire = $('#aire'), actx = aire.getContext('2d');
  let pantalla = 'casa', dpr = 1, ultimo = 0, destino = null, habiaVuelos = false;

  /* ---------- casa ---------- */

  function refrescar() {
    const e = G.estado;
    for (const k of ['monedas', 'semillas', 'materiales']) $('#c-' + k).textContent = e[k].toLocaleString('es-ES');
    $('#c-jugar small').textContent = 'Nivel ' + G.nivelActual();
    const nueva = B.version.ultima;
    $('#c-nueva').hidden = !nueva; bajoLogo = 0;
    const caja = $('#marcas');
    caja.innerHTML = '';
    for (const m of A.MEJORAS) {
      if (E.hecha(m.id) || !E.abierta(m.zona)) continue;
      const b = document.createElement('button'), cerrado = Q.bloqueo(m), puede = !cerrado && G.puedePagar(m.precio);
      b.className = 'marca-obra' + (puede ? ' puede' : '');
      b.innerHTML = P.icono(cerrado ? 'candado' : 'obra');
      b.setAttribute('aria-label', `${m.tipo}: ${m.nombre}${cerrado ? '. ' + cerrado : ''}`);
      b.dataset.x = m.x; b.dataset.y = m.y;
      b.onclick = () => { S.tocar('toque'); Q.verMejora(m.id); };
      caja.append(b);
    }
    $('#c-mejoras').classList.toggle('puede', !!caja.querySelector('.puede'));
    E.preparar();
  }
  const mirar = (x) => { destino = Math.max(-E.vista.lim, Math.min(E.vista.lim, x - 1200)); };

  async function restaurar(m) {
    if (E.hecha(m.id) || Q.bloqueo(m) || !G.pagar(m.precio)) return;
    mirar(m.x);
    // Dibuja la versión restaurada antes de cambiarla, para que no parpadee.
    const nuevos = A.OBJETOS.filter((o) => o.si === m.id || (m.abre && o.zona === m.abre && !o.si));
    G.estado.mejoras.push(m.id); G.guardar();
    G.estado.mejoras.pop();
    await Promise.all(nuevos.map(E.objeto));
    G.estado.mejoras.push(m.id);
    await E.preparar();
    S.tocar('restaurar'); S.vibrar([20, 60, 30]);
    E.celebrar(m.x, m.y); E.celebrar(m.x - 120, m.y + 60); E.celebrar(m.x + 120, m.y + 60);
    E.tiesto.gesto = 3;
    refrescar();
    const hechas = A.MEJORAS.every((x) => E.hecha(x.id));
    Q.aviso(hechas ? '¡Está entero! Tu tía abuela estaría llorando. Yo también.' : { camino: '¡Por fin se ve el suelo!', cristales: '¡Luz! Casi no me acordaba.', parterres: 'Huele a primavera.', fuente: 'Echaba de menos ese ruidito.', farolillos: 'Esta noche no pienso dormir.', 'zona-estanque': 'Hay un estanque ahí detrás. ¡Lo sabía!', 'zona-taller': 'El taller de semillas. Aquí empezó todo.', setas: '¡Hay alguien durmiendo en el tronco! Se llama Siesta.' }[m.id] || '¡Como nuevo!', 'tiesto', 3600);
  }

  function casa(gano, callado) {
    B.partida.salir();
    pantalla = 'casa'; document.body.dataset.pantalla = 'casa';
    refrescar(); medir();
    if (gano) {
      E.tiesto.gesto = 3;
      const m = A.MEJORAS.find((x) => !E.hecha(x.id) && !Q.bloqueo(x) && G.puedePagar(x.precio));
      if (m && !callado) { mirar(m.x); Q.aviso(`Ya podemos con esto: ${m.nombre.toLowerCase()}. Toca el martillo.`, 'tiesto', 5000); }
    }
  }
  function jugar(n) {
    if (n !== G.nivelActual() && !G.estado.estrellas[n]) return;
    S.iniciar(); B.partida.anular();
    $('#corte').classList.remove('pasa'); void $('#corte').offsetWidth; $('#corte').classList.add('pasa');
    setTimeout(() => { pantalla = 'partida'; document.body.dataset.pantalla = 'partida'; B.partida.empezar(n); }, 330);
  }

  /* ---------- bucle ---------- */

  function medir() {
    // Android puede arrancar la vista con tamaño cero: se espera a tenerla.
    if (!innerWidth || !innerHeight) return void setTimeout(medir, 100);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    for (const c of [lienzo, aire]) { c.width = innerWidth * dpr; c.height = innerHeight * dpr; }
    E.medir(innerWidth, innerHeight);
    if (pantalla === 'partida') B.partida.medir();
    bajoLogo = 0;
    const lados = E.vista.lim > 120;
    $('#ir-izq').hidden = $('#ir-der').hidden = !lados;
  }

  function cuadro(ahora) {
    const dt = Math.min(0.1, (ahora - ultimo) / 1000 || 0.016);
    ultimo = ahora;
    try {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (pantalla === 'partida' && B.partida.activa) {
        B.partida.dibujar(ctx, dt);
        actx.setTransform(1, 0, 0, 1, 0, 0);
        if (habiaVuelos) actx.clearRect(0, 0, aire.width, aire.height);
        actx.setTransform(dpr, 0, 0, dpr, 0, 0);
        habiaVuelos = B.partida.dibujarVuelos(actx) > 0;
      } else {
        if (habiaVuelos) { actx.setTransform(1, 0, 0, 1, 0, 0); actx.clearRect(0, 0, aire.width, aire.height); habiaVuelos = false; }
        if (destino !== null) { E.cam.x += (destino - E.cam.x) * Math.min(1, dt * 5); if (Math.abs(destino - E.cam.x) < 1) destino = null; }
        else if (!mano && Math.abs(E.cam.vx) > 2) { E.cam.x += E.cam.vx * dt; E.cam.vx *= Math.pow(0.04, dt); }
        E.cam.x = Math.max(-E.vista.lim, Math.min(E.vista.lim, E.cam.x));
        E.dibujar(ctx, dt);
        colocarMarcas();
      }
    } catch (e) { console.error(e); }
    requestAnimationFrame(cuadro);
  }
  let bajoLogo = 0;
  function colocarMarcas() {
    // En pantallas anchas la cúpula queda detrás del logo: la marca baja un poco.
    if (!bajoLogo) bajoLogo = $('#casa .logo').getBoundingClientRect().bottom + 34 + (B.version.ultima ? 54 : 0);
    for (const b of $('#marcas').children) {
      const p = E.aPantalla(+b.dataset.x, +b.dataset.y); p.y = Math.max(p.y, bajoLogo); const fuera = p.x < -40 || p.x > innerWidth + 40;
      b.style.visibility = fuera ? 'hidden' : '';
      if (!fuera) b.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-50%)`;
    }
    const v = E.vista;
    if (v.lim > 120) { $('#ir-izq').style.opacity = E.cam.x < -v.lim + 30 ? 0 : 1; $('#ir-der').style.opacity = E.cam.x > v.lim - 30 ? 0 : 1; }
  }

  /* ---------- entrada ---------- */

  let mano = null;
  lienzo.addEventListener('pointerdown', (e) => {
    S.iniciar();
    if (e.isPrimary === false) return;
    try { lienzo.setPointerCapture(e.pointerId); } catch (x) { /* puntero ya suelto */ }
    if (pantalla === 'partida') return B.partida.abajo(e.clientX, e.clientY);
    destino = null; mano = { x: e.clientX, c: E.cam.x, t: performance.now(), mov: 0, y: e.clientY }; E.cam.vx = 0;
  });
  lienzo.addEventListener('pointermove', (e) => {
    if (e.isPrimary === false) return;
    if (pantalla === 'partida') return B.partida.mueve(e.clientX, e.clientY);
    if (!mano) return;
    const x = mano.c - (e.clientX - mano.x) / E.vista.e, ah = performance.now();
    E.cam.vx = (x - E.cam.x) / Math.max(0.008, (ah - mano.t) / 1000) * 0.6; mano.t = ah; mano.mov = Math.max(mano.mov, Math.abs(e.clientX - mano.x));
    E.cam.x = x;
  });
  const soltar = (e) => {
    if (e.isPrimary === false) return;
    if (pantalla === 'partida') return B.partida.arriba();
    if (mano && mano.mov < 8) saludar(e.clientX, e.clientY);
    if (mano && performance.now() - mano.t > 90) E.cam.vx = 0;
    mano = null;
  };
  lienzo.addEventListener('pointerup', soltar);
  lienzo.addEventListener('pointercancel', () => { mano = null; if (pantalla === 'partida') B.partida.arriba(); });
  const FRASES = ['Yo empujo desde aquí.', 'Despacio, pero sin parar.', 'Mi concha también da flores.', 'Hoy huele a tierra mojada.', '¿Has visto a Carmina? Está insoportable.'];
  function saludar(x, y) {
    const p = E.aPantalla(E.tiesto.x, 1215);
    if (Math.hypot(x - p.x, y - p.y) < 100 * E.vista.e + 20) { E.tiesto.gesto = 2; S.tocar('brote', 2); Q.aviso(FRASES[Math.floor(Math.random() * FRASES.length)], 'tiesto', 2600); return; }
    for (const h of E.HABITANTES) {
      if (!E.abierta(h.zona) || !E.descubierto(h.id)) continue;
      const q = E.aPantalla(h.x, h.y - 50);
      if (Math.hypot(x - q.x, y - q.y) < 60 * E.vista.e + 10) { S.tocar('brote', 3); const f = P.FICHAS.find((k) => k.id === h.id); Q.aviso(`${f.nombre}: ${f.texto}`, h.id, 3800); return; }
    }
  }

  // Botón Atrás: lo llaman el navegador (popstate) y la app de Android (MainActivity).
  function atras() {
    if (Q.abierto()) { if (Q.cerrable()) Q.cerrar(); return true; }
    if (pantalla === 'partida') { Q.pausa(); return true; }
    return false;
  }
  addEventListener('popstate', () => { if (atras()) history.pushState({ brotes: 1 }, ''); else history.back(); });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && Q.cerrable()) Q.cerrar();
    else if (e.key === 'Escape' && pantalla === 'partida' && !Q.abierto()) Q.pausa();
    else if (e.key === 'Tab' && Q.abierto()) {
      const f = [...document.querySelectorAll('#panel button:not(:disabled), #panel input')];
      if (!f.length) return;
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { z.focus(); e.preventDefault(); } else if (!e.shiftKey && document.activeElement === z) { a.focus(); e.preventDefault(); }
    }
  });
  $('#velo').addEventListener('pointerdown', (e) => { S.iniciar(); if (e.target.id === 'velo' && Q.cerrable()) Q.cerrar(); });
  let reMedir;
  addEventListener('resize', () => { clearTimeout(reMedir); reMedir = setTimeout(medir, 80); });
  addEventListener('contextmenu', (e) => e.preventDefault());

  /* ---------- arranque ---------- */

  document.querySelectorAll('[data-ico]').forEach((x) => x.insertAdjacentHTML('afterbegin', P.icono(x.dataset.ico)));
  const enlace = { '#c-tienda': Q.tienda, '#c-coleccion': Q.coleccion, '#c-mundos': Q.mundos, '#c-mejoras': Q.listaMejoras, '#c-ajustes': Q.ajustes, '#c-nueva': () => Q.actualizar(B.version.ultima), '#p-pausa': Q.pausa, '#c-jugar': () => Q.verNivel(G.nivelActual()), '#ir-izq': () => mirar(430), '#ir-der': () => mirar(1970) };
  Object.keys(enlace).forEach((k) => ($(k).onclick = () => { S.iniciar(); S.tocar('toque'); enlace[k](); }));

  B.app = { casa, jugar, restaurar, refrescar, mirar, atras, get pantalla() { return pantalla; } };

  (async () => {
    try {
      medir();
      await Promise.all([E.cargar((k) => ($('#carga i').style.width = Math.round(k * 100) + '%')), document.fonts ? Promise.all([document.fonts.load('800 40px Grandstander'), document.fonts.load('700 16px Nunito')]).catch(() => {}) : 0]);
      try { history.pushState({ brotes: 1 }, ''); } catch (e) { /* sin historial */ }
      casa();
      requestAnimationFrame(cuadro);
      $('#carga').classList.add('fuera'); setTimeout(() => $('#carga').remove(), 600);
      document.body.dataset.listo = '1';
      // En segundo plano y sin molestar: si no hay internet, no pasa nada.
      B.version.comprobar().then((r) => { if (r.estado === 'nueva') { B.version.ultima = r; refrescar(); } });
      if (!G.estado.vistos.historia) Q.historia(() => Q.aviso('Pulsa JUGAR y vamos a por esas flores.', 'tiesto', 5000));
    } catch (e) {
      console.error(e);
      $('#carga p').textContent = 'No se pudo cargar el juego. Comprueba que has descomprimido la carpeta entera y recarga la página.';
    }
  })();
})();
