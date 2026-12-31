/* BROTES · ambiente de cada mundo durante la partida: colores del tablero y paisaje de fondo.
   El mundo 1 usa como fondo el invernadero del jugador. */
(function () {
  'use strict';
  const B = window.BROTES;
  const azar = B.motor.azar;

  // [marco, casilla clara, casilla oscura]
  const TABLERO = [null,
    ['#7FAE86', '#CBE2C3', '#B4D3AE'], ['#93AE58', '#E1EBB9', '#CFDD9C'], ['#C99650', '#F6E3B8', '#EED39C'],
    ['#4C8A62', '#BFDDB4', '#A3CB9C'], ['#7FA6BE', '#E4F0F5', '#CEE2EC'], ['#4FA3A1', '#D3EEE6', '#B9E0D8'],
    ['#6A63A6', '#CFC9EA', '#BBB3DF'], ['#CB88A0', '#FBE3E6', '#F3CFD7']];

  function capa(x, w, h, base, alto, color, f, fase) {
    x.fillStyle = color; x.beginPath(); x.moveTo(0, h);
    for (let i = 0; i <= 40; i++) x.lineTo((i / 40) * w, h * base - Math.sin((i / 40) * f + fase) * h * alto - Math.sin((i / 40) * f * 2.3 + fase) * h * alto * 0.35);
    x.lineTo(w, h); x.fill();
  }
  const cielo = (x, w, h, a, b) => { const g = x.createLinearGradient(0, 0, 0, h * 0.7); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, w, h); };
  const bola = (x, a, b, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };
  const tri = (x, a, b, an, al, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(a - an, b); x.lineTo(a, b - al); x.lineTo(a + an, b); x.fill(); };
  const nube = (x, a, b, r, c) => { [[-1, 0, 0.6], [0, -0.35, 0.9], [1, 0, 0.65], [0.4, 0.1, 0.7], [-0.4, 0.1, 0.7]].forEach((q) => bola(x, a + q[0] * r, b + q[1] * r, r * q[2], c)); };

  const PAISAJE = {
    2(x, w, h, u, r) {
      cielo(x, w, h, '#8CCBE8', '#EAF3C8'); bola(x, w * 0.76, h * 0.13, u * 0.09, '#FFE58A');
      nube(x, w * 0.2, h * 0.13, u * 0.08, '#FFFDF3'); nube(x, w * 0.55, h * 0.2, u * 0.06, '#FFFDF3');
      capa(x, w, h, 0.36, 0.03, '#C3D98E', 5, 0); capa(x, w, h, 0.5, 0.04, '#A9CB6D', 4, 2); capa(x, w, h, 0.72, 0.03, '#8DB955', 6, 4);
      for (let i = 0; i < 70; i++) bola(x, r() * w, h * (0.5 + r() * 0.5), u * (0.008 + r() * 0.012), ['#fff', '#FFC93C', '#F5818A', '#BD97E6'][i % 4]);
    },
    3(x, w, h, u, r) {
      cielo(x, w, h, '#F7B267', '#FFE9B8'); bola(x, w * 0.28, h * 0.17, u * 0.13, '#FFF3C4');
      capa(x, w, h, 0.38, 0.05, '#EFC27C', 4, 1); capa(x, w, h, 0.55, 0.06, '#E3AC5E', 5, 3); capa(x, w, h, 0.78, 0.05, '#D2944A', 4, 0);
      for (let i = 0; i < 7; i++) {
        const a = w * (i / 6), b = h * (0.52 + r() * 0.35), s = u * (0.05 + r() * 0.04);
        x.strokeStyle = '#4F8F5E'; x.lineWidth = s * 0.55; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath();
        x.moveTo(a, b); x.lineTo(a, b - s * 3); x.moveTo(a, b - s); x.lineTo(a + s, b - s); x.lineTo(a + s, b - s * 2); x.stroke();
      }
    },
    4(x, w, h, u, r) {
      cielo(x, w, h, '#6DB38A', '#D9EDB8');
      for (let k = 0; k < 3; k++) for (let i = 0; i < 16; i++) bola(x, r() * w, h * (0.02 + k * 0.03) + r() * h * 0.12, u * 0.11, ['#2F6B4B', '#3E8557', '#549C62'][k]);
      for (let i = 0; i < 9; i++) { x.fillStyle = '#5B4632'; x.fillRect(w * (i / 8) - u * 0.02, h * 0.1, u * 0.04, h * 0.6); }
      capa(x, w, h, 0.6, 0.05, '#3E8557', 9, 1); capa(x, w, h, 0.75, 0.05, '#2F6B4B', 8, 3);
      for (let i = 0; i < 26; i++) bola(x, r() * w, h * (0.55 + r() * 0.45), u * 0.02, ['#F5818A', '#FFC93C', '#F58A3C'][i % 3]);
    },
    5(x, w, h, u, r) {
      cielo(x, w, h, '#93BEDB', '#EDF5F8');
      for (const [a, al] of [[0.12, 0.3], [0.45, 0.4], [0.82, 0.34]]) { tri(x, w * a, h * 0.56, u * 0.42, h * al, '#8FAEC4'); tri(x, w * a, h * (0.56 - al * 0.62), u * 0.16, h * al * 0.38, '#fff'); }
      capa(x, w, h, 0.52, 0.03, '#DDEBF2', 5, 1); capa(x, w, h, 0.72, 0.03, '#F4F9FB', 4, 3);
      for (let i = 0; i < 12; i++) { const a = w * ((i + 0.5) / 12), b = h * (0.56 + r() * 0.3); tri(x, a, b, u * 0.05, u * 0.17, '#5F8F86'); tri(x, a, b - u * 0.07, u * 0.04, u * 0.13, '#79A89D'); }
      for (let i = 0; i < 60; i++) bola(x, r() * w, r() * h, u * 0.007, '#fff');
    },
    6(x, w, h, u, r) {
      cielo(x, w, h, '#7FD0E6', '#FFF1CF'); bola(x, w * 0.7, h * 0.16, u * 0.1, '#FFE58A');
      x.fillStyle = '#4BB3C4'; x.fillRect(0, h * 0.34, w, h * 0.4); capa(x, w, h, 0.45, 0.008, '#69C6D0', 20, 1); capa(x, w, h, 0.56, 0.01, '#8FD9DB', 16, 2);
      capa(x, w, h, 0.68, 0.02, '#fff', 7, 0); capa(x, w, h, 0.7, 0.02, '#F3DCA6', 7, 0);
      for (const [a, d] of [[0.06, 1], [0.94, -1]]) {
        const px = w * a + d * u * 0.09, py = h * 0.34; x.strokeStyle = '#A87B4F'; x.lineWidth = u * 0.035; x.lineCap = 'round'; x.beginPath(); x.moveTo(w * a, h * 0.8); x.quadraticCurveTo(w * a, h * 0.5, px, py); x.stroke();
        x.strokeStyle = '#4F9A5B'; for (let k = 0; k < 7; k++) { const g = k * 0.9; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(g) * u * 0.1, py + Math.sin(g) * u * 0.06 - u * 0.06, px + Math.cos(g) * u * 0.17, py + Math.sin(g) * u * 0.1 + u * 0.03); x.stroke(); }
      }
      for (let i = 0; i < 16; i++) bola(x, r() * w, h * (0.78 + r() * 0.2), u * 0.012, ['#F5818A', '#fff', '#F2A65A'][i % 3]);
    },
    7(x, w, h, u, r) {
      cielo(x, w, h, '#2B2A5C', '#5E5AA0'); bola(x, w * 0.75, h * 0.13, u * 0.07, '#F4F0CF');
      for (let i = 0; i < 40; i++) bola(x, r() * w, r() * h * 0.4, u * 0.005, '#FFF6D0');
      for (let i = 0; i < 12; i++) { const a = r() * w; x.fillStyle = '#34326B'; x.fillRect(a, 0, u * 0.05, h * 0.75); bola(x, a, h * 0.02, u * 0.13, '#3B3A78'); }
      capa(x, w, h, 0.62, 0.03, '#3F4A7C', 6, 1); capa(x, w, h, 0.78, 0.03, '#33406B', 5, 3);
      for (let i = 0; i < 14; i++) {
        const a = w * ((i + 0.5) / 14), b = h * (0.6 + r() * 0.35), s = u * (0.04 + r() * 0.05), c = ['#7BF0DC', '#B79BFF', '#FFD37A'][i % 3];
        const g = x.createRadialGradient(a, b, 0, a, b, s * 3); g.addColorStop(0, c + '99'); g.addColorStop(1, c + '00'); x.fillStyle = g; x.fillRect(a - s * 3, b - s * 3, s * 6, s * 6);
        x.fillStyle = '#F3EBD8'; x.fillRect(a - s * 0.25, b, s * 0.5, s); x.fillStyle = c; x.beginPath(); x.arc(a, b, s, Math.PI, 0); x.fill();
      }
    },
    8(x, w, h, u, r) {
      cielo(x, w, h, '#9CC9F0', '#FBE1E8'); bola(x, w * 0.3, h * 0.12, u * 0.08, '#FFF0B0');
      for (let i = 0; i < 12; i++) nube(x, r() * w, h * (0.1 + r() * 0.85), u * (0.05 + r() * 0.06), i % 3 ? '#fff' : '#FBEAF0');
      for (const [a, b, s] of [[0.1, 0.36, 0.17], [0.9, 0.3, 0.15], [0.06, 0.74, 0.14], [0.95, 0.68, 0.18], [0.5, 0.2, 0.12]]) {
        const X = w * a, Y = h * b, S = u * s; x.fillStyle = '#A87B58'; x.beginPath(); x.moveTo(X - S, Y); x.quadraticCurveTo(X, Y + S * 1.7, X + S, Y); x.fill();
        x.fillStyle = '#8FCB7A'; x.beginPath(); x.ellipse(X, Y, S * 1.06, S * 0.26, 0, 0, 7); x.fill();
        bola(x, X + S * 0.3, Y - S * 0.45, S * 0.36, '#F5A3BD'); bola(x, X - S * 0.4, Y - S * 0.25, S * 0.24, '#6FB26D');
      }
    }
  };
  /* Pinta el fondo de un mundo. Devuelve false en el mundo 1 (invernadero). */
  function pintar(m, x, w, h) {
    if (!PAISAJE[m]) return false;
    PAISAJE[m](x, w, h, Math.min(w, h * 0.7), azar(m * 17));
    return true;
  }
  B.arteMundos = { TABLERO, pintar };
})();
