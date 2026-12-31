/* BROTES · personajes, piezas del tablero, potenciadores e iconos.
   Cada personaje tiene tres gestos: normal, parpadeo y feliz. */
(function () {
  'use strict';
  const B = window.BROTES;
  const { C, g, capa, petalo, corona, hoja, ondas, cara } = B.papel;

  const gesto = (e, normal, feliz) =>
    e === 'feliz' ? Object.assign({}, normal, { ojos: 'felices', boca: 'abierta', cejas: null }, feliz)
      : e === 'parpadeo' ? Object.assign({}, normal, { ojos: 'cerrados' }) : normal;

  const hojitas = (y, s) => capa(g(50, y, s || 1, 66, hoja(27, 9)) + g(50, y, s || 1, -66, hoja(27, 9, C.hoja, C.hojaHonda)));

  const piezas = {
    girasol: (e) =>
      hojitas(86) +
      g(50, 47, 1, 0, capa(corona(12, 35, 7.6, C.solHondo, 15)) + capa(corona(12, 33, 7.4, C.sol, 0)) +
        capa(`<circle r="20.5" fill="#8A552C"/>`) + capa(`<circle r="17.6" fill="#D99A52"/>`)) +
      cara(gesto(e, { x: 50, y: 45, s: 0.92, sep: 7.6, boca: 'abierta', rubor: '#E9713F' })),

    rosa: (e) =>
      hojitas(87) +
      g(50, 46, 1, 0,
        capa(ondas(31, 7, 0.1, C.rosaHonda, 0.2)) + capa(ondas(27.5, 6, 0.1, C.rosa, 0.7)) +
        capa(`<path d="M-24 -7C-20 -30 20 -31 24 -7C14 -17 -12 -18 -24 -7Z" fill="${C.rosaClara}"/>`) +
        capa(`<path d="M-15 -14C-9 -27 12 -26 15 -13C7 -19 -7 -20 -15 -14Z" fill="${C.rosaHonda}"/>`) +
        `<path d="M-6 -17q6 -5 11 0" stroke="${C.rosaClara}" stroke-width="2.4" fill="none" stroke-linecap="round"/>` +
        capa(`<path d="M-25 -4C-12 -13 12 -13 25 -4C27 15 14 26 0 27C-14 26 -27 15 -25 -4Z" fill="${C.rosaClara}"/>`)) +
      cara(gesto(e, { x: 50, y: 52, s: 0.95, sep: 8.5, ojos: 'medio', parpado: C.rosaClara, boca: 'picara', pestanas: 1, rubor: '#E23C50' }, { pestanas: 1 })),

    tulipan: (e) =>
      capa(`<rect x="47.4" y="62" width="5.2" height="26" rx="2.4" fill="${C.hojaHonda}"/>`) +
      capa(g(50, 89, 1, 40, hoja(38, 10)) + g(50, 89, 1, -40, hoja(38, 10, C.hoja, C.hojaHonda))) +
      capa(`<path d="M27 22C39 27 43 40 42 62L28 54C22 44 23 31 27 22Z" fill="${C.lilaHonda}"/><path d="M73 22C61 27 57 40 58 62L72 54C78 44 77 31 73 22Z" fill="${C.lilaHonda}"/>`) +
      capa(`<path d="M50 11C66 24 74 38 71 53C68 66 59 71 50 71C41 71 32 66 29 53C26 38 34 24 50 11Z" fill="${C.lila}"/>`) +
      `<path d="M50 17C58 26 61 33 61 40C55 33 45 33 39 40C39 33 42 26 50 17Z" fill="${C.lilaClara}" opacity=".7"/>` +
      cara(gesto(e, { x: 50, y: 51, s: 0.92, sep: 8.2, ojos: 'lado', boca: 'recta', cejas: 'pena', rubor: '#F58FC0' }, { boca: 'sonrisa' })),

    cactus: (e) =>
      capa(`<path d="M22 40C14 40 14 52 22 57L33 61L35 52L29 49L29 45C29 41 26 40 22 40Z" fill="#3F8F5B"/><path d="M78 33C86 33 86 47 78 53L67 58L65 49L71 45L71 38C71 34 74 33 78 33Z" fill="#3F8F5B"/>`) +
      capa(`<path d="M50 14C66 14 70 26 70 40L68 74H32L30 40C30 26 34 14 50 14Z" fill="#57AE68"/>`) +
      `<path d="M40 19C36 26 36 60 38 72M60 19C64 26 64 60 62 72" stroke="#3F8F5B" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".7"/>` +
      `<g stroke="${C.crema}" stroke-width="1.9" stroke-linecap="round"><path d="M33 34l-4 -2M33 58l-4 1M67 28l4 -2M67 62l4 1M46 23l-1 -4M54 25l1 -4M22 47l-4 -1M79 41l4 -1"/></g>` +
      g(57, 15, 1, 12, capa(corona(6, 11, 4, '#FF8FA8') + `<circle r="3.4" fill="${C.sol}"/>`)) +
      capa(`<path d="M31 72H69L65 90H35Z" fill="${C.terracota}"/>`) + capa(`<rect x="27.5" y="67.5" width="45" height="9" rx="3" fill="${C.terracotaClara}"/>`) +
      cara(gesto(e, { x: 50, y: 45, s: 0.98, sep: 8.4, boca: 'gruñe', cejas: 'enfado', rubor: null, color: '#1F3A2A' }, { boca: 'picara', rubor: '#8FD08A' })),

    margarita: (e) =>
      hojitas(87) +
      g(50, 47, 1, 0, capa(corona(10, 35, 9.5, '#D5DEEA', 18)) + capa(corona(10, 34, 9.2, '#FFFFFF', 0)) +
        capa(`<circle r="17.8" fill="${C.solHondo}"/>`) + `<circle r="15.8" cy="-.8" fill="${C.sol}"/>`) +
      cara(gesto(e, { x: 50, y: 46, s: 0.86, sep: 7.6, boca: 'sonrisa', rubor: '#FF8A5C' })),

    gota: (e) =>
      capa(`<path d="M50 9C57 25 77 41 77 61C77 78 65 89 50 89C35 89 23 78 23 61C23 41 43 25 50 9Z" fill="${C.agua}"/>`) +
      `<path d="M72 50C80 70 66 85 50 85C40 85 33 81 29 75C48 82 68 74 72 50Z" fill="${C.aguaHonda}" opacity=".75"/>` +
      `<path d="M46 25C38 36 31 45 31 56" stroke="${C.aguaClara}" stroke-width="6" stroke-linecap="round" fill="none"/>` +
      cara(gesto(e, { x: 51, y: 60, s: 1.05, sep: 9.4, boca: 'o', rubor: '#B7E6FA', color: '#173A56' }, { boca: 'abierta' }))
  };

  const especiales = {
    bomba: () =>
      capa(g(50, 24, 1, 28, `<rect x="-2.5" y="-10" width="5" height="16" rx="2" fill="${C.hojaHonda}"/>`) + g(55, 16, 1, 60, hoja(17, 6))) +
      g(50, 55, 1, 0, capa(ondas(31, 14, 0.09, C.solHondo)) + capa(ondas(26, 12, 0.08, C.sol, 0.5)) +
        `<g fill="#FFF1B0">${[[-13, -9, 4], [6, -15, 3], [14, 3, 4.4], [-5, 5, 3], [-14, 12, 3], [4, 16, 3.8], [0, -5, 2]].map((q) => `<circle cx="${q[0]}" cy="${q[1]}" r="${q[2]}"/>`).join('')}</g>` +
        `<g fill="#D9831B">${[[-4, -14, 2], [10, -6, 1.8], [-12, 2, 2], [12, 14, 2], [-6, 14, 1.7], [4, 6, 1.6]].map((q) => `<circle cx="${q[0]}" cy="${q[1]}" r="${q[2]}"/>`).join('')}</g>`),

    regadera: () =>
      `<path d="M66 40C86 36 88 68 64 70" stroke="#2D8C8B" stroke-width="6.4" fill="none" stroke-linecap="round"/>` +
      capa(`<path d="M36 62L17 40L11 45L30 74Z" fill="#2D8C8B"/>`) + capa(g(14, 41, 1, -42, `<rect x="-10" y="-5" width="20" height="9" rx="3" fill="#8ED6CB"/>`)) +
      capa(`<path d="M33 40H68L72 82C72 86 30 86 30 82Z" fill="#3FB0A8"/>`) + capa(`<ellipse cx="50.5" cy="40" rx="18" ry="5.4" fill="#8ED6CB"/>`) +
      `<path d="M37 34C38 18 62 18 64 34" stroke="#2D8C8B" stroke-width="5.4" fill="none" stroke-linecap="round"/>` +
      g(51, 63, 1, 0, capa(corona(6, 12, 4.4, C.crema) + `<circle r="4" fill="${C.sol}"/>`)) +
      `<g fill="${C.agua}"><path d="M9 57c3 5 4 6 4 8a4 4 0 0 1 -8 0c0 -2 1 -3 4 -8z"/><path d="M20 63c2 4 3 5 3 6a3 3 0 0 1 -6 0c0 -1 1 -2 3 -6z"/></g>`,

    arcoiris: () =>
      hojitas(88, 0.9) +
      g(50, 47, 1, 0, capa(['#E8505B', '#F58A3C', '#FFC93C', '#6DBE6B', '#4FA9DE', '#9B6BD1', '#EF7FB0', '#F2665E'].map((c, i) => `<g transform="rotate(${i * 45})">${petalo(37, 14, c)}</g>`).join('')) +
        capa(['#FF9B93', '#FFD08A', '#FFEA9C', '#B4E3A4', '#ABDDF5', '#CFB4F0', '#FFC1DA', '#FFB09F'].map((c, i) => `<g transform="rotate(${i * 45 + 22.5})">${petalo(25, 8, c)}</g>`).join('')) +
        capa(`<circle r="10.5" fill="${C.crema}"/>`) + `<path d="M0 -7l2 4.6 5 .5 -3.8 3.3 1.2 4.9L0 3.7l-4.4 2.6 1.2 -4.9L-7 -1.9l5 -.5z" fill="${C.solHondo}"/>`),

    martillo: () =>
      g(50, 50, 1, 38, capa(`<rect x="-5" y="-14" width="10" height="54" rx="4.5" fill="${C.madera}"/><rect x="0" y="-14" width="5" height="54" rx="2.5" fill="${C.maderaHonda}"/>`) +
        capa(`<rect x="-25" y="-37" width="50" height="27" rx="7" fill="${C.maderaClara}"/>`) + `<rect x="-25" y="-37" width="9" height="27" rx="4" fill="${C.rosa}"/><rect x="16" y="-37" width="9" height="27" rx="4" fill="${C.rosa}"/>` +
        `<path d="M-10 -30h16M-12 -23h22M-8 -17h14" stroke="${C.madera}" stroke-width="1.8" stroke-linecap="round"/>`)
  };

  const otros = {
    // Seta dormilona: vive en el taller, no es pieza del tablero.
    seta: (e) =>
      capa(`<path d="M34 52H66C64 66 72 78 68 86C62 92 38 92 32 86C28 78 36 66 34 52Z" fill="#FBEBD0"/>`) +
      capa(`<path d="M10 53C10 28 30 12 50 12C70 12 90 28 90 53C90 61 10 61 10 53Z" fill="#E2725B"/>`) +
      `<path d="M10 53C14 60 86 60 90 53C90 61 10 61 10 53Z" fill="#B9503F"/>` +
      capa(`<ellipse cx="33" cy="32" rx="7.5" ry="6" fill="${C.crema}"/><ellipse cx="57" cy="24" rx="6" ry="4.6" fill="${C.crema}"/><ellipse cx="72" cy="40" rx="7" ry="6" fill="${C.crema}"/><ellipse cx="49" cy="44" rx="4.6" ry="3.6" fill="${C.crema}"/>`) +
      cara(gesto(e === 'parpadeo' ? 'normal' : e, { x: 50, y: 70, s: 0.95, sep: 8.4, ojos: 'cerrados', boca: 'o', rubor: '#F5A48B' }, { ojos: 'normal', boca: 'abierta' })),

    // Tiesto, la mascota: un caracol cuya concha es una maceta con un brote.
    tiesto: (e) =>
      capa(`<path d="M8 86C8 80 16 78 24 78H70C78 78 78 66 78 58H92C94 74 88 90 74 90H14C10 90 8 89 8 86Z" fill="#F3CE8E"/>`) +
      `<path d="M12 87H76C82 86 87 80 89 72C92 84 84 90 74 90H14Z" fill="#DDAE68"/>` +
      `<path d="M81 36L78 22M90 36L95 23" stroke="#DDAE68" stroke-width="3.4" stroke-linecap="round"/><circle cx="77.5" cy="20" r="4" fill="${C.rosaClara}"/><circle cx="96" cy="21" r="4" fill="${C.rosaClara}"/>` +
      capa(`<path d="M68 48C68 37 76 32 85 32C95 32 101 39 101 49C101 60 94 66 85 66C75 66 68 59 68 48Z" fill="#F8DCA6"/>`) +
      capa(g(40, 34, 1, -30, hoja(26, 8)) + g(40, 34, 1, 34, hoja(23, 8, C.hoja, C.hojaHonda))) + `<path d="M40 44V30" stroke="${C.hojaHonda}" stroke-width="3.6" stroke-linecap="round"/>` +
      capa(`<path d="M16 46H64L58 80C57 83 23 83 22 80Z" fill="${C.terracota}"/>`) +
      `<path d="M40 74C30 74 28 60 40 59C49 59 49 70 41 69" stroke="${C.terracotaHonda}" stroke-width="3" fill="none" stroke-linecap="round"/>` +
      capa(`<rect x="12" y="40" width="56" height="11" rx="4" fill="${C.terracotaClara}"/>`) +
      cara(gesto(e, { x: 86, y: 48, s: 0.82, sep: 7, boca: 'sonrisa', rubor: '#F49A7C' }))
  };

  // Obstáculos de los mundos y lo que se recoge de ellos.
  const semillita = (x, y, s) => g(x, y, s, 14, capa(`<path d="M0 22C-17 17 -18 -8 0 -24C18 -8 17 17 0 22Z" fill="#9C6B3F"/>`) + `<path d="M0 22C17 17 18 -8 0 -24Z" fill="#7C5130"/><path d="M-7 8C-9 0 -6 -8 -2 -13" stroke="#D3A574" stroke-width="4" stroke-linecap="round" fill="none"/>`);
  const bloque = (n) => {
    const cubo = `<path d="M22 12H78L90 26V78L78 90H22L10 78V26Z" fill="${n > 1 ? '#8DBFDD' : '#BDE3F4'}"/>`;
    return capa(cubo) + semillita(50, 52, 1) + `<path d="M22 12H78L90 26V78L78 90H22L10 78V26Z" fill="${n > 1 ? '#7DB4D6' : '#CDECF8'}" opacity="${n > 1 ? 0.62 : 0.42}"/>` +
      `<path d="M10 26L22 12H78L90 26L76 28H24Z" fill="#fff" opacity=".75"/><path d="M22 38V66M31 36V48" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".85"/>` +
      (n > 1 ? `<path d="M62 78l12 -10M70 82l10 -9" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>` : `<path d="M62 30l-7 13 10 8 -6 12M65 51l14 3" stroke="#5E9BC0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`);
  };
  Object.assign(otros, {
    hielo1: () => bloque(1), hielo2: () => bloque(2),
    semilla: () => semillita(50, 50, 1.6),
    // Marco de lianas: rodea la pieza sin taparla.
    liana: () => {
      const d = 'M10 20C30 2 70 14 92 8M90 10C100 34 86 66 94 92M92 88C66 100 36 84 8 94M10 94C0 66 16 40 8 16';
      return capa(`<path d="${d}" stroke="#3C7F45" stroke-width="9" fill="none" stroke-linecap="round"/>`) + `<path d="${d}" stroke="#79B75B" stroke-width="3.2" fill="none" stroke-linecap="round"/>` +
        capa([[14, 18, 135], [88, 14, 220], [90, 86, 320], [12, 88, 40], [52, 12, 170], [50, 90, 10]].map((q) => g(q[0], q[1], 0.95, q[2], hoja(25, 10))).join(''));
    },
    sombra: () => capa(`<path d="M40 50H60C58 64 64 78 66 86H34C36 78 42 64 40 50Z" fill="#F3EBD8"/>`) + capa(`<path d="M12 54C12 12 88 12 88 54C88 62 12 62 12 54Z" fill="#5FD9C6"/>`) + `<g fill="#EFFFF8"><ellipse cx="34" cy="38" rx="8" ry="6.5"/><ellipse cx="58" cy="30" rx="6.5" ry="5"/><ellipse cx="73" cy="45" rx="6.5" ry="5.5"/></g>`
  });

  const T = `stroke="${C.tinta}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
  const iconos = {
    moneda: `<circle cx="24" cy="24" r="20" fill="#E79A1E"/><circle cx="24" cy="22.5" r="18.5" fill="${C.sol}"/><circle cx="24" cy="22.5" r="13" fill="#FFDD77"/>${g(24, 29.5, 0.62, 0, hoja(19, 9, '#E79A1E', '#C97F10') + g(0, 0, 0.8, 58, hoja(17, 8, '#E79A1E', '#C97F10')) + g(0, 0, 0.8, -58, hoja(17, 8, '#E79A1E', '#C97F10')))}`,
    semilla: g(24, 43, 1, 0, `<path d="M0 0C-16 -4 -17 -26 0 -40C17 -26 16 -4 0 0Z" fill="#9C6B3F"/><path d="M0 0C16 -4 17 -26 0 -40Z" fill="#7C5130"/><path d="M-6 -12C-8 -20 -5 -27 -2 -31" stroke="#D3A574" stroke-width="3" stroke-linecap="round" fill="none"/>`),
    material: `<rect x="4" y="25" width="40" height="11" rx="3" fill="${C.maderaHonda}"/><rect x="7" y="12" width="36" height="11" rx="3" fill="${C.maderaClara}"/><path d="M12 17h12M28 18h9M10 30h10M25 31h13" stroke="${C.madera}" stroke-width="2.4" stroke-linecap="round"/><rect x="18" y="8" width="7" height="32" rx="2" fill="${C.hojaClara}"/>`,
    estrella: `<path d="M24 3l6.3 13.2 14.5 1.9 -10.6 10 2.7 14.400L24 35.5 11.1 42.500l2.7 -14.4 -10.6 -10 14.5 -1.900z" fill="${C.sol}" stroke="#E79A1E" stroke-width="2.5" stroke-linejoin="round"/>`,
    estrellaNo: `<path d="M24 3l6.3 13.2 14.5 1.9 -10.6 10 2.7 14.400L24 35.5 11.1 42.500l2.7 -14.4 -10.6 -10 14.5 -1.900z" fill="#D8D2B8" stroke="#BDB696" stroke-width="2.5" stroke-linejoin="round"/>`,
    tienda: `<path d="M9 20h30v20a2 2 0 0 1 -2 2H11a2 2 0 0 1 -2 -2z" fill="${C.papel}"/><path d="M27 42V28h8v14z" fill="${C.madera}"/><rect x="13" y="27" width="10" height="8" rx="1.5" fill="${C.aguaClara}"/><path d="M8 7h32l4 12a5 5 0 0 1 -10 1a5 5 0 0 1 -10 0a5 5 0 0 1 -10 0a5 5 0 0 1 -10 -1z" fill="${C.rosa}"/><path d="M17 7h7v13a5 5 0 0 1 -10 0zM32 7h8l4 12a5 5 0 0 1 -10 1z" fill="${C.crema}"/>`,
    coleccion: `<path d="M24 11C18 6 10 6 4 8V39C10 37 18 37 24 42C30 37 38 37 44 39V8C38 6 30 6 24 11Z" fill="${C.crema}"/><path d="M24 11V42C30 37 38 37 44 39V8C38 6 30 6 24 11Z" fill="${C.papel}"/><path d="M24 11V42" stroke="${C.madera}" stroke-width="2.5"/>${g(14, 24, 0.75, 0, corona(6, 10, 4, C.rosa) + `<circle r="3.5" fill="${C.sol}"/>`)}${g(34, 32, 0.75, 0, hoja(18, 7))}`,
    mundos: `<circle cx="24" cy="24" r="19" fill="${C.agua}"/><path d="M12 11C20 9 24 14 20 19C16 24 10 21 6 25C5 19 8 14 12 11ZM29 22C36 18 42 20 43 24C42 33 36 40 30 41C26 36 23 27 29 22ZM12 31C17 29 20 34 18 41C14 40 11 36 12 31Z" fill="${C.hojaClara}"/>`,
    ajustes: `${g(24, 24, 1, 0, [0, 45, 90, 135].map((a) => `<rect x="-5" y="-21" width="10" height="42" rx="3.5" transform="rotate(${a})" fill="#8C9C8B"/>`).join('') + `<circle r="15" fill="#A9B8A6"/><circle r="6.5" fill="${C.crema}"/>`)}`,
    candado: `<path d="M15 22V16a9 9 0 0 1 18 0v6" stroke="#8A7C5C" stroke-width="5" fill="none"/><rect x="9" y="21" width="30" height="22" rx="6" fill="#D6B25E"/><circle cx="24" cy="30" r="3.5" fill="#7A6230"/><rect x="22.5" y="31" width="3" height="7" rx="1.5" fill="#7A6230"/>`,
    obra: g(24, 24, 0.52, 0, g(-50, -50, 1, 0, especiales.martillo().replace(/ filter="url\(#c\)"/g, ''))),
    descarga: `<path d="M24 7v20M14 19l10 10 10-10" stroke="${C.tinta}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 33v5a3 3 0 0 0 3 3h26a3 3 0 0 0 3-3v-5" stroke="${C.tinta}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    pausa: `<rect x="12" y="9" width="8" height="30" rx="3.5" fill="${C.tinta}"/><rect x="28" y="9" width="8" height="30" rx="3.5" fill="${C.tinta}"/>`,
    cerrar: `<path d="M13 13L35 35M35 13L13 35" ${T.replace('"3"', '"5.5"')}/>`,
    hecho: `<circle cx="24" cy="24" r="20" fill="${C.hoja}"/><path d="M14 25l7 7 13 -15" stroke="${C.crema}" stroke-width="5.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    tierra: `<rect x="5" y="5" width="38" height="38" rx="8" fill="#C9A57C"/><path d="M12 7l6 11 -8 8M18 18l12 3 4 -14M30 21l3 12 10 2M33 33l-9 9" stroke="#9A7550" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
  };
  const icono = (k, clase) => `<svg class="ico ${clase || ''}" viewBox="0 0 48 48" aria-hidden="true">${iconos[k]}</svg>`;

  const FICHAS = [
    { id: 'girasol', nombre: 'Solete', especie: 'Girasol alegre', texto: 'Se levanta cantando. Saluda a todo el mundo, incluidas las piedras.', como: null },
    { id: 'rosa', nombre: 'Carmina', especie: 'Rosa presumida', texto: 'Se mira en cada charco. Dice que las fotos no le hacen justicia.', como: null },
    { id: 'margarita', nombre: 'Miga', especie: 'Margarita adorable', texto: 'Cree que todo lo que vuela es su amigo. De momento acierta.', como: { nivel: 1 } },
    { id: 'gota', nombre: 'Plin', especie: 'Gota curiosa', texto: 'Se cayó de una nube por asomarse demasiado. No se arrepiente.', como: { nivel: 2 } },
    { id: 'tulipan', nombre: 'Lino', especie: 'Tulipán tímido', texto: 'Se cierra si lo miras mucho. Si le hablas bajito, se queda.', como: { nivel: 4 } },
    { id: 'cactus', nombre: 'Pincho', especie: 'Cactus gruñón', texto: 'No quiere abrazos. Bueno, uno. Pero con cuidado.', como: { nivel: 5 } },
    { id: 'seta', nombre: 'Siesta', especie: 'Seta dormilona', texto: 'Duerme veintitrés horas. La otra hora bosteza.', como: { mejora: 'setas' } }
  ];

  B.personajes = { piezas, especiales, otros, icono, FICHAS };
})();
