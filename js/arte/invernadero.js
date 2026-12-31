/* BROTES · dibujos del invernadero (mundo de 2400 x 1640).
   Cada objeto indica dónde va, si se mece y con qué mejora aparece o desaparece:
   si:'x' → visible al restaurar x · no:'x' → visible mientras x siga sin restaurar */
(function () {
  'use strict';
  const B = window.BROTES;
  const { C, g, capa, corona, hoja, ondas, petalo, n1 } = B.papel;
  const azar = B.motor.azar;
  const ANCHO = 2400, ALTO = 1640, SUELO = 790;

  const pol = (pts, color, extra) => `<path d="M${pts.map((p) => p.map(n1).join(' ')).join('L')}Z" fill="${color}" ${extra || ''}/>`;
  const caja = (x, y, w, h, r, color, extra) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="${r}" fill="${color}" ${extra || ''}/>`;
  const raya = (d, color, w, extra) => `<path d="${d}" stroke="${color}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${extra || ''}/>`;

  /* ---------- flora ---------- */

  const peonia = (r, a, b, c) =>
    capa(ondas(r, 9, 0.12, a)) + capa(ondas(r * 0.76, 8, 0.13, b, 0.4)) + capa(ondas(r * 0.5, 6, 0.15, c, 0.2)) + `<g opacity=".8">${ondas(r * 0.24, 5, 0.15, a, 0.6)}</g>`;
  const ROSAS = ['#D95C86', '#EE86A6', '#FBB6C8'], CORALES = ['#E0604A', '#F38A6B', '#FBB89B'], MALVAS = ['#8C62C6', '#A985DB', '#CDB3EE'], CREMAS = ['#E9B04A', '#F6CC70', '#FCE5A6'];
  const flor5 = (r, c, centro) => corona(5, r, r * 0.42, c) + `<circle r="${n1(r * 0.27)}" fill="${centro || C.sol}"/>`;
  const margarita = (r) => capa(corona(9, r, r * 0.26, '#fff')) + `<circle r="${n1(r * 0.36)}" fill="${C.sol}"/>`;
  function hortensia(r, rnd, tonos) {
    let s = ondas(r * 0.93, 10, 0.08, tonos[0]);
    for (let i = 0; i < 26; i++) {
      const a = rnd() * 6.28, d = Math.sqrt(rnd()) * r * 0.86;
      s += g(Math.cos(a) * d, Math.sin(a) * d, r / 34, rnd() * 90, corona(4, 9, 4.6, tonos[1 + Math.floor(rnd() * 2)]) + `<circle r="1.4" fill="${C.crema}"/>`);
    }
    return capa(s);
  }
  const AZULES = ['#3F78BF', '#5E9BDB', '#8FC1EE'];
  const lavanda = (h) => raya(`M0 0V${-h}`, C.hoja, 3) + [0, 1, 2, 3, 4, 5].map((i) => g(0, -h * (0.42 + i * 0.105), 1 - i * 0.09, 0, `<ellipse cx="-4.5" cy="0" rx="5.4" ry="4.2" fill="${C.lila}"/><ellipse cx="4.5" cy="-2" rx="5.4" ry="4.2" fill="${C.lilaClara}"/>`)).join('');

  // Follaje: nube de papel con hojas sueltas.
  function arbusto(w, h, rnd, tonos, flores) {
    let s = '';
    const n = Math.max(3, Math.round(w / 46)), id = 'ab' + Math.round(w * 7 + h * 13);
    for (let fila = 0; fila < 3; fila++) {
      let c = '';
      for (let i = 0; i <= n; i++) {
        const x = (i / n - 0.5) * (w - h * 0.7) * (1 - fila * 0.1), arco = 1 - Math.pow((i / n - 0.5) * 2, 2) * 0.55;
        const r = h * (0.36 - fila * 0.05) * (0.85 + rnd() * 0.3);
        c += g(x, -h * (0.66 - fila * 0.2) * arco - r * 0.05, 1, 0, ondas(r, 9, 0.11, tonos[fila], rnd()));
      }
      c += caja(-w * (0.5 - fila * 0.05), -h * 0.3, w * (1 - fila * 0.1), h * 0.34, 26, tonos[fila]);
      s += capa(c);
      for (let k = 0; k < n * 2; k++) s += g((rnd() - 0.5) * w * 0.8, -h * (0.15 + rnd() * 0.6), 0.55, rnd() * 360, hoja(20, 6, tonos[(fila + 1) % 3], tonos[fila]));
    }
    (flores || []).forEach((f) => (s += g(f[0] * w, f[1] * h, 1, 0, f[2])));
    return `<clipPath id="${id}"><rect x="${-w}" y="${-h * 2}" width="${w * 2}" height="${h * 2}"/></clipPath><g clip-path="url(#${id})">${s}</g>`;
  }
  const VERDE = ['#3E8557', '#549C62', '#6FB26D'], LIMA = ['#5C9E4E', '#7DB95B', '#A0D070'], SECO = ['#5F6B4E', '#75795A', '#8A8764'], OCRE = ['#7A6A48', '#927C52', '#A89262'];

  function ramas(h, rnd, color) {
    let s = '';
    for (let i = 0; i < 6; i++) {
      const x = (rnd() - 0.5) * h * 0.9, y = -h * (0.6 + rnd() * 0.4), m = x * 0.3 + (rnd() - 0.5) * 20;
      s += raya(`M${n1(x * 0.15)} 0Q${n1(m)} ${n1(y * 0.6)} ${n1(x)} ${n1(y)}M${n1(m * 0.9)} ${n1(y * 0.55)}l${n1((rnd() - 0.5) * 34)} ${n1(-14 - rnd() * 16)}`, color, 4.5);
      if (rnd() < 0.7) s += g(x, y, 0.8, rnd() * 360, hoja(20, 7, '#A8834E', '#8A693C'));
    }
    return s;
  }
  const maceta = (w, h, c) => {
    const t = c || [C.terracotaClara, C.terracota, C.terracotaHonda];
    return capa(pol([[-w / 2, -h], [w / 2, -h], [w * 0.36, 0], [-w * 0.36, 0]], t[1])) + pol([[w * 0.12, -h], [w / 2, -h], [w * 0.36, 0], [w * 0.1, 0]], t[2], 'opacity=".5"') + capa(caja(-w * 0.56, -h * 1.06, w * 1.12, h * 0.26, 5, t[0]));
  };
  const BLANCA = ['#F4EEDC', '#E3DBC4', '#C4BA9E'], AZUL = ['#8FC5D8', '#6BAAC4', '#4D8AA6'], VERDEAGUA = ['#A9DCC5', '#7FC3A6', '#5AA085'];

  const helecho = (l, n, a, b) => {
    let s = '';
    for (let i = 0; i < n; i++) {
      const ang = -78 + (156 / (n - 1)) * i;
      let f = raya(`M0 0Q${ang * 0.1} ${-l * 0.6} 0 ${-l}`, b, 2.6);
      for (let k = 2; k < 9; k++) f += g(0, (-l * k) / 9, (1.15 - k * 0.09) * (l / 80), 60, hoja(24, 5, a, b)) + g(0, (-l * k) / 9, (1.15 - k * 0.09) * (l / 80), -60, hoja(24, 5, a, b));
      s += g(0, 0, 1, ang, f);
    }
    return s;
  };
  function monstera(l, a, b) {
    const m = `M0 0C${l * 0.62} ${-l * 0.02} ${l * 0.72} ${-l * 0.62} 0 ${-l}C${-l * 0.72} ${-l * 0.62} ${-l * 0.62} ${-l * 0.02} 0 0Z`;
    let cortes = '';
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) cortes += `<path d="M${s * l * 0.13} ${-l * (0.2 + i * 0.17)}L${s * l * 0.62} ${-l * (0.17 + i * 0.21)}L${s * l * 0.6} ${-l * (0.26 + i * 0.2)}Z" fill="black"/>`;
    const id = 'm' + Math.round(l * 10) + a.slice(1);
    return `<mask id="${id}"><rect x="${-l}" y="${-l * 1.1}" width="${l * 2}" height="${l * 1.2}" fill="white"/>${cortes}</mask><g mask="url(#${id})"><path d="${m}" fill="${a}"/></g>` + raya(`M0 8V${-l * 0.86}`, b, l * 0.03);
  }

  /* ---------- fondo: paisaje, estructura y suelo ---------- */

  function paisaje() {
    const r = azar(11);
    let s = `<defs><linearGradient id="ci" x2="0" y2="1"><stop offset="0" stop-color="#BFE3E6"/><stop offset=".6" stop-color="#E9F3D8"/><stop offset="1" stop-color="#F9EFC4"/></linearGradient></defs>${caja(0, 0, ANCHO, 860, 0, 'url(#ci)')}`;
    s += `<circle cx="1370" cy="250" r="92" fill="#FFF3B8"/><circle cx="1370" cy="250" r="66" fill="#FFE58A"/>`;
    const nube = (x, y, k) => g(x, y, k, 0, capa(`<path d="M-70 22C-104 22 -100 -16 -62 -14C-54 -50 8 -54 22 -22C46 -40 84 -22 78 0C104 0 100 24 76 22Z" fill="#FFFDF3"/>`));
    s += nube(300, 330, 1.1) + nube(1010, 210, 0.9) + nube(1840, 340, 1.2) + nube(1560, 420, 0.7);
    const colina = (y, a, c, f) => { let d = `M0 860V${y}`; for (let x = 0; x <= ANCHO; x += 120) d += `L${x} ${n1(y + Math.sin(x / f) * a + Math.sin(x / (f * 0.43)) * a * 0.4)}`; return `<path d="${d}V860Z" fill="${c}" stroke-linejoin="round"/>`; };
    s += capa(colina(560, 46, '#C9DDBE', 300)) + capa(colina(630, 36, '#AFCFA8', 210));
    for (let i = 0; i < 34; i++) {
      const x = r() * ANCHO, h = 90 + r() * 110;
      s += capa(r() < 0.45 ? `<path d="M${n1(x)} ${n1(720 - h * 1.5)}L${n1(x + h * 0.36)} 730H${n1(x - h * 0.36)}Z" fill="#8FBB95"/>` : g(x, 720 - h * 0.7, 1, 0, ondas(h * 0.42, 9, 0.1, ['#94C08F', '#A3CB94', '#86B48D'][i % 3], r())));
    }
    return s + colina(735, 14, '#86B07F', 170);
  }

  // Contorno del edificio: ala, cúpula y ala.
  const perfil = 'M-20 800V470C40 330 280 262 520 300C690 326 800 390 850 470V430C850 210 1000 74 1200 74C1400 74 1550 210 1550 430V470C1600 390 1710 326 1880 300C2120 262 2360 330 2420 470V800Z';
  function estructura(rota) {
    const r = azar(rota ? 5 : 6);
    const hierro = rota ? '#5C7A68' : '#4E8468', claro = rota ? '#8DA08C' : '#8CC0A0', pared = rota ? '#33493F' : '#7FB28E';
    // Lo que queda fuera del perfil es el fondo oscuro de la sala.
    let s = `<path d="M-20 -20H2420V860H-20ZM-20 800V470C40 330 280 262 520 300C690 326 800 390 850 470V430C850 210 1000 74 1200 74C1400 74 1550 210 1550 430V470C1600 390 1710 326 1880 300C2120 262 2360 330 2420 470V800Z" fill-rule="evenodd" fill="${pared}"/>`;
    // Follaje que abraza el edificio por fuera.
    const copa = rota ? [['#2B4038', '#263A33'], ['#374F41', '#324839'], ['#46604A', '#3F5743']] : [['#5F9C74', '#589269'], ['#74B07C', '#6AA674'], ['#8FC68A', '#84BC82']];
    let fo = '';
    const alero = (x) => { const d = Math.abs(x - 1200); return d < 350 ? 74 + 356 * (1 - Math.sqrt(Math.max(0, 1 - (d / 350) ** 2))) : 292 + Math.abs(((d - 780) / 420)) ** 2 * 150; };
    for (let k = 0; k < 3; k++) {
      let c = '';
      for (let x = -40; x <= ANCHO + 40; x += 62) {
        const tope = alero(x) - [150, 78, 14][k] + (r() - 0.5) * 60;
        c += g(x, tope, 1, 0, ondas(62 + r() * 26, 10, 0.12, copa[k][Math.floor(r() * 2)], r()));
        for (let y = tope + 60; y < tope + 190; y += 60) c += g(x, y, 1, 0, ondas(56, 9, 0.1, copa[k][0], r()));
      }
      fo += capa(c);
      for (let i = 0; i < 90; i++) { const x = r() * ANCHO; fo += g(x, alero(x) - [170, 96, 30][k] + (r() - 0.5) * 90, 1.1, r() * 360, hoja(34, 11, copa[k][0], copa[Math.min(2, k + 1)][1])); }
      if (!rota) for (let i = 0; i < 14; i++) { const x = r() * ANCHO; fo += g(x, alero(x) - [160, 84, 26][k] + (r() - 0.5) * 60, 1, r() * 60, capa(flor5(13 + r() * 6, ['#FBD3DC', '#FFF6E0', '#FFE58A'][i % 3], '#E9A23B'))); }
    }
    s += `<clipPath id="fu"><path clip-rule="evenodd" d="M-20 -20H2420V860H-20ZM-20 800V470C40 330 280 262 520 300C690 326 800 390 850 470V430C850 210 1000 74 1200 74C1400 74 1550 210 1550 430V470C1600 390 1710 326 1880 300C2120 262 2360 330 2420 470V800Z"/></clipPath><g clip-path="url(#fu)">${fo}</g>`;
    s += `<clipPath id="pf"><path d="${perfil}"/></clipPath><g clip-path="url(#pf)">`;
    s += `<rect width="2400" height="860" fill="${rota ? '#5E7D7B' : '#DDF3EE'}" opacity="${rota ? 0.5 : 0.16}"/>`;
    for (let i = 0; i < 22; i++) {
      const x = r() * ANCHO, y = 160 + r() * 420;
      s += pol([[x, y], [x + 44, y], [x - 60, y + 190], [x - 104, y + 190]], '#fff', `opacity="${rota ? 0.08 : 0.3}"`);
    }
    if (rota) {
      const hueco = (x, y, k) => g(x, y, k, 0, pol([[-46, -38], [-8, -58], [6, -26], [44, -44], [34, 4], [54, 38], [8, 26], [-14, 56], [-26, 18], [-54, 12]], '#2C3E3C') + raya('M-46 -38l-34 -26M44 -44l28 -34M54 38l36 26M-14 56l-12 40M-54 12l-40 10', '#E4F1EC', 3.4, 'opacity=".75"'));
      s += hueco(1010, 380, 0.95) + hueco(1395, 520, 1.1) + hueco(1290, 250, 0.7) + hueco(330, 480, 1.2) + hueco(2010, 460, 1.2) + hueco(1760, 560, 0.9) + hueco(640, 600, 0.8);
      for (let i = 0; i < 26; i++) s += `<ellipse cx="${n1(r() * ANCHO)}" cy="${n1(600 + r() * 190)}" rx="${n1(40 + r() * 70)}" ry="${n1(16 + r() * 34)}" fill="#5F7A57" opacity=".34"/>`;
    }
    // Montantes
    const barra = (d, w) => raya(d, hierro, w) + raya(d, claro, w * 0.32, `transform="translate(${-w * 0.18} 0)"`);
    let m = '';
    for (const x of [100, 220, 340, 460, 580, 700, 1700, 1820, 1940, 2060, 2180, 2300]) m += barra(`M${x} 260V800`, 9);
    for (const x of [960, 1080, 1200, 1320, 1440]) m += barra(`M${x} 430V800`, 10);
    for (const k of [-300, -160, 0, 160, 300]) m += barra(`M1200 80Q${1200 + k * 0.95} ${170 + Math.abs(k) * 0.12} ${1200 + k * 0.8} 430`, 9);
    m += barra('M0 610H2400', 9) + barra('M0 470H850M1550 470H2400', 12) + barra('M850 430H1550', 17);
    m += barra('M905 270Q1200 196 1495 270', 8);
    s += capa(m) + '</g>';
    s += capa(raya(perfil.replace('Z', ''), hierro, 26)) + raya(perfil.replace('Z', ''), claro, 7);
    s += capa(raya('M850 470V800M1550 470V800', hierro, 24)) + raya('M846 470V800M1546 470V800', claro, 6);
    // Remate de la cúpula
    s += capa(g(1200, 72, 1, 0, `<circle r="25" fill="${hierro}"/>` + corona(8, 21, 6, claro) + `<circle r="6" fill="${rota ? '#A9A27C' : C.sol}"/>`));
    if (rota) {
      const tabla = (x, y, w, a) => g(x, y, 1, a, capa(caja(-w / 2, -15, w, 30, 4, '#97744F')) + raya(`M${-w / 2 + 16} -4H${w / 2 - 30}M${-w / 2 + 40} 6H${w / 2 - 14}`, '#7A5B3C', 2.4) + `<circle cx="${-w / 2 + 9}" r="3" fill="#4B3A29"/><circle cx="${w / 2 - 9}" r="3" fill="#4B3A29"/>`);
      s += tabla(1395, 500, 200, -14) + tabla(1390, 552, 180, 8) + tabla(330, 470, 210, 10) + tabla(2010, 470, 220, -9) + tabla(1010, 388, 170, 16);
    }
    // Zócalo de ladrillo
    s += capa(caja(-10, 742, 2420, 80, 0, rota ? '#8C7566' : '#D08B68'));
    for (let f = 0; f < 3; f++) for (let x = -20 + (f % 2) * 30; x < ANCHO; x += 60) s += caja(x + 2, 747 + f * 18, 56, 14, 3, rota ? ['#97806F', '#7F6A5C', '#8C7566'][(x + f) % 3 | 0] : ['#DC9A76', '#C67F5D', '#E3A884'][Math.floor(r() * 3)]);
    s += capa(caja(-10, 732, 2420, 14, 4, rota ? '#A89C86' : '#F0E3C6'));
    return s;
  }

  // Eje del camino principal según la altura.
  const eje = (y) => { const t = (y - 850) / 650; return { x: 1200 + Math.sin(t * 4.4 + 0.2) * (34 + t * 46), w: 84 + t * 190 }; };
  function suelo(limpio) {
    const r = azar(21);
    const base = limpio ? '#8DBF77' : '#6F7F5B', sombra = limpio ? '#7CB06B' : '#606F50';
    let s = caja(0, 0, ANCHO, 860, 0, base);
    for (let i = 0; i < 190; i++) {
      const y = 10 + r() * 840, k = 0.4 + (y / 700) * 1.1;
      s += g(r() * ANCHO, y, k, 0, limpio || r() < 0.5 ? raya('M-9 0Q-10 -10 -15 -15M0 0V-19M9 0Q10 -10 15 -15', i % 3 ? sombra : (limpio ? '#A5D38B' : '#83906A'), 4) : `<ellipse rx="34" ry="10" fill="${sombra}"/>`);
    }
    const Y = (y) => y - SUELO;
    const izq = [], der = [], izq2 = [], der2 = [];
    for (let y = 900; y <= 1680; y += 20) { const e = eje(Math.max(y, 850)); izq.push([e.x - e.w - 14, Y(y)]); der.unshift([e.x + e.w + 14, Y(y)]); }
    const lado = (s0) => { for (let i = 0; i <= 16; i++) { const t = i / 16; (s0 < 0 ? izq2 : der2).push([1200 + s0 * (90 + t * 1200), 1010 + Math.sin(t * 5) * 22 + t * 46]); } };
    lado(-1); lado(1);
    const tierra = limpio ? '#B79B74' : '#5E5344';
    for (const v of [izq2, der2]) s += capa(pol([...v.map((p) => [p[0], Y(p[1] - 42)]), ...v.slice().reverse().map((p) => [p[0], Y(p[1] + 42)])], tierra));
    s += capa(pol([...izq, ...der], tierra) + `<ellipse cx="1200" cy="${Y(905)}" rx="255" ry="82" fill="${tierra}"/>`);
    const tonos = limpio ? ['#F3E9CF', '#E9DDBE', '#FAF3DF', '#E2D3B2', '#EFE0C6'] : ['#8B8A78', '#7C7C6D', '#97947F', '#6E7063'];
    const losa = (x, y, rx, ry) => {
      if (!limpio && r() < 0.24) return '';
      let d = ''; const n = 7, a0 = r() * 6; const p = [];
      for (let i = 0; i < n; i++) { const a = a0 + (i / n) * 6.283, q = 0.86 + r() * 0.2; p.push([x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q]); }
      for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; d += (i ? 'Q' + n1(a[0]) + ' ' + n1(a[1]) + ' ' : 'M') + n1(m[0]) + ' ' + n1(m[1]); if (!i) continue; }
      d += `Q${n1(p[0][0])} ${n1(p[0][1])} ${d.slice(1, d.indexOf('Q'))}`;
      let e = `<path d="${d}Z" fill="${tonos[Math.floor(r() * tonos.length)]}"/>`;
      if (!limpio && r() < 0.35) e += raya(`M${n1(x - rx * 0.4)} ${n1(y - ry * 0.4)}l${n1(rx * 0.4)} ${n1(ry * 0.5)} ${n1(rx * 0.3)} ${n1(ry * 0.1)}`, '#5B5C50', 2.4);
      return e;
    };
    let ls = '';
    for (const v of [izq2, der2]) for (let i = 0; i < v.length - 1; i++) for (let k = 0; k < 3; k++) ls += losa(v[i][0] + (v[i + 1][0] - v[i][0]) * (0.2 + (k % 2) * 0.5), Y(v[i][1] - 25 + k * 25), 27, 11.5);
    for (let a = 0; a < 26; a++) ls += losa(1200 + Math.cos(a / 26 * 6.283) * 218, Y(905 + Math.sin(a / 26 * 6.283) * 64), 25, 13);
    for (let y = 985; y < 1680; ) {
      const e = eje(y), h = 13 + ((y - 850) / 650) * 25, n = 4;
      for (let i = 0; i < n; i++) ls += losa(e.x - e.w + (e.w * 2 / n) * (i + 0.5) + (r() - 0.5) * 12, Y(y), e.w / n * 0.94, h);
      y += h * 2.06;
    }
    s += capa(ls);
    if (limpio) for (let i = 0; i < 90; i++) { const y = 60 + r() * 770, k = 0.5 + y / 900; s += g(r() * ANCHO, y, k, r() * 60, capa(flor5(11, ['#fff', '#FFE58A', '#FBB6C8', '#CDB3EE'][i % 4], '#E9A23B'))); }
    for (let i = 0; i < (limpio ? 70 : 120); i++) {
      const y = 860 + r() * 780, e = eje(y), x = limpio ? e.x + (r() < 0.5 ? -1 : 1) * (e.w + 8 + r() * 14) : r() * ANCHO, k = 0.5 + (y - 800) / 900;
      s += limpio ? g(x, Y(y), k * 0.9, 0, ondas(13, 7, 0.14, VERDE[i % 3], r()) + (i % 4 ? '' : g(4, -4, 0.5, 0, flor5(14, ['#FBB6C8', '#fff', '#FFE58A'][i % 3], '#E9A23B')))) : g(x, Y(y), k, r() * 360, hoja(24, 8, ['#B07A3E', '#9A6A3C', '#8C7A45'][i % 3], ['#8F5F2F', '#7D5330', '#746537'][i % 3]));
    }
    return s;
  }

  /* ---------- objetos ---------- */

  function fuente(ok) {
    const p = ok ? ['#F1EBDA', '#DDD4BD', '#BFB499'] : ['#A5A595', '#8A8B7C', '#6C6F63'];
    const agua = ok ? C.agua : '#5D6B4C', brillo = ok ? C.aguaClara : '#74805C';
    let s = capa(`<path d="M24 268C24 240 336 240 336 268V318C336 356 24 356 24 318Z" fill="${p[1]}"/>`) + `<path d="M250 252C300 256 336 262 336 270V318C336 334 300 344 250 346Z" fill="${p[2]}" opacity=".55"/>`;
    for (let i = 0; i < 6; i++) s += g(60 + i * 48, 312 + Math.sin(i / 5 * 3.14) * 12, 1, 0, capa(corona(6, 13, 5, p[0]) + `<circle r="4" fill="${p[2]}"/>`));
    s += capa(`<ellipse cx="180" cy="266" rx="164" ry="36" fill="${p[0]}"/>`) + `<ellipse cx="180" cy="267" rx="144" ry="27" fill="${agua}"/><ellipse cx="160" cy="262" rx="92" ry="13" fill="${brillo}" opacity=".7"/>`;
    s += capa(`<path d="M158 262C166 220 160 196 154 176H206C200 196 194 220 202 262Z" fill="${p[1]}"/>`) + `<path d="M184 176H206C200 196 194 220 202 262H186Z" fill="${p[2]}" opacity=".6"/>`;
    s += capa(`<path d="M88 156C96 192 264 192 272 156Z" fill="${p[1]}"/>`) + capa(`<ellipse cx="180" cy="156" rx="94" ry="20" fill="${p[0]}"/>`) + `<ellipse cx="180" cy="156" rx="78" ry="13" fill="${agua}"/>`;
    if (ok) {
      s += capa(`<path d="M166 154C172 130 168 116 164 104H196C192 116 188 130 194 154Z" fill="${p[1]}"/>`) + capa(`<path d="M132 88C138 112 222 112 228 88Z" fill="${p[1]}"/>`) + capa(`<ellipse cx="180" cy="88" rx="50" ry="11" fill="${p[0]}"/>`) + `<ellipse cx="180" cy="88" rx="39" ry="6.5" fill="${agua}"/>`;
      s += `<g opacity=".92">` + raya('M180 86C178 60 168 44 150 48C138 52 136 68 136 82M180 86C182 60 192 44 210 48C222 52 224 68 224 82M180 86V40', C.aguaClara, 6) + raya('M132 94C118 104 112 122 110 148M228 94C242 104 248 122 250 148', C.aguaClara, 7) + raya('M92 164C74 184 66 214 64 252M268 164C286 184 294 214 296 252M140 174C134 196 132 224 132 256M220 174C226 196 228 224 228 256', '#C9ECFA', 6) + '</g>';
      s += `<g fill="#E8F8FF">${[[64, 256], [132, 262], [228, 262], [296, 256], [110, 154], [250, 154]].map((q) => `<ellipse cx="${q[0]}" cy="${q[1]}" rx="13" ry="4.6"/>`).join('')}</g>`;
    } else {
      s += g(196, 156, 1, 24, capa(`<path d="M-14 0C-8 -20 -12 -32 -16 -40L-2 -46L6 -34L16 -40C12 -28 8 -18 14 0Z" fill="${p[1]}"/>`));
      s += raya('M70 290l22 18 -8 20M286 250l-20 26 10 24M176 196l12 18 -10 20', '#54574C', 4);
      s += raya('M30 330C60 300 40 270 78 262C110 256 96 230 140 236M330 330C312 306 322 286 300 270', '#4F6A46', 6) + [[52, 294, 20], [80, 260, 80], [118, 246, 30], [322, 300, -40], [302, 270, 10]].map((q) => g(q[0], q[1], 1, q[2], hoja(26, 9, '#6B8257', '#566D47'))).join('');
    }
    return s;
  }

  // Bancal de madera con flores: la pieza que más llena el jardín.
  function bancal(w, ok, semilla, tonos) {
    const r = azar(semilla), h = 74, y0 = 230;
    let s = '';
    const f = ok ? [C.maderaClara, C.madera, C.maderaHonda] : ['#8C7D66', '#77694F', '#5D523F'];
    s += capa(pol([[34, y0 - 34], [w - 34, y0 - 34], [w - 6, y0], [6, y0]], ok ? C.tierra : '#5C5140'));
    if (ok) {
      const filas = [[y0 - 30, 0.8], [y0 - 14, 0.94], [y0 + 4, 1.05]];
      filas.forEach(([y, k], fi) => {
        const n = Math.floor(w / 58);
        for (let i = 0; i < n; i++) {
          const x = 40 + ((w - 80) / (n - 1)) * i + (r() - 0.5) * 18, t = r();
          s += g(x, y, k, 0, g(0, -8, 1, 0, ondas(30, 8, 0.12, VERDE[fi], r())));
          if (fi === 0 && t < 0.45) s += g(x, y - 14, k, (r() - 0.5) * 16, lavanda(88 + r() * 30));
          else if (t < 0.7) { const p = tonos[Math.floor(r() * tonos.length)]; s += capa(raya(`M${n1(x)} ${y}V${n1(y - 50)}`, C.hojaHonda, 4)) + g(x, y - 50 - (2 - fi) * 20 - r() * 14, k, r() * 40, peonia(29 + r() * 7, p[0], p[1], p[2])); }
          else s += g(x, y - 40 - (2 - fi) * 14, k, 0, margarita(23)) + g(x + 20, y - 18, k * 0.7, r() * 50, capa(flor5(24, '#F58A5B')));
          s += g(x + 14, y - 12, 1, 40 + r() * 40, hoja(34, 10));
        }
      });
    } else {
      for (let i = 0; i < w / 80; i++) s += g(50 + i * 78 + r() * 14, y0 - 12, 0.95, 0, ramas(86 + r() * 40, r, '#6D5A42'));
      for (let i = 0; i < w / 70; i++) s += g(36 + i * 70, y0 - 4, 0.8, 0, ondas(22, 7, 0.14, SECO[i % 3], r()));
    }
    s += capa(caja(0, y0 - 2, w, h * 0.52, 5, f[0]) + caja(0, y0 + h * 0.5 - 2, w, h * 0.5, 5, f[1]));
    for (let i = 0; i < w / 90; i++) s += raya(`M${n1(24 + i * 90 + r() * 20)} ${y0 + 12}h${n1(24 + r() * 26)}M${n1(40 + i * 90)} ${y0 + h * 0.74}h${n1(20 + r() * 24)}`, f[2], 2.6, 'opacity=".55"');
    s += capa(caja(-4, y0 - 8, 22, h + 12, 5, f[1]) + caja(w - 18, y0 - 8, 22, h + 12, 5, f[1]));
    if (!ok) s += g(w * 0.62, y0 + 30, 1, 9, capa(caja(-50, -14, 100, 26, 4, '#9B8A6E')));
    return s;
  }

  function topiario(ok) {
    const r = azar(33);
    let s = capa(raya('M110 262V160', ok ? C.maderaHonda : '#6B5B45', 13));
    if (ok) {
      s += g(110, 108, 1, 0, capa(ondas(82, 15, 0.07, '#5C9E4E')) + capa(g(-5, -7, 1, 0, ondas(70, 14, 0.07, '#79B75B', 0.4))) + g(-16, -20, 1, 0, ondas(44, 11, 0.09, '#97CC70', 0.2)));
      for (let i = 0; i < 9; i++) { const a = r() * 6.28, d = 24 + r() * 46; s += g(110 + Math.cos(a) * d, 106 + Math.sin(a) * d, 1, r() * 70, capa(flor5(13, ['#fff', '#FBB6C8', '#FFD0A0'][i % 3], C.solHondo))); }
    } else s += g(110, 176, 1, 0, ramas(130, r, '#6B5B45')) + g(84, 110, 1, 0, ondas(26, 8, 0.12, SECO[0])) + g(136, 88, 1, 0, ondas(20, 8, 0.12, SECO[1]));
    return s + g(110, 330, 1, 0, maceta(104, 76, ok ? BLANCA : ['#A09C8A', '#8B8776', '#6F6C5E']));
  }

  function farol(ok) {
    const h = ok ? '#3F6B55' : '#55655A';
    return capa(caja(54, 118, 12, 250, 5, h) + `<path d="M34 372H86L78 350H42Z" fill="${h}"/>`) + capa(`<path d="M30 40H90L80 118H40Z" fill="${h}"/>`) +
      `<path d="M39 48H81L73 110H47Z" fill="${ok ? '#FFE58A' : '#74807A'}"/>` + (ok ? `<ellipse cx="60" cy="82" rx="11" ry="19" fill="#FFF8D8"/>` : raya('M48 54l14 20 -8 14 10 16', '#A9B5AE', 2.6)) +
      raya('M60 46V112', h, 3.6) + capa(`<path d="M22 42L60 10L98 42Z" fill="${h}"/>`) + `<circle cx="60" cy="10" r="7" fill="${ok ? C.sol : h}"/>`;
  }

  function guirnalda() {
    let s = '', p = 'M10 26';
    const y = (t) => 26 + Math.sin((t % 1) * Math.PI) * 62;
    for (let i = 1; i <= 60; i++) p += `L${n1(10 + i * 11)} ${n1(y((i / 60) * 2.999))}`;
    s += raya(p, '#3F6B55', 4);
    for (let i = 1; i < 24; i++) {
      const t = i / 24, x = 10 + t * 660, yy = y(t * 2.999);
      if (i % 4 === 2) s += g(x, yy, 1, 0, capa(raya('M0 0V14', '#3F6B55', 3) + `<path d="M-16 20C-16 10 16 10 16 20V44C16 54 -16 54 -16 44Z" fill="${['#F58A5B', '#EE86A6', '#8FC5D8'][(i >> 2) % 3]}"/>` + `<path d="M-6 13V51M6 13V51" stroke="#fff" stroke-width="2" opacity=".5"/><rect x="-9" y="10" width="18" height="6" rx="2" fill="#3F6B55"/>`));
      else s += g(x, yy, 1, 0, `<circle cy="9" r="6.5" fill="#FFE58A"/><circle cy="8" r="3" fill="#fff"/>`);
    }
    return s;
  }

  function estanque(ok) {
    const p = ok ? ['#EFE7D2', '#DDD2B8', '#C9BC9D'] : ['#8F8E7D', '#7B7B6C', '#6A6B5E'], r = azar(41);
    let s = capa(`<ellipse cx="330" cy="150" rx="296" ry="104" fill="${ok ? '#6E9E62' : '#5B6149'}"/>`);
    s += capa(`<ellipse cx="330" cy="146" rx="262" ry="82" fill="${ok ? C.aguaHonda : '#4A4F3B'}"/>`) + `<ellipse cx="330" cy="154" rx="250" ry="72" fill="${ok ? C.agua : '#5F6548'}"/>`;
    if (ok) {
      s += `<g stroke="${C.aguaClara}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"><path d="M170 130q34 -10 70 0M390 186q44 12 84 -2M300 110q26 -7 50 0M210 192q30 9 58 0"/></g>`;
      const nen = (x, y, k, f) => g(x, y, k, 0, capa(`<path d="M0 0L38 -7A40 17 0 1 1 30 -12Z" fill="#5FAE5B"/>`) + (f ? g(-4, -8, 1, 0, capa(corona(9, 25, 6, '#F58FB2') + corona(7, 17, 5, '#FFD3E0', 20) + `<circle r="4.6" fill="${C.sol}"/>`)) : ''));
      s += nen(200, 160, 1, 1) + nen(424, 134, 0.9, 1) + nen(286, 190, 0.8) + nen(478, 172, 0.7) + nen(250, 122, 0.6);
      s += g(350, 162, 1, -12, capa(`<path d="M-30 0C-14 -14 12 -12 24 0C12 11 -14 12 -30 0Z" fill="#F58A3C"/><path d="M-26 0L-46 -11V11Z" fill="#F7A75B"/>`) + `<path d="M-6 -8Q4 0 -6 8" stroke="#fff" stroke-width="5" fill="none"/><circle cx="15" cy="-2.5" r="2.4" fill="${C.carbon}"/>`);
    } else {
      s += `<ellipse cx="280" cy="160" rx="120" ry="24" fill="#737A55"/><ellipse cx="450" cy="140" rx="60" ry="15" fill="#737A55"/>`;
      s += g(390, 160, 1, 20, capa(caja(-40, -8, 80, 15, 4, '#85694A'))) + g(230, 140, 1.2, 70, hoja(28, 9, '#A8834E', '#8A693C'));
    }
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * 6.283, k = 0.86 + Math.sin(a) * 0.16;
      if (!ok && r() < 0.25) continue;
      s += g(330 + Math.cos(a) * 280, 150 + Math.sin(a) * 92, k, 0, capa(`<ellipse rx="${n1(29 + r() * 8)}" ry="${n1(18 + r() * 5)}" fill="${p[i % 3]}"/>`));
    }
    for (const x of [60, 92, 590]) s += ok ? g(x, 130, 1, (x - 330) / 40, raya('M0 0V-104M12 0Q14 -50 24 -78M-12 0Q-16 -40 -26 -64', C.hoja, 5) + capa(caja(-6, -106, 12, 36, 6, '#8A552C'))) : g(x, 130, 0.9, 0, ramas(90, r, '#6D5A42'));
    return s;
  }

  function puente(ok) {
    const c = ok ? ['#E07A5F', '#C9614A', '#F2A48B'] : ['#7F6C58', '#6B5A48', '#94806A'];
    let s = '';
    const y = (t) => 130 - Math.sin(t * Math.PI) * 58;
    let ar = 'M20 150', ab = '';
    for (let i = 0; i <= 14; i++) { const t = i / 14; ar += `L${n1(20 + t * 380)} ${n1(y(t) + 10)}`; ab = `L${n1(20 + t * 380)} ${n1(y(t) + 44)}` + ab; }
    s += capa(`<path d="${ar}${ab}Z" fill="${c[1]}"/>`);
    for (let i = 0; i < 14; i++) { if (!ok && (i === 5 || i === 6 || i === 10)) continue; const t = (i + 0.5) / 14; s += g(20 + t * 380, y(t) + 22, 1, Math.cos(t * Math.PI) * -24, capa(caja(-12.5, -15, 25, 30, 4, ok ? C.maderaClara : '#8F7E68'))); }
    let ba = '';
    for (let i = 0; i <= 12; i++) { const t = i / 12; ba += (i ? 'L' : 'M') + n1(20 + t * 380) + ' ' + n1(y(t) - 40); }
    for (let i = 0; i <= 6; i++) { if (!ok && i === 3) continue; const t = i / 6; s += capa(caja(20 + t * 380 - 6, y(t) - 50, 12, 74, 5, c[0])) + `<circle cx="${n1(20 + t * 380)}" cy="${n1(y(t) - 52)}" r="8" fill="${c[2]}"/>`; }
    return s + capa(raya(ok ? ba : ba.split('L').slice(0, 6).join('L'), c[0], 9));
  }

  const sauce = (ok) => {
    const r = azar(51);
    let s = capa(`<path d="M150 470C164 380 146 320 168 220L200 220C196 320 206 390 226 470Z" fill="${ok ? C.maderaHonda : '#5E5140'}"/>` + raya('M182 270C150 220 110 210 84 190M186 250C220 200 262 196 288 178M184 230V130', ok ? C.maderaHonda : '#5E5140', 15));
    if (!ok) { for (const [x, y, a] of [[84, 192, -50], [288, 180, 46], [184, 134, 0], [130, 208, -20]]) s += g(x, y, 1, a, ramas(84, r, '#5E5140')); return s; }
    s += capa(g(180, 124, 1, 0, ondas(104, 13, 0.1, '#4E9658')) + g(90, 176, 1, 0, ondas(70, 11, 0.1, '#5AA35E')) + g(280, 170, 1, 0, ondas(74, 11, 0.1, '#5AA35E')));
    s += capa(g(150, 100, 1, 0, ondas(72, 11, 0.1, '#74B768')) + g(238, 118, 1, 0, ondas(58, 10, 0.1, '#74B768')));
    for (let i = 0; i < 15; i++) { const x = 34 + i * 22.5, l = 90 + Math.sin(i * 1.7) * 40 + 40; let t = raya(`M0 0Q${n1((r() - 0.5) * 20)} ${n1(l / 2)} 0 ${n1(l)}`, '#4E9658', 3); for (let k = 1; k < 7; k++) t += g(0, (l * k) / 7, 0.8, k % 2 ? 140 : -140, hoja(21, 6, '#94CC78', '#74B768')); s += g(x, 186 + Math.sin(i) * 14, 1, 0, t); }
    return s;
  };

  function estanteria(ok) {
    const c = ok ? [C.maderaClara, C.madera, C.maderaHonda] : ['#857560', '#6F614D', '#5A4E3D'], r = azar(61);
    let s = capa(caja(20, 30, 16, 390, 4, c[2]) + caja(404, 30, 16, 390, 4, c[2]));
    const balda = (y, a) => g(220, y, 1, a || 0, capa(caja(-212, 0, 424, 17, 4, c[0])) + raya('M-180 9h80M-40 8h60M90 10h70', c[1], 2.4));
    if (ok) {
      const fila = (y, l) => l.forEach(([x, t]) => (s += g(x, y, 1, 0, t)));
      fila(130, [[72, g(0, -44, 1, 0, helecho(56, 7, '#79BC6C', '#4F9A5B')) + maceta(52, 44)], [164, g(0, -40, 1, 0, ondas(30, 9, 0.12, VERDE[1]) + g(-10, -14, 1, 0, capa(flor5(17, '#FBB6C8'))) + g(13, -10, 1, 0, capa(flor5(15, '#fff')))) + maceta(50, 40, AZUL)], [262, g(0, -38, 1, 0, [-30, 0, 30].map((a) => g(0, 0, 1, a, hoja(66, 13, '#8FCB7A', '#4F9A5B'))).join('')) + maceta(54, 42, BLANCA)], [360, g(0, -58, 0.7, 0, peonia(34, ...CORALES)) + g(0, -34, 0.8, 0, ondas(24, 8, 0.12, VERDE[2])) + maceta(48, 38)]]);
      s += balda(130);
      fila(264, [[84, caja(-34, -62, 68, 62, 8, '#CDE9F2', 'opacity=".9"') + `<path d="M-30 -30H30V-4H-30Z" fill="#8A6B4A"/>` + g(0, -28, 0.8, 0, hoja(24, 8)) + caja(-26, -72, 52, 12, 4, C.madera)], [190, g(0, -52, 1, 0, B.papel.capa(`<path d="M-24 14C-30 -30 -14 -46 0 -46C14 -46 30 -30 24 14Z" fill="#57AE68"/>`) + raya('M-10 -36V8M0 -42V10M10 -36V8', '#3F8F5B', 2.6) + g(0, -46, 1, 0, flor5(12, '#FF8FA8'))) + maceta(56, 40, VERDEAGUA)], [292, g(0, -40, 1, 0, lavanda(76) + g(-13, 0, 1, -10, lavanda(62)) + g(13, 0, 1, 10, lavanda(66))) + maceta(52, 42)], [368, caja(-24, -48, 48, 48, 6, '#F5C36B') + caja(-30, -52, 60, 11, 4, '#E0A440') + g(0, -22, 0.55, 0, flor5(24, '#fff', '#E0604A'))]]);
      s += balda(264);
      fila(402, [[90, g(0, -54, 1, 0, arbusto(110, 74, r, LIMA)) + maceta(76, 58, BLANCA)], [220, g(0, 0, 1, 0, [0, 1, 2].map((i) => g(0, -i * 24, 1, 0, maceta(58 - i * 3, 34))).join(''))], [342, g(0, -50, 1, 0, helecho(82, 9, '#94CC78', '#549C62')) + maceta(72, 54, AZUL)]]);
      s += balda(402);
    } else {
      s += g(120, 130, 1, 0, maceta(50, 40, ['#A08873', '#8D7560', '#6F5C4B']) + g(0, -34, 0.6, 0, ramas(80, r, '#6D5A42'))) + balda(130, 0) + g(300, 236, 1, 78, maceta(48, 40, ['#A08873', '#8D7560', '#6F5C4B'])) + balda(258, 7);
      s += pol([[180, 402], [206, 372], [228, 402]], '#8D7560') + pol([[250, 402], [268, 384], [290, 402]], '#A08873') + balda(402);
      s += raya('M36 60Q80 110 40 170M404 80Q360 120 404 180', '#D8DED3', 2, 'opacity=".5"');
    }
    return s;
  }

  function mesa(ok) {
    const c = ok ? [C.maderaClara, C.madera, C.maderaHonda] : ['#857560', '#6F614D', '#5A4E3D'];
    let s = capa(caja(40, 150, 20, 130, 4, c[2]) + caja(340, 150, 20, ok ? 130 : 92, 4, c[2]) + (ok ? caja(48, 222, 304, 14, 4, c[1]) : ''));
    if (ok) {
      s += g(96, 222, 1, 0, maceta(54, 42) ) + g(170, 222, 1, 0, capa(`<path d="M-34 0C-42 -40 -20 -46 -18 -56H18C20 -46 42 -40 34 0Z" fill="#E9D9B4"/>`) + g(0, -18, 0.8, 0, hoja(24, 9))) + g(280, 222, 1, 0, maceta(60, 36, AZUL));
      s += g(200, 138, 1, 0, capa(pol([[-190, 0], [190, 0], [204, 20], [-204, 20]], c[0])) );
      s += g(90, 140, 1, 0, capa(caja(-52, -26, 104, 28, 5, '#8A6B4A')) + [-36, -12, 12, 36].map((x) => g(x, -24, 0.9, 0, g(0, 0, 1, 38, hoja(24, 8)) + g(0, 0, 1, -38, hoja(24, 8)))).join(''));
      s += g(210, 140, 1, 0, g(0, -44, 1, 0, capa(corona(12, 36, 8, C.solHondo) + corona(12, 32, 7, C.sol, 15) + `<circle r="14" fill="#8A552C"/>`)) + raya('M0 -8V-30', C.hoja, 5) + maceta(46, 30, VERDEAGUA));
      s += g(314, 140, 0.78, 0, g(-50, -88, 1, 0, B.personajes.especiales.regadera()));
    } else s += g(200, 150, 1, 5, capa(pol([[-190, 0], [190, 0], [204, 20], [-204, 20]], c[0])) + raya('M-120 10h90M20 9h110', c[1], 3)) + g(150, 142, 1, 84, maceta(46, 38, ['#A08873', '#8D7560', '#6F5C4B']));
    return s;
  }

  const setitas = (ok) => {
    const r = azar(71);
    if (!ok) return g(150, 190, 1, 0, capa(caja(-110, -44, 220, 44, 20, '#6E5B47')) + `<ellipse cx="104" cy="-22" rx="15" ry="21" fill="#8D7A61"/>` + g(-30, -40, 0.8, 0, ramas(80, r, '#6D5A42')));
    const s1 = (x, y, k, c) => g(x, y, k, 0, capa(`<path d="M-13 -36H13C10 -20 16 -8 14 0H-14C-16 -8 -10 -20 -13 -36Z" fill="#FBEBD0"/>`) + capa(`<path d="M-38 -32C-38 -66 38 -66 38 -32C38 -25 -38 -25 -38 -32Z" fill="${c}"/>`) + `<ellipse cx="-14" cy="-46" rx="6" ry="4.4" fill="${C.crema}"/><ellipse cx="11" cy="-50" rx="5" ry="3.6" fill="${C.crema}"/><ellipse cx="22" cy="-38" rx="4.6" ry="3.6" fill="${C.crema}"/>`);
    return g(150, 200, 1, 0, capa(caja(-120, -44, 240, 44, 20, C.maderaHonda)) + `<ellipse cx="112" cy="-22" rx="15" ry="21" fill="${C.maderaClara}"/><ellipse cx="112" cy="-22" rx="8" ry="12" fill="${C.madera}"/>` + ondas(1, 5, 0.1, C.hoja) + g(-60, -40, 1, 0, ondas(24, 9, 0.12, '#79B75B')) + g(30, -42, 1, 0, ondas(18, 8, 0.12, '#94CC78'))) + s1(74, 158, 1.05, '#8C86C4') + s1(228, 160, 1.15, '#F2A65A') + s1(170, 206, 0.7, '#E2725B') + s1(116, 208, 0.52, '#8C86C4');
  };

  const banco = (ok) => {
    const c = ok ? ['#7FC3A6', '#5AA085', '#A9DCC5'] : ['#7B8578', '#667064', '#8F988B'];
    return capa(caja(34, 60, 12, 110, 5, c[1]) + caja(254, 60, 12, 110, 5, c[1])) + [40, 66, 92].map((y) => capa(caja(20, y, 260, 18, 6, c[0]))).join('') + capa(caja(10, 118, 280, 20, 7, c[2])) + (ok ? g(80, 112, 1, -10, capa(caja(-28, -30, 56, 42, 12, '#F5818A')) + g(0, -9, 0.7, 0, flor5(18, C.crema))) : '');
  };

  const enredadera = (l, ok, semilla) => {
    const r = azar(semilla);
    let s = raya(`M60 0C${40 + r() * 40} ${l * 0.3} ${30 + r() * 60} ${l * 0.6} ${50 + r() * 20} ${l}`, ok ? '#4E8A52' : '#5A5F42', 5);
    for (let i = 1; i < l / 19; i++) {
      const y = i * 18, x = 58 + Math.sin(i * 0.7) * 10;
      s += g(x, y, 1.05, i % 2 ? 128 : -128, hoja(30, 11, ok ? '#8CCB78' : '#7C7F57', ok ? '#5AA35E' : '#646845'));
      if (ok && i % 3 === 0) s += g(x + (i % 2 ? 12 : -12), y + 4, 1, r() * 60, capa(flor5(16, ['#EE86A6', '#BD97E6', '#fff'][i % 2])));
    }
    return s;
  };
  const muroZarzas = () => {
    const r = azar(81);
    let s = '';
    for (let i = 0; i < 16; i++) s += capa(raya(`M${n1(40 + r() * 360)} 620C${n1(r() * 440)} 440 ${n1(r() * 440)} 240 ${n1(40 + r() * 360)} ${n1(20 + r() * 140)}`, ['#4B5540', '#5A6249', '#424B39'][i % 3], 13 + r() * 8));
    for (let i = 0; i < 90; i++) s += g(45 + r() * 350, 60 + r() * 540, 1.3, r() * 360, hoja(32, 12, SECO[i % 3], ['#4F5A41', '#5F674B', '#55603F'][i % 3]));
    return s;
  };

  const molinillo = () => capa(caja(94, 100, 12, 190, 5, C.crema)) + raya('M100 120V280', '#E3D6B4', 3);
  const aspas = () => g(100, 100, 1, 0, ['#E8505B', '#FFC93C', '#4FA9DE', '#79BC6C', '#9B6BD1', '#F58A3C'].map((c, i) => g(0, 0, 1, i * 60, capa(`<path d="M0 0L0 -78C34 -76 40 -34 0 0Z" fill="${c}"/><path d="M0 0L0 -78C12 -56 12 -26 0 0Z" fill="#fff" opacity=".35"/>`))).join('') + `<circle r="11" fill="${C.crema}"/><circle r="5" fill="${C.solHondo}"/>`);
  const casita = () => capa(caja(84, 150, 14, 190, 4, C.maderaHonda)) + capa(caja(36, 64, 110, 92, 8, '#8FC5D8')) + `<circle cx="91" cy="108" r="19" fill="#33525F"/>` + capa(caja(84, 132, 14, 8, 3, C.madera)) + capa(`<path d="M18 74L91 14L164 74L150 86L91 40L32 86Z" fill="${C.rosa}"/>`) + g(91, 114, 1, 0, `<path d="M-13 8C-15 -14 15 -14 13 8Z" fill="#FFC93C"/><circle cx="-4" cy="-3" r="2" fill="#33291F"/><circle cx="5" cy="-3" r="2" fill="#33291F"/><path d="M-1 0l4 0 -2 4z" fill="#F58A3C"/>`);
  const faroleta = () => capa(`<path d="M52 92H88C84 120 92 150 92 158H48C48 150 56 120 52 92Z" fill="#FBEBD0"/>`) + capa(`<path d="M8 98C8 30 132 30 132 98C132 112 8 112 8 98Z" fill="#7BD0C0"/>`) + `<g fill="#EFFFF8"><ellipse cx="44" cy="70" rx="11" ry="9"/><ellipse cx="86" cy="60" rx="9" ry="7"/><ellipse cx="108" cy="86" rx="9" ry="8"/><ellipse cx="68" cy="92" rx="7" ry="5"/></g>`;
  const cartel = () => capa(caja(92, 60, 16, 130, 4, C.maderaHonda)) + capa(caja(14, 22, 172, 74, 10, C.maderaClara)) + raya('M30 36h50M120 82h46', C.madera, 3) + g(100, 58, 0.95, 0, g(-24, -24, 1, 0, B.personajes.icono('candado').replace(/<\/?svg[^>]*>/g, '')));

  const rincon = (l, semilla, vivo) => {
    const r = azar(semilla), a = vivo ? ['#2F6B4B', '#3C7F57', '#275A41'] : ['#34493C', '#3F5445', '#2C3F34'];
    let s = '';
    for (let i = 0; i < 6; i++) s += g(270 + i * 24, 420, 1, -58 + i * 22, capa(raya('M0 0V-120', a[2], 8) + g(0, -116, 1, 0, monstera(l * (0.8 + r() * 0.35), a[i % 3], a[2]))));
    for (let i = 0; i < 5; i++) s += g(220 + i * 60, 430, 1.5, -50 + i * 25, capa(hoja(110, 20, a[1], a[0])));
    if (vivo) for (let i = 0; i < 3; i++) s += g(220 + i * 100, 330 + (i % 2) * 40, 1.25, i * 20, peonia(40, ...[ROSAS, CREMAS, CORALES][i]));
    return s;
  };

  /* ---------- colocación ---------- */

  const O = [];
  const pon = (id, w, h, x, y, cuerpo, op) => O.push(Object.assign({ id, w, h, x, y, cuerpo, s: 1, borde: 4, mece: 0 }, op));
  const doble = (id, mej, w, h, x, y, f, op) => { pon(id + '-roto', w, h, x, y, () => f(false), Object.assign({ no: mej }, op, { mece: 0 })); pon(id, w, h, x, y, () => f(true), Object.assign({ si: mej }, op)); };

  // Seto del fondo, junto al zócalo
  const seto = (x, w, h, s, mej, fl) => doble('seto' + x, mej, w + 40, h + 60, x, 838, (ok) => g((w + 40) / 2, h + 48, 1, 0, arbusto(w, h, azar(s), ok ? (s % 2 ? VERDE : LIMA) : (s % 2 ? SECO : OCRE), ok ? fl : [])), { mece: 0.004 });
  seto(960, 210, 130, 3, 'parterres', [[-0.3, -0.66, peonia(26, ...ROSAS)], [0.02, -0.86, peonia(30, ...CREMAS)], [0.3, -0.6, peonia(25, ...CORALES)]]);
  seto(1440, 210, 130, 5, 'parterres', [[-0.3, -0.6, peonia(26, ...CORALES)], [0, -0.9, peonia(29, ...ROSAS)], [0.32, -0.62, peonia(25, ...MALVAS)]]);
  seto(700, 240, 150, 8, 'hortensias', [[-0.3, -0.6, hortensia(34, azar(1), AZULES)], [0.05, -0.8, hortensia(38, azar(2), AZULES)], [0.34, -0.55, hortensia(32, azar(3), ['#8C62C6', '#A985DB', '#CDB3EE'])]]);
  seto(120, 250, 170, 10, 'hortensias', [[-0.2, -0.62, hortensia(36, azar(4), ['#D95C86', '#EE86A6', '#FBB6C8'])], [0.2, -0.76, hortensia(38, azar(5), AZULES)]]);
  seto(1690, 220, 120, 12, 'estanteria', [[-0.2, -0.7, capa(flor5(28, '#F58A5B'))], [0.2, -0.75, capa(flor5(26, '#FFE58A', '#E0604A'))]]);
  seto(2290, 230, 170, 14, 'setas', [[-0.25, -0.6, capa(flor5(28, '#BD97E6'))], [0.15, -0.8, capa(flor5(30, '#fff'))]]);

  // Rotonda
  doble('fuente', 'fuente', 360, 360, 1200, 960, fuente);
  doble('faroliz', 'farolillos', 120, 384, 946, 960, farol, { s: 0.86 });
  doble('farolde', 'farolillos', 120, 384, 1454, 960, farol, { s: 0.86 });
  pon('guirnalda', 680, 150, 1200, 610, guirnalda, { si: 'farolillos', mece: 0.006, ancla: 'arriba', ytop: 440 });
  doble('banizq', 'parterres', 380, 316, 938, 1150, (ok) => bancal(372, ok, 101, [ROSAS, CREMAS]), { s: 0.82 });
  doble('banizq2', 'parterres', 420, 316, 898, 1372, (ok) => bancal(412, ok, 103, [CORALES, MALVAS]), { s: 1 });
  doble('bander', 'parterres', 380, 316, 1470, 1150, (ok) => bancal(372, ok, 105, [CORALES, ROSAS]), { s: 0.82 });
  doble('bander2', 'parterres', 420, 316, 1536, 1372, (ok) => bancal(412, ok, 107, [CREMAS, ROSAS]), { s: 1 });
  doble('topiz', 'parterres', 220, 344, 1016, 1030, topiario, { s: 0.6, mece: 0.008 });
  doble('topde', 'parterres', 220, 344, 1390, 1036, topiario, { s: 0.6, mece: 0.008 });
  doble('hiedra1', 'cristales', 120, 330, 906, 700, (ok) => enredadera(310, ok, 1), { ancla: 'arriba', ytop: 420, mece: 0.02 });
  doble('hiedra2', 'cristales', 120, 260, 1500, 640, (ok) => enredadera(240, ok, 2), { ancla: 'arriba', ytop: 420, mece: 0.02 });
  doble('hiedra3', 'cristales', 120, 200, 1060, 400, (ok) => enredadera(180, ok, 3), { ancla: 'arriba', ytop: 170, mece: 0.03 });
  doble('hiedra4', 'cristales', 120, 220, 1350, 400, (ok) => enredadera(200, ok, 4), { ancla: 'arriba', ytop: 180, mece: 0.03 });

  // Estanque
  doble('sauce', 'estanque', 370, 480, 210, 1010, sauce, { zona: 'estanque', s: 1.05, mece: 0.007 });
  doble('estanque', 'estanque', 660, 290, 470, 1240, estanque, { zona: 'estanque' });
  doble('puente', 'puente', 420, 210, 480, 1190, puente, { zona: 'estanque', s: 0.98, z: 1241 });
  doble('banco', 'puente', 300, 190, 610, 975, banco, { zona: 'estanque', s: 0.85 });
  doble('hort', 'hortensias', 380, 260, 170, 1390, (ok) => g(190, 246, 1, 0, arbusto(330, 180, azar(15), ok ? VERDE : SECO, ok ? [[-0.34, -0.5, hortensia(44, azar(6), AZULES)], [-0.05, -0.75, hortensia(50, azar(7), ['#D95C86', '#EE86A6', '#FBB6C8'])], [0.27, -0.55, hortensia(46, azar(8), AZULES)], [0.05, -0.3, hortensia(36, azar(9), ['#8C62C6', '#A985DB', '#CDB3EE'])]] : [])), { zona: 'estanque', mece: 0.004 });

  // Taller de semillas
  doble('estanteria', 'estanteria', 440, 440, 1960, 940, estanteria, { zona: 'taller', s: 0.98 });
  doble('mesa', 'mesa', 410, 290, 1880, 1230, mesa, { zona: 'taller', s: 1.05 });
  doble('setas', 'setas', 300, 230, 2230, 1300, setitas, { zona: 'taller', s: 1.2 });
  doble('sacos', 'mesa', 300, 200, 2180, 1040, (ok) => ok ? g(80, 188, 1, 0, capa(`<path d="M-56 0C-68 -70 -34 -84 -30 -100H30C34 -84 68 -70 56 0Z" fill="#E9D9B4"/>`) + g(0, -30, 1, 0, hoja(36, 13)) + `<ellipse cy="-98" rx="30" ry="9" fill="#8A6B4A"/>`) + g(196, 188, 1, 0, g(0, -78, 1, 0, helecho(84, 9, '#94CC78', '#549C62')) + maceta(98, 84, VERDEAGUA)) : g(150, 180, 1, 0, ramas(120, azar(17), '#6D5A42')), { zona: 'taller' });

  // Zarzas que cierran las zonas
  pon('zarzaizq', 440, 640, 590, 1330, muroZarzas, { nozona: 'estanque', s: 1.02, z: 1400 });
  pon('cartelizq', 200, 200, 742, 1290, cartel, { nozona: 'estanque', z: 1401 });
  pon('zarzader', 440, 640, 1812, 1330, muroZarzas, { nozona: 'taller', s: 1.02, z: 1400 });
  pon('carteler', 200, 200, 1664, 1290, cartel, { nozona: 'taller', z: 1401 });

  // Decoraciones de la tienda
  pon('molinillo', 200, 300, 1072, 1492, molinillo, { deco: 'molinillo', s: 0.86 });
  pon('aspas', 200, 200, 1072, 1322, aspas, { deco: 'molinillo', s: 0.86, gira: 1.4, z: 1493 });
  pon('casita', 182, 350, 1580, 1010, casita, { deco: 'casita', s: 0.8, mece: 0.006 });
  pon('faroleta1', 140, 170, 1345, 1520, faroleta, { deco: 'faroletas', s: 0.9, luz: '#BFFFEF' });
  pon('faroleta2', 140, 170, 1068, 1010, faroleta, { deco: 'faroletas', s: 0.5, luz: '#BFFFEF' });
  pon('faroleta3', 140, 170, 770, 1050, faroleta, { deco: 'faroletas', s: 0.6, luz: '#BFFFEF' });
  pon('faroleta4', 140, 170, 1690, 1060, faroleta, { deco: 'faroletas', s: 0.6, luz: '#BFFFEF' });

  const LUCES = [[946, 712, 'farolillos'], [1454, 712, 'farolillos']];

  const MEJORAS = [
    { id: 'camino', zona: 'rotonda', nombre: 'Camino de piedra', tipo: 'Reparar', x: 1205, y: 1075, precio: { monedas: 120, materiales: 2 }, dibujo: null, texto: 'Barrer las hojas, recolocar las losas y volver a ver por dónde se pisa.' },
    { id: 'parterres', zona: 'rotonda', nombre: 'Parterres de peonías', tipo: 'Plantar', x: 950, y: 1120, precio: { monedas: 200, semillas: 6 }, dibujo: 'banizq', texto: 'Cuatro bancales, topiarios y el seto del fondo, otra vez en flor.' },
    { id: 'cristales', zona: 'rotonda', nombre: 'Cristales de la cúpula', tipo: 'Reparar', x: 1200, y: 420, precio: { monedas: 220, materiales: 5 }, dibujo: 'hiedra1', texto: 'Fuera las tablas. Que entre la luz de una vez.' },
    { id: 'fuente', zona: 'rotonda', nombre: 'Fuente central', tipo: 'Reparar', x: 1200, y: 800, precio: { monedas: 260, materiales: 5 }, dibujo: 'fuente', texto: 'Desatascar los caños y devolverle su tercer plato.' },
    { id: 'farolillos', zona: 'rotonda', nombre: 'Faroles y guirnaldas', tipo: 'Decorar', x: 1410, y: 770, precio: { monedas: 240, materiales: 4 }, dibujo: 'faroliz', texto: 'Luz cálida para cuando cae la tarde.' },
    { id: 'zona-estanque', abre: 'estanque', zona: 'rotonda', nombre: 'Abrir el estanque', tipo: 'Abrir zona', nivel: 3, x: 742, y: 1150, precio: { monedas: 150, materiales: 4 }, dibujo: 'zarzaizq', texto: 'Al otro lado de las zarzas se oye croar algo.' },
    { id: 'estanque', zona: 'estanque', nombre: 'Estanque y sauce', tipo: 'Reparar', x: 330, y: 1130, precio: { monedas: 260, materiales: 4 }, dibujo: 'estanque', texto: 'Agua limpia, nenúfares y un pez con mucha paciencia.' },
    { id: 'puente', zona: 'estanque', nombre: 'Puente y banco', tipo: 'Reparar', x: 600, y: 1050, precio: { monedas: 240, materiales: 5 }, dibujo: 'puente', texto: 'Cambiar las tablas flojas y pintar la barandilla.' },
    { id: 'hortensias', zona: 'estanque', nombre: 'Rincón de hortensias', tipo: 'Plantar', x: 170, y: 1290, precio: { monedas: 220, semillas: 8 }, dibujo: 'hort', texto: 'Azules o rosas, según el humor de la tierra.' },
    { id: 'zona-taller', abre: 'taller', zona: 'rotonda', nombre: 'Abrir el taller', tipo: 'Abrir zona', nivel: 6, x: 1664, y: 1150, precio: { monedas: 200, materiales: 4 }, dibujo: 'zarzader', texto: 'El taller de semillas lleva años cerrado.' },
    { id: 'estanteria', zona: 'taller', nombre: 'Estantería de macetas', tipo: 'Reparar', x: 1960, y: 700, precio: { monedas: 260, materiales: 6 }, dibujo: 'estanteria', texto: 'Tres baldas rectas y una planta en cada hueco.' },
    { id: 'mesa', zona: 'taller', nombre: 'Mesa de cultivo', tipo: 'Reparar', x: 1870, y: 1060, precio: { monedas: 220, materiales: 4 }, dibujo: 'mesa', texto: 'Semilleros, sacos de tierra y la regadera buena.' },
    { id: 'setas', zona: 'taller', nombre: 'Tronco de las setas', tipo: 'Plantar', x: 2230, y: 1170, precio: { monedas: 240, semillas: 8 }, dibujo: 'setas', texto: 'Algo ronca debajo de la corteza.' }
  ];

  const DECOS = [
    { id: 'molinillo', nombre: 'Molinillo de colores', precio: 150, dibujo: 'aspas' },
    { id: 'casita', nombre: 'Casita de pájaros', precio: 200, dibujo: 'casita' },
    { id: 'faroletas', nombre: 'Setas farol', precio: 260, dibujo: 'faroleta1' }
  ];

  B.arteInvernadero = { ANCHO, ALTO, SUELO, OBJETOS: O, MEJORAS, DECOS, LUCES, paisaje, estructura, suelo, rincon, eje };
})();
