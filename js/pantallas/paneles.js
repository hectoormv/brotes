/* BROTES · paneles: historia, nivel, victoria, derrota, mejoras, tienda,
   colección, mundos, ajustes y avisos de Tiesto. */
(function () {
  'use strict';
  const B = window.BROTES;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const E = B.escena, S = B.sonido, G = B.guardado, P = B.personajes, A = B.arteInvernadero;
  const ico = P.icono;
  const NOMBRE = { monedas: 'monedas', semillas: 'semillas', materiales: 'materiales' };
  const ICONO = { monedas: 'moneda', semillas: 'semilla', materiales: 'material' };

  /* ---------- base ---------- */

  let alCerrar = null, volverA = null;
  function abrir(clase, html, op) {
    const o = op || {};
    $$('.despedida').forEach((d) => d.remove()); // viene otro panel: sin parpadeo
    if ($('#velo').hidden) volverA = document.activeElement;
    alCerrar = o.fijo ? undefined : o.alCerrar || null;
    $('#velo').hidden = false;
    $('#panel').className = 'panel ' + clase;
    $('#panel').innerHTML = (o.fijo ? '' : `<button class="cerrar" aria-label="Cerrar">${ico('cerrar')}</button>`) + html;
    $('#panel').scrollTop = 0;
    const c = $('#panel .cerrar');
    if (c) c.onclick = () => { S.tocar('toque'); cerrar(); };
    hidratar($('#panel'));
    const f = $('#panel [data-foco]') || $('#panel button');
    if (f) f.focus({ preventScroll: true });
    return $('#panel');
  }
  // Copia sin función que se desvanece mientras el juego sigue ya disponible.
  function despedir() {
    const v = $('#velo'), d = v.cloneNode(true), a = $$('canvas', v);
    $$('canvas', d).forEach((c, i) => { if (a[i].width) c.getContext('2d').drawImage(a[i], 0, 0); });
    $$('[id]', d).forEach((x) => x.removeAttribute('id'));
    d.id = ''; d.className = 'despedida'; d.inert = true; d.setAttribute('aria-hidden', 'true');
    document.body.append(d); setTimeout(() => d.remove(), 320);
  }
  function cerrar() {
    const f = alCerrar;
    if (!$('#velo').hidden) despedir();
    $('#velo').hidden = true; $('#panel').innerHTML = ''; $$('.confeti').forEach((c) => c.remove()); alCerrar = null;
    if (volverA && volverA.isConnected) volverA.focus({ preventScroll: true });
    if (f) f();
  }
  const abierto = () => !$('#velo').hidden;
  const cerrable = () => abierto() && alCerrar !== undefined;
  const boton = (sel, f, son) => { const b = $(sel, $('#panel')); if (b) b.onclick = () => { S.tocar(son || 'toque'); f(b); }; };

  /* Rellena <canvas data-p="personaje" data-e="gesto"> y <canvas data-o="objeto">. */
  function hidratar(raiz) {
    $$('canvas[data-p]', raiz).forEach(async (c) => {
      const s = await E.personaje(c.dataset.p, P.especiales[c.dataset.p] ? 'normal' : c.dataset.e || 'normal');
      c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0);
    });
    $$('canvas[data-o]', raiz).forEach(async (c) => {
      const o = A.OBJETOS.find((x) => x.id === c.dataset.o), s = await E.objeto(o);
      const k = Math.min(1, 420 / Math.max(s.width, s.height));
      c.width = s.width * k; c.height = s.height * k; c.getContext('2d').drawImage(s, 0, 0, c.width, c.height);
    });
  }
  // Los personajes de los paneles también parpadean.
  setInterval(() => $$('#panel canvas[data-vivo]').forEach((c) => {
    if (Math.random() > 0.45) return;
    const poner = async (e) => { const s = await E.personaje(c.dataset.p, e); if (c.isConnected) { const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.drawImage(s, 0, 0); } };
    poner('parpadeo'); setTimeout(() => poner(c.dataset.e || 'normal'), 140);
  }), 1500);

  const precio = (p) => Object.keys(p).map((k) => `<span class="precio${G.estado[k] < p[k] ? ' falta' : ''}">${ico(ICONO[k])}${p[k]}<span class="oculto"> ${NOMBRE[k]}</span></span>`).join('');
  const queFalta = (p) => Object.keys(p).filter((k) => G.estado[k] < p[k]).map((k) => `${p[k] - G.estado[k]} ${NOMBRE[k]}`).join(' y ');
  const filaEstrellas = (n) => [0, 1, 2].map((i) => ico(i < n ? 'estrella' : 'estrellaNo')).join('');

  /* ---------- avisos ---------- */

  let relojAviso, relojSale;
  function aviso(texto, quien, ms) {
    clearTimeout(relojAviso);
    const a = $('#aviso');
    a.innerHTML = `<canvas data-p="${quien || 'tiesto'}" data-e="feliz"></canvas><p></p>`;
    $('p', a).textContent = texto; hidratar(a);
    clearTimeout(relojSale); a.classList.remove('sale');
    a.hidden = false; a.classList.remove('entra'); void a.offsetWidth; a.classList.add('entra');
    if (ms) relojAviso = setTimeout(quitarAviso, ms);
  }
  function quitarAviso() {
    clearTimeout(relojAviso);
    const a = $('#aviso');
    if (a.hidden || a.classList.contains('sale')) return;
    a.classList.remove('entra'); a.classList.add('sale');
    relojSale = setTimeout(() => { a.hidden = true; a.classList.remove('sale'); }, 260);
  }

  /* ---------- historia ---------- */

  const HISTORIA = [
    ['tiesto', 'normal', 'Ah, eres tú. La carta decía que vendrías. Soy Tiesto, el caracol de la casa.'],
    ['tiesto', 'parpadeo', 'Este invernadero era de tu tía abuela Remedios. Cuando se fue, las plantas mágicas se quedaron dormidas.'],
    ['girasol', 'feliz', 'Casi todas. Junta flores, consigue semillas y materiales, y lo levantamos entre los tres.']
  ];
  function historia(fin) {
    let i = 0;
    const ver = () => {
      const [q, e, texto] = HISTORIA[i], ult = i === HISTORIA.length - 1;
      abrir('historia', `<canvas class="grande" data-p="${q}" data-e="${e}" data-vivo></canvas><p class="dice">${texto}</p>
        <div class="fila">${ult ? '' : '<button class="btn suave" id="saltar">Saltar</button>'}<button class="btn" id="seguir" data-foco>${ult ? 'Empezar' : 'Seguir'}</button></div>`, { fijo: true });
      boton('#seguir', () => (ult ? acabar() : (i++, ver())));
      boton('#saltar', acabar);
    };
    const acabar = () => { G.estado.vistos.historia = 1; G.guardar(); cerrar(); if (fin) fin(); };
    ver();
  }

  /* ---------- nivel ---------- */

  const NOMBRES = { girasol: 'girasoles', rosa: 'rosas', tulipan: 'tulipanes', cactus: 'cactus', margarita: 'margaritas', gota: 'gotas', tierra: 'de tierra seca', liana: 'lianas', semilla: 'semillas', sombra: 'con sombra' };
  function verNivel(n) {
    const v = B.datos.NIVELES.find((x) => x.n === n), e = G.estado.estrellas[n] || 0;
    const flores = Object.keys(v.objetivos).every((k) => ['girasol', 'rosa', 'tulipan', 'margarita'].includes(k));
    const total = Object.values(v.objetivos).reduce((a, b) => a + b, 0);
    abrir('nivel', `<p class="sobre">Nivel ${n} · ${B.datos.MUNDOS[v.mundo - 1].nombre}</p><h2>${v.nombre}</h2><div class="estrellas">${filaEstrellas(e)}</div>
      <p>${flores ? `Recoge ${total} flores` : 'Consigue los objetivos'} en ${v.movs} movimientos.</p>
      <div class="metas">${Object.entries(v.objetivos).map(([k, x]) => `<div>${k === 'tierra' ? ico('tierra') : `<canvas data-p="${k}" data-vivo></canvas>`}<b>${x}</b><span>${NOMBRES[k]}</span></div>`).join('')}</div>
      ${G.estado.records[n] ? `<p class="nota">Tu récord: ${G.estado.records[n].toLocaleString('es-ES')} puntos</p>` : ''}
      <button class="btn grande" id="jugar" data-foco>Jugar</button>`);
    boton('#jugar', () => { cerrar(); B.app.jugar(n); });
  }

  function victoria(r) {
    const hay = B.datos.NIVELES.some((x) => x.n === r.nivel.n + 1);
    const planta = r.primera && P.FICHAS.find((f) => f.como && f.como.nivel === r.nivel.n);
    const zona = r.primera && A.MEJORAS.find((m) => m.nivel === r.nivel.n);
    abrir('victoria', `<p class="sobre">Nivel ${r.nivel.n} superado</p><h2>${['¡Bien!', '¡Muy bien!', '¡Jardín perfecto!'][r.estrellas - 1]}</h2>
      <div class="estrellas premio">${[0, 1, 2].map((i) => `<i class="${i < r.estrellas ? 'si' : ''}" style="--i:${i}">${ico(i < r.estrellas ? 'estrella' : 'estrellaNo')}</i>`).join('')}</div>
      <p class="marca"><b>${r.puntos.toLocaleString('es-ES')}</b> puntos${r.record ? ' · ¡récord!' : ''}</p>
      <div class="botin">${Object.keys(r.premio).map((k) => `<div>${ico(ICONO[k])}<b data-hasta="${r.premio[k]}">0</b><span>${NOMBRE[k]}</span></div>`).join('')}</div>
      ${planta ? `<div class="hallazgo"><canvas data-p="${planta.id}" data-e="feliz"></canvas><p><b>${planta.nombre} se muda al invernadero.</b><br>${planta.especie}</p></div>` : ''}
      ${zona ? `<p class="nota">Ya puedes ${zona.nombre.toLowerCase()} desde el invernadero.</p>` : ''}
      ${r.mundo ? `<div class="hallazgo"><canvas data-p="tiesto" data-e="feliz"></canvas><p><b>${hay ? `Se abre: ${B.datos.MUNDOS[r.nivel.n / 10].nombre}.` : '¡Has completado los ocho mundos!'}</b><br>De regalo, un potenciador de cada.</p></div>` : ''}
      <div class="fila"><button class="btn${hay ? ' suave' : ''}" id="a-casa">Volver al invernadero</button>${hay ? '<button class="btn" id="sig" data-foco>Siguiente nivel</button>' : ''}</div>`, { fijo: true });
    // Estrellas, luego monedas y luego lo demás. Los botones funcionan desde el principio.
    const finEstrellas = 600 + r.estrellas * 600, aqui = $('#panel h2');
    $('#panel').style.setProperty('--fin', finEstrellas + 'ms');
    for (let i = 0; i < r.estrellas; i++) setTimeout(() => aqui.isConnected && S.tocar('estrella', i), 750 + i * 600);
    setTimeout(() => {
      if (!aqui.isConnected) return;
      S.tocar('moneda');
      const t0 = performance.now();
      const paso = () => { const k = Math.min(1, (performance.now() - t0) / 1100); $$('[data-hasta]').forEach((b) => (b.textContent = Math.round(b.dataset.hasta * k))); if (k < 1) requestAnimationFrame(paso); };
      paso();
    }, finEstrellas + 250);
    confeti();
    boton('#a-casa', () => { cerrar(); B.app.casa(true); });
    boton('#sig', () => { cerrar(); B.app.casa(true, true).then(() => { if (!abierto() && B.app.pantalla === 'casa') verNivel(r.nivel.n + 1); }); });
  }
  function confeti() {
    const c = ['#F5818A', '#FFC93C', '#8FCB7A', '#9BD8F2', '#BD97E6', '#F58A5B'];
    const h = document.createElement('div'); h.className = 'confeti'; h.setAttribute('aria-hidden', 'true');
    h.innerHTML = Array.from({ length: 44 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${c[i % 6]};--d:${3.4 + Math.random() * 2.4}s;--r:${Math.random() * 1.8}s;--x:${(Math.random() - 0.5) * 160}px"></i>`).join('');
    $('#velo').append(h); setTimeout(() => h.remove(), 7800);
  }

  const SEGUIR = 90;
  function derrota(r) {
    const puede = G.estado.monedas >= SEGUIR;
    abrir('derrota', `<p class="sobre">Nivel ${r.nivel.n}</p><h2>Casi brota</h2><canvas class="mediano" data-p="cactus" data-vivo></canvas>
      <p>Sin movimientos. Te faltaba:</p>
      <div class="metas">${Object.entries(r.faltan).filter((x) => x[1] > 0).map(([k, x]) => `<div>${r.dibujoObj(k)}<b>${x}</b><span>${NOMBRES[k]}</span></div>`).join('')}</div>
      <button class="btn" id="mas" ${puede ? '' : 'disabled'}>5 movimientos más ${precio({ monedas: SEGUIR })}</button>
      ${puede ? '' : `<p class="nota">Tienes ${G.estado.monedas} monedas.</p>`}
      <div class="fila"><button class="btn suave" id="a-casa">Volver al invernadero</button><button class="btn suave" id="otra" data-foco>Reintentar</button></div>`, { fijo: true });
    boton('#mas', () => { if (G.pagar({ monedas: SEGUIR })) { cerrar(); r.seguir(); } }, 'moneda');
    boton('#a-casa', () => { cerrar(); B.app.casa(); });
    boton('#otra', () => { cerrar(); B.app.jugar(r.nivel.n); });
  }

  function pausa() {
    abrir('pausa', `<h2>Pausa</h2>${interruptores()}<div class="columna"><button class="btn" id="seguir" data-foco>Seguir jugando</button><button class="btn suave" id="otra">Reiniciar el nivel</button><button class="btn suave" id="a-casa">Salir al invernadero</button></div><p class="nota">Si sales o reinicias, este intento se pierde.</p>`);
    enlazarInterruptores();
    boton('#seguir', cerrar);
    boton('#otra', () => { const n = B.partida.nivel.n; cerrar(); B.app.jugar(n); });
    boton('#a-casa', () => { cerrar(); B.app.casa(); });
  }

  /* ---------- mejoras ---------- */

  function bloqueo(m) {
    if (m.nivel && !G.estado.estrellas[m.nivel]) return `Supera el nivel ${m.nivel}`;
    if (!E.abierta(m.zona)) return m.zona === 'estanque' ? 'Abre antes el estanque' : 'Abre antes el taller';
    return null;
  }
  function verMejora(id) {
    const m = A.MEJORAS.find((x) => x.id === id), b = bloqueo(m), puede = G.puedePagar(m.precio);
    const par = m.dibujo && !m.abre && A.OBJETOS.find((o) => o.id === m.dibujo + '-roto');
    abrir('mejora', `<p class="sobre">${m.tipo}</p><h2>${m.nombre}</h2>
      ${par ? `<div class="antes"><figure><canvas data-o="${m.dibujo}-roto"></canvas><figcaption>Ahora</figcaption></figure><figure><canvas data-o="${m.dibujo}"></canvas><figcaption>Después</figcaption></figure></div>` : ''}
      <p>${m.texto}</p><div class="coste">${precio(m.precio)}</div>
      <button class="btn grande" id="hacer" data-foco ${b || !puede ? 'disabled' : ''}>${m.tipo}</button>
      ${b ? `<p class="nota">${b}.</p>` : puede ? '' : `<p class="nota">Te faltan ${queFalta(m.precio)}. Gana niveles para conseguirlos.</p>`}`);
    boton('#hacer', () => { cerrar(); B.app.restaurar(m); });
  }
  function listaMejoras() {
    const hechas = A.MEJORAS.filter((m) => E.hecha(m.id)).length;
    abrir('lista', `<h2>Restauración</h2><div class="barra" role="img" aria-label="${hechas} de ${A.MEJORAS.length}"><i style="width:${(hechas / A.MEJORAS.length) * 100}%"></i></div><p class="nota">${hechas} de ${A.MEJORAS.length} mejoras hechas</p>
      <ul>${A.MEJORAS.map((m) => { const h = E.hecha(m.id), b = !h && bloqueo(m); return `<li class="${h ? 'hecha' : b ? 'cerrada' : ''}"><button data-m="${m.id}" ${h ? 'disabled' : ''}><span class="tx"><b>${m.nombre}</b><small>${h ? 'Hecho' : b || m.tipo}</small></span>${h ? ico('hecho') : b ? ico('candado') : `<span class="coste">${precio(m.precio)}</span>`}</button></li>`; }).join('')}</ul>`);
    $$('[data-m]').forEach((x) => (x.onclick = () => { S.tocar('toque'); const m = A.MEJORAS.find((q) => q.id === x.dataset.m); B.app.mirar(m.x); verMejora(m.id); }));
  }

  /* ---------- tienda ---------- */

  const VENTA = [
    { id: 'martillo', nombre: 'Martillo', texto: 'Quita una pieza.', precio: 50 },
    { id: 'bomba', nombre: 'Bomba de polen', texto: 'Limpia 3 × 3.', precio: 80 },
    { id: 'regadera', nombre: 'Regadera explosiva', texto: 'Riega fila y columna.', precio: 90 },
    { id: 'arcoiris', nombre: 'Flor arcoíris', texto: 'Recoge todas las iguales.', precio: 140 }
  ];
  const SACOS = [
    { id: 'semillas', nombre: 'Sobre de semillas', texto: '3 semillas.', n: 3, precio: 80 },
    { id: 'materiales', nombre: 'Lote de tablones', texto: '3 materiales.', n: 3, precio: 100 }
  ];
  function tienda() {
    const e = G.estado, dis = (p) => (e.monedas < p ? 'disabled' : '');
    const top = $('#panel').classList.contains('tienda') ? $('#panel').scrollTop : 0;
    abrir('tienda', `<h2>Tienda</h2><p class="saldo">${ico('moneda')}<b>${e.monedas}</b><span class="oculto"> monedas</span></p>
      <h3>Potenciadores</h3><div class="rejilla">${VENTA.map((v) => `<article><canvas data-p="${v.id}"></canvas><h4>${v.nombre}</h4><p>${v.texto}<br>Tienes ${e.potenciadores[v.id]}.</p><button class="btn mini" data-pot="${v.id}" ${dis(v.precio)} aria-label="Comprar ${v.nombre} por ${v.precio} monedas">${precio({ monedas: v.precio })}</button></article>`).join('')}</div>
      <h3>Para restaurar</h3><div class="rejilla">${SACOS.map((v) => `<article>${ico(ICONO[v.id], 'dib')}<h4>${v.nombre}</h4><p>${v.texto}<br>Tienes ${e[v.id]}.</p><button class="btn mini" data-saco="${v.id}" ${dis(v.precio)} aria-label="Comprar ${v.nombre} por ${v.precio} monedas">${precio({ monedas: v.precio })}</button></article>`).join('')}</div>
      <h3>Decoración</h3><div class="rejilla">${A.DECOS.map((d) => { const t = e.decos[d.id]; return `<article><canvas data-o="${d.dibujo}"></canvas><h4>${d.nombre}</h4>${t ? `<button class="btn mini suave" data-poner="${d.id}">${t.puesta ? 'Guardar' : 'Colocar'}</button>` : `<button class="btn mini" data-deco="${d.id}" ${dis(d.precio)} aria-label="Comprar ${d.nombre} por ${d.precio} monedas">${precio({ monedas: d.precio })}</button>`}</article>`; }).join('')}</div>
      <p class="nota">Todo se paga con las monedas que ganas jugando.</p>`, { alCerrar: () => B.app.refrescar() });
    $('#panel').scrollTop = top;
    const tras = () => { S.tocar('moneda'); G.guardar(); B.app.refrescar(); tienda(); };
    $$('[data-pot]').forEach((b) => (b.onclick = () => { if (G.pagar({ monedas: VENTA.find((v) => v.id === b.dataset.pot).precio })) { e.potenciadores[b.dataset.pot]++; tras(); } }));
    $$('[data-saco]').forEach((b) => (b.onclick = () => { const v = SACOS.find((x) => x.id === b.dataset.saco); if (G.pagar({ monedas: v.precio })) { e[v.id] += v.n; tras(); } }));
    $$('[data-deco]').forEach((b) => (b.onclick = () => { if (G.pagar({ monedas: A.DECOS.find((v) => v.id === b.dataset.deco).precio })) { e.decos[b.dataset.deco] = { puesta: true }; tras(); } }));
    $$('[data-poner]').forEach((b) => (b.onclick = () => { const d = e.decos[b.dataset.poner]; d.puesta = !d.puesta; tras(); }));
  }
  // Compra rápida dentro de un nivel.
  function comprarPot(k, tras) {
    const v = VENTA.find((x) => x.id === k), puede = G.estado.monedas >= v.precio;
    abrir('nivel', `<h2>${v.nombre}</h2><canvas class="mediano" data-p="${k}"></canvas><p>${v.texto} No te queda ninguno.</p>
      <button class="btn" id="si" data-foco ${puede ? '' : 'disabled'}>Comprar uno ${precio({ monedas: v.precio })}</button><p class="nota">Tienes ${G.estado.monedas} monedas.</p>`);
    boton('#si', () => { if (G.pagar({ monedas: v.precio })) { G.estado.potenciadores[k]++; G.guardar(); cerrar(); tras(); } }, 'moneda');
  }

  /* ---------- colección, mundos, ajustes ---------- */

  function coleccion() {
    const n = P.FICHAS.filter((f) => E.descubierto(f.id)).length;
    abrir('coleccion', `<h2>Colección</h2><p class="nota">${n} de ${P.FICHAS.length} plantas en casa</p><div class="fichas">${P.FICHAS.map((f) => {
      const si = E.descubierto(f.id);
      return `<article class="${si ? '' : 'sin'}"><button data-f="${f.id}" ${si ? '' : 'disabled'} aria-label="${si ? 'Saludar a ' + f.nombre : 'Planta sin descubrir'}"><canvas data-p="${f.id}" ${si ? 'data-vivo' : ''}></canvas></button><div><h4>${si ? f.nombre : '¿?'}</h4><p class="esp">${si ? f.especie : f.como.nivel ? 'Supera el nivel ' + f.como.nivel : 'Restaura el tronco de las setas'}</p>${si ? `<p>${f.texto}</p>` : ''}</div></article>`;
    }).join('')}</div>`);
    $$('[data-f]').forEach((b) => (b.onclick = async () => {
      S.tocar('brote', 3); const c = $('canvas', b), s = await E.personaje(b.dataset.f, 'feliz'), x = c.getContext('2d');
      x.clearRect(0, 0, c.width, c.height); x.drawImage(s, 0, 0);
      b.classList.remove('salta'); void b.offsetWidth; b.classList.add('salta');
    }));
  }

  function mundos() {
    const act = G.nivelActual();
    const total = Object.values(G.estado.estrellas).reduce((x, y) => x + y, 0);
    abrir('mundos', `<h2>Mundos</h2><p class="nota">${total} de ${B.datos.NIVELES.length * 3} estrellas</p>${B.datos.MUNDOS.map((m, i) => {
      const suyos = B.datos.NIVELES.filter((v) => v.mundo === i + 1), abierto = suyos[0].n <= act;
      return `<section class="mundo${abierto ? '' : ' pronto'}" style="--c:${m.color}"><header><span>${abierto ? i + 1 : ico('candado')}</span><div><h3>${m.nombre}</h3><p>${abierto ? m.texto : `Se abre al superar el nivel ${suyos[0].n - 1}.`}</p></div></header>
      ${abierto ? `<ol>${suyos.map((v) => { const e = G.estado.estrellas[v.n] || 0, ab = e || v.n === act; return `<li><button data-n="${v.n}" ${ab ? '' : 'disabled'} class="${v.n === act && !e ? 'actual' : ''}" aria-label="Nivel ${v.n}${ab ? `, ${e} estrellas` : ', bloqueado'}">${ab ? v.n : ico('candado')}</button><span class="estrellas">${e ? filaEstrellas(e) : ''}</span></li>`; }).join('')}</ol>` : ''}</section>`;
    }).join('')}`);
    const aqui = $('#panel .actual'); if (aqui) aqui.closest('section').scrollIntoView({ block: 'center' });
    $$('[data-n]').forEach((b) => (b.onclick = () => { S.tocar('toque'); verNivel(+b.dataset.n); }));
  }

  const interruptores = () => `<div class="ajustes">${[['musica', 'Música'], ['sonido', 'Efectos de sonido'], ['vibracion', 'Vibración']].map(([k, n]) => `<label>${n}<input type="checkbox" role="switch" data-a="${k}" ${G.estado.ajustes[k] ? 'checked' : ''}><i></i></label>`).join('')}</div>`;
  const enlazarInterruptores = () => $$('[data-a]').forEach((x) => (x.onchange = () => { G.estado.ajustes[x.dataset.a] = x.checked; G.guardar(); if (x.dataset.a === 'musica') S.ponerMusica(); S.tocar('toque'); if (x.dataset.a === 'vibracion') S.vibrar(30); }));
  function ajustes() {
    abrir('ajustes', `<h2>Ajustes</h2>${interruptores()}<div class="columna"><button class="btn${B.version.ultima ? '' : ' suave'}" id="buscar">${B.version.ultima ? 'Actualizar a la ' + B.version.ultima.version : 'Buscar actualizaciones'}</button><button class="btn suave" id="cuento">Ver la historia otra vez</button><button class="btn suave peligro" id="borrar">Borrar la partida</button></div>
      <p class="nota">${G.disponible ? 'La partida se guarda sola en este dispositivo.' : 'Este navegador no deja guardar: el progreso se perderá al cerrar.'}<br>Versión ${B.version.VERSION}</p>`);
    enlazarInterruptores();
    boton('#buscar', () => (B.version.ultima ? actualizar(B.version.ultima) : buscar()));
    boton('#cuento', () => historia());
    boton('#borrar', () => {
      abrir('ajustes', `<h2>¿Borrar la partida?</h2><p>Perderás niveles, monedas y mejoras. No se puede deshacer.</p><div class="fila"><button class="btn suave" id="no" data-foco>Conservarla</button><button class="btn peligro" id="si">Borrar</button></div>`);
      boton('#no', ajustes);
      boton('#si', () => { G.borrar(); location.reload(); });
    });
  }

  /* ---------- actualizaciones ---------- */

  async function buscar() {
    const p = abrir('actualizar', '<h2>Buscando…</h2><canvas class="mediano" data-p="tiesto" data-vivo></canvas><p>Miro si hay una versión nueva.</p>');
    const marca = $('h2', p), r = await B.version.comprobar();
    if (!marca.isConnected) return; // se cerró mientras buscaba
    if (r.estado === 'nueva') { B.version.ultima = r; B.app.refrescar(); return actualizar(r); }
    if (r.estado === 'al-dia') abrir('actualizar', `<h2>Estás al día</h2><canvas class="mediano" data-p="tiesto" data-e="feliz"></canvas><p>Tienes la última versión, la ${B.version.VERSION}.</p><button class="btn" id="vale" data-foco>Vale</button>`);
    else {
      abrir('actualizar', '<h2>No he podido mirarlo</h2><p>Comprueba la conexión y prueba otra vez, o mira tú la página de descargas.</p><div class="columna"><button class="btn" id="otra" data-foco>Probar otra vez</button><button class="btn suave" id="pagina">Abrir las descargas</button></div>');
      boton('#otra', buscar);
      boton('#pagina', () => B.version.abrir(B.version.PAGINA));
    }
    boton('#vale', cerrar);
  }
  function actualizar(r) {
    const movil = B.version.enAndroid();
    abrir('actualizar', `<p class="sobre">Tienes la ${B.version.VERSION}</p><h2>Versión ${r.version} disponible</h2><canvas class="mediano" data-p="girasol" data-e="feliz"></canvas>
      <p>${movil ? 'Se descarga en el navegador. Al terminar, abre el archivo y pulsa «Actualizar».' : 'Se descarga BROTES.html. Ponlo en el lugar del que tienes ahora, con el mismo nombre.'}</p>
      ${movil ? '<p class="nota">Tu partida se conserva. No desinstales el juego antes.</p>' : ''}
      <button class="btn grande" id="bajar" data-foco>Descargar</button>`);
    boton('#bajar', () => { G.guardar(); B.version.abrir(r.enlace); });
  }

  B.paneles = { abrir, cerrar, abierto, cerrable, hidratar, aviso, quitarAviso, historia, verNivel, victoria, derrota, pausa, verMejora, listaMejoras, bloqueo, tienda, comprarPot, coleccion, mundos, ajustes, buscar, actualizar };
})();
