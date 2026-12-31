/* BROTES · taller de papel.
   Todo el arte del juego son dibujos SVG recortados como pegatinas de papel:
   borde crema, sombra propia y grano. Se convierten a mapa de bits una sola vez. */
(function () {
  'use strict';
  const B = (window.BROTES = window.BROTES || {});

  const C = {
    crema: '#FFF5DE', papel: '#F6E8C8', tinta: '#2C4636', carbon: '#33291F',
    salvia: '#A9CBA6', salviaClara: '#C6DFBF', salviaHonda: '#6F9E79', bosque: '#2F5F49',
    hoja: '#4F9A5B', hojaClara: '#79BC6C', hojaHonda: '#357048',
    terracota: '#CF7A4E', terracotaHonda: '#A8583A', terracotaClara: '#E39A6C',
    sol: '#FFC93C', solHondo: '#F2A328', rosa: '#E8505B', rosaHonda: '#BF3548', rosaClara: '#F5818A',
    lila: '#9B6BD1', lilaHonda: '#7449AB', lilaClara: '#BD97E6',
    agua: '#4FA9DE', aguaHonda: '#2F80BD', aguaClara: '#9BD8F2',
    tierra: '#6E4A35', tierraHonda: '#523425', madera: '#B07B4F', maderaHonda: '#8A5B38', maderaClara: '#CB9A6B',
    piedra: '#D9D3C2', piedraHonda: '#B5AE9B', piedraClara: '#EEE9DB'
  };

  // WebView antiguos sin esquinas redondeadas en canvas.
  const cp = CanvasRenderingContext2D.prototype;
  if (!cp.roundRect) cp.roundRect = function (x, y, w, h, r) {
    r = Math.max(0, Math.min(r || 0, Math.abs(w) / 2, Math.abs(h) / 2));
    this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath();
  };

  const n1 = (v) => Math.round(v * 10) / 10;

  function svg(w, h, cuerpo, op) {
    const o = Object.assign({ borde: 4, sombra: 3, grano: 0.32, capa: 1, bordeColor: C.crema }, op);
    const borde = o.borde
      ? `<feGaussianBlur in="SourceAlpha" stdDeviation="${n1(o.borde * 0.62)}"/>
         <feComponentTransfer result="s"><feFuncA type="linear" slope="22" intercept="-1.1"/></feComponentTransfer>
         <feFlood flood-color="${o.bordeColor}"/><feComposite in2="s" operator="in" result="b"/>`
      : `<feOffset in="SourceAlpha" result="s"/><feFlood flood-opacity="0" result="b"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs>
      <filter id="p" filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" color-interpolation-filters="sRGB">
        ${borde}
        <feGaussianBlur in="s" stdDeviation="${n1(o.sombra * 0.55 + 0.01)}"/><feOffset dy="${o.sombra}"/>
        <feColorMatrix values="0 0 0 0 .1  0 0 0 0 .2  0 0 0 0 .14  0 0 0 ${o.sombra ? 0.42 : 0} 0" result="d"/>
        <feTurbulence type="fractalNoise" baseFrequency="${o.freq || 0.55}" numOctaves="2" seed="4"/>
        <feColorMatrix values="0 0 0 0 .25  0 0 0 0 .18  0 0 0 0 .1  ${o.grano} 0 0 0 ${n1(-o.grano * 4) / 10}"/>
        <feComposite in2="SourceAlpha" operator="in" result="n"/>
        <feMerge><feMergeNode in="d"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/><feMergeNode in="n"/></feMerge>
      </filter>
      <filter id="c" x="-20%" y="-20%" width="140%" height="150%" color-interpolation-filters="sRGB">
        <feDropShadow dx="0" dy="${n1(1.3 * o.capa)}" stdDeviation="${n1(1.1 * o.capa)}" flood-color="#1d3324" flood-opacity=".38"/></filter>
      </defs><g filter="url(#p)">${cuerpo}</g></svg>`;
  }

  function rasterizar(texto, w, h) {
    return new Promise((ok, mal) => {
      const img = new Image();
      img.onload = () => {
        const cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(w));
        cv.height = Math.max(1, Math.round(h));
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        ok(cv);
      };
      img.onerror = () => mal(new Error('No se pudo dibujar un recurso'));
      const conTam = texto.replace(/width="[\d.]+" height="[\d.]+"><defs>/, `width="${Math.round(w)}" height="${Math.round(h)}"><defs>`);
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(conTam);
    });
  }

  /* ---------- piezas de papel reutilizables ---------- */

  const g = (x, y, s, r, cuerpo, extra) =>
    `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(r || 0)}) scale(${s === undefined ? 1 : Math.round(s * 1000) / 1000})" ${extra || ''}>${cuerpo}</g>`;
  const capa = (cuerpo) => `<g filter="url(#c)">${cuerpo}</g>`;

  const petalo = (l, w, color) =>
    `<path d="M0 0C${n1(w)} ${n1(-l * 0.3)} ${n1(w)} ${n1(-l * 0.98)} 0 ${n1(-l)}C${n1(-w)} ${n1(-l * 0.98)} ${n1(-w)} ${n1(-l * 0.3)} 0 0Z" fill="${color}"/>`;

  function corona(n, l, w, color, giro) {
    let s = '';
    for (let i = 0; i < n; i++) s += `<g transform="rotate(${n1((360 / n) * i + (giro || 0))})">${petalo(l, w, color)}</g>`;
    return s;
  }

  // Hoja de dos tonos, con el pliegue central del papel.
  const hoja = (l, w, a, b) =>
    `<path d="M0 0C${n1(w)} ${n1(-l * 0.25)} ${n1(w)} ${n1(-l * 0.7)} 0 ${-l}C${n1(-w)} ${n1(-l * 0.7)} ${n1(-w)} ${n1(-l * 0.25)} 0 0Z" fill="${a || C.hojaClara}"/>
     <path d="M0 0C${n1(w)} ${n1(-l * 0.25)} ${n1(w)} ${n1(-l * 0.7)} 0 ${-l}Z" fill="${b || C.hoja}"/>`;

  // Círculo ondulado: base de peonías, arbustos y nubes de follaje.
  function ondas(r, n, prof, color, giro) {
    let d = '';
    for (let i = 0; i < n; i++) {
      const a0 = ((i + (giro || 0)) / n) * Math.PI * 2, a1 = ((i + 1 + (giro || 0)) / n) * Math.PI * 2, am = (a0 + a1) / 2;
      const R = r * (1 + prof * 1.9);
      if (!i) d += `M${n1(Math.cos(a0) * r)} ${n1(Math.sin(a0) * r)}`;
      d += `Q${n1(Math.cos(am) * R)} ${n1(Math.sin(am) * R)} ${n1(Math.cos(a1) * r)} ${n1(Math.sin(a1) * r)}`;
    }
    return `<path d="${d}Z" fill="${color}"/>`;
  }

  /* Caras. ojos: normal | cerrados | felices | medio | lado · boca: sonrisa | abierta | recta | gruñe | o | picara */
  function cara(o) {
    const e = Object.assign({ x: 0, y: 0, s: 1, sep: 9, ojos: 'normal', boca: 'sonrisa', rubor: '#F28C7D', color: C.carbon }, o);
    const t = `stroke="${e.color}" stroke-width="2.3" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
    let r = '';
    if (e.rubor) r += `<ellipse cx="${-e.sep - 4.6}" cy="5" rx="3.6" ry="2.3" fill="${e.rubor}" opacity=".75"/><ellipse cx="${e.sep + 4.6}" cy="5" rx="3.6" ry="2.3" fill="${e.rubor}" opacity=".75"/>`;
    for (const l of [-1, 1]) {
      const x = l * e.sep;
      if (e.ojos === 'cerrados') r += `<path d="M${x - 3.8} -1.4q3.8 4 7.6 0" ${t}/>`;
      else if (e.ojos === 'felices') r += `<path d="M${x - 3.8} 1q3.8 -5.4 7.6 0" ${t}/>`;
      else {
        const m = e.ojos === 'lado' ? 1.5 : 0;
        r += `<ellipse cx="${x}" cy="-1" rx="3.7" ry="4.7" fill="${e.color}"/><circle cx="${x + 1.2 + m}" cy="-2.9" r="1.5" fill="#fff"/><circle cx="${x - 1.2 + m}" cy=".9" r=".8" fill="#fff" opacity=".8"/>`;
        if (e.ojos === 'medio') r += `<path d="M${x - 5} -2.2q5 -5.8 10 0l0 -5h-10z" fill="${e.parpado || '#fff'}"/><path d="M${x - 4.6} -2q4.6 -1.8 9.2 0" ${t}/>`;
      }
      if (e.pestanas) r += `<path d="M${x + l * 3.6} -3.6l${l * 3} -2.4M${x + l * 4.2} -1l${l * 3.3} -.7" ${t.replace('2.3', '1.6')}/>`;
      if (e.cejas) r += `<path d="M${x - l * 4.4} ${e.cejas === 'pena' ? -9.5 : -5.4}L${x + l * 4.6} ${e.cejas === 'pena' ? -6.5 : -9.2}" ${t.replace('2.3', '2.8')}/>`;
    }
    const bocas = {
      sonrisa: `<path d="M-4.6 5.4q4.6 5 9.2 0" ${t}/>`,
      abierta: `<path d="M-5 4.8h10q-.6 7 -5 7t-5 -7z" fill="${e.color}"/><path d="M-2.8 9.8q2.8 -2.4 5.6 0q-1 2 -2.8 2t-2.8 -2z" fill="#F07167"/>`,
      recta: `<path d="M-2.6 7h5.2" ${t}/>`,
      gruñe: `<path d="M-5 8.6q5 -4.6 10 0" ${t}/>`,
      o: `<ellipse cx="0" cy="7.4" rx="2.2" ry="2.7" fill="${e.color}"/>`,
      picara: `<path d="M-4 6.4q5 3.6 8.4 -1.4" ${t}/>`
    };
    return g(e.x, e.y, e.s, 0, r + bocas[e.boca]);
  }

  B.papel = { C, svg, rasterizar, g, capa, petalo, corona, hoja, ondas, cara, n1 };
})();
