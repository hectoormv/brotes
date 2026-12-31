/* BROTES · mundos y niveles.
   Cada línea de LISTA es un nivel. Los movimientos y las estrellas están en AJUSTE,
   que rellena  node herramientas/ajustar.js  simulando partidas. */
(function (raiz) {
  'use strict';

  /* Dibujos de 8 x 8: cada # es una casilla. Sirven para tierra, lianas, hielo, sombra y huecos. */
  const F = {
    centro: '......../......../..####../..####../..####../..####../......../........',
    nucleo: '......../......../......../...##.../...##.../......../......../........',
    esquinas: '##....##/##....##/......../......../......../......../##....##/##....##',
    picos: '#......#/......../......../......../......../......../......../#......#',
    marco: '########/#......#/#......#/#......#/#......#/#......#/#......#/########',
    anillo: '......../.######./.#....#./.#....#./.#....#./.#....#./.######./........',
    cruz: '...##.../...##.../...##.../########/########/...##.../...##.../...##...',
    equis: '#......#/.#....#./..#..#../...##.../...##.../..#..#../.#....#./#......#',
    rombo: '......../...##.../..####../.######./.######./..####../...##.../........',
    corazon: '......../.##..##./########/########/.######./..####../...##.../........',
    flor: '......../...##.../.#.##.#./.######./.######./.#.##.#./...##.../........',
    abajo1: '......../......../......../......../......../......../......../########',
    abajo2: '......../......../......../......../......../......../########/########',
    abajo3: '......../......../......../......../......../########/########/########',
    abajo4: '......../......../......../......../########/########/########/########',
    arriba1: '########/......../......../......../......../......../......../........',
    arriba2: '########/########/......../......../......../......../......../........',
    lados: '#......#/#......#/#......#/#......#/#......#/#......#/#......#/#......#',
    lados2: '##....##/##....##/##....##/##....##/##....##/##....##/##....##/##....##',
    macizos: '......../##....##/##....##/##....##/##....##/##....##/##....##/........',
    pilares: '......../.#....#./.#....#./.#....#./.#....#./.#....#./.#....#./........',
    media: '......../......../......../########/########/......../......../........',
    raya: '......../......../......../......../########/......../......../........',
    ajedrez: '......../......../#.#.#.#./.#.#.#.#/#.#.#.#./.#.#.#.#/......../........',
    puntos: '......../.#..#..#/......../#..#..#./......../.#..#..#/......../........',
    pares: '......../.##..##./......../......../......../......../.##..##./........',
    escalera: '......../......../#......./##....../###...../####..../#####.../######..',
    duna: '......../......../......../......../...#..../..###..#/.#######/########',
    ola: '......../......../##...##./###.####/########/......../......../........',
    bordes: '########/......../......../......../......../......../......../########',
    todo: '########/########/########/########/########/########/########/########'
  };
  const casillas = (d) => {
    if (!d) return undefined;
    // 'cruz+nucleo' suma dibujos; donde se repiten hay dos capas.
    return d.split('+').flatMap((k) => [...F[k].replace(/\//g, '')].map((x, i) => (x === '#' ? i : -1)).filter((i) => i >= 0));
  };

  /* [nombre, piezas que hay que recoger, lo que tiene el mundo]
     tierra, lianas, hielo y sombra se convierten solas en objetivo. */
  const g = 'girasol', r = 'rosa', t = 'tulipan', c = 'cactus', m = 'margarita', a = 'gota';
  const LISTA = [
    // 1 · Invernadero abandonado
    ['Primeros brotes', { [g]: 10, [r]: 10 }], ['Sed de verano', { [a]: 16, [m]: 14 }],
    ['Tierra seca', {}, { tierra: 'centro' }], ['El tulipán tímido', { [t]: 20, [a]: 15 }],
    ['No tocar los pinchos', { [c]: 22 }, { tierra: 'abajo2' }], ['Ramo para el taller', { [r]: 16, [t]: 16, [m]: 16 }],
    ['Dos macizos', {}, { tierra: 'macizos' }], ['Mediodía', { [g]: 24, [a]: 24 }],
    ['El bancal grande', { [r]: 15 }, { tierra: 'abajo4' }], ['Todo florece', { [g]: 20, [m]: 20 }, { tierra: 'bordes+raya' }],
    // 2 · Prado encantado: viento
    ['La primera brisa', { [m]: 20 }, { viento: 4 }], ['Pétalos al aire', { [r]: 18, [t]: 18 }, { viento: 4 }],
    ['Hierba alta', { [g]: 14 }, { viento: 4, tierra: 'raya' }], ['Deshojando margaritas', { [m]: 34 }, { viento: 3 }],
    ['La veleta', {}, { viento: 3, tierra: 'cruz' }], ['Siembra a voleo', { [g]: 20, [a]: 20, [t]: 12 }, { viento: 3 }],
    ['Remolino', {}, { viento: 3, tierra: 'anillo' }], ['Viento de poniente', { [r]: 26, [c]: 22 }, { viento: 2 }],
    ['El espantapájaros', { [g]: 18 }, { viento: 2, tierra: 'equis+nucleo' }], ['Vendaval', { [m]: 22, [a]: 18 }, { viento: 2, tierra: 'media' }],
    // 3 · Desierto dorado: tierra de dos capas
    ['Arena caliente', {}, { tierra: 'nucleo+nucleo+pares' }], ['Flor de pincho', { [c]: 26 }, { tierra: 'nucleo+nucleo' }],
    ['El pozo', { [a]: 24 }, { tierra: 'centro+nucleo' }], ['Dunas', {}, { tierra: 'duna' }],
    ['Espejismo', { [a]: 18 }, { tierra: 'rombo' }], ['Oasis', { [a]: 20, [c]: 16 }, { tierra: 'centro+centro' }],
    ['Caravana', {}, { tierra: 'raya+raya+centro' }], ['Sol de justicia', { [g]: 28 }, { tierra: 'cruz+nucleo' }],
    ['Tormenta de arena', { [c]: 14 }, { tierra: 'ajedrez+ajedrez', viento: 3 }], ['El gran desierto', {}, { tierra: 'todo' }],
    // 4 · Selva tropical: lianas
    ['La primera liana', {}, { lianas: 'pares' }], ['Enredos', { [t]: 16 }, { lianas: 'pilares' }],
    ['Hojas gigantes', { [r]: 18 }, { lianas: 'picos+nucleo' }], ['Cortina verde', {}, { lianas: 'raya' }],
    ['Orquídeas', { [t]: 24, [r]: 18 }, { lianas: 'puntos' }], ['Raíces', {}, { lianas: 'puntos', tierra: 'abajo1' }],
    ['El claro', { [g]: 18 }, { lianas: 'anillo' }], ['Lluvia de selva', { [a]: 26 }, { lianas: 'equis', viento: 4 }],
    ['La serpiente', { [c]: 16 }, { lianas: 'ajedrez' }], ['Corazón de la selva', {}, { lianas: 'flor', tierra: 'centro' }],
    // 5 · Montañas nevadas: hielo con semillas dentro
    ['Primera nevada', {}, { hielo: 'picos' }], ['Semillas dormidas', { [m]: 16 }, { hielo: 'nucleo+picos' }],
    ['Carámbanos', {}, { hielo: 'arriba1' }], ['Edelweiss', { [m]: 26 }, { hielo: 'pares' }],
    ['Ventisca', { [a]: 16 }, { hielo: 'pares', viento: 3 }], ['Lago helado', {}, { hielo: 'nucleo+nucleo+pares' }],
    ['El refugio', { [r]: 16 }, { hielo: 'pilares' }], ['Deshielo', { [a]: 20 }, { hielo: 'arriba1', tierra: 'abajo2' }],
    ['Grietas', {}, { hielo: 'puntos+puntos' }], ['La cumbre', { [t]: 16 }, { hielo: 'arriba2', lianas: 'pares' }],
    // 6 · Costa tropical: la marea cambia hacia dónde caen las piezas
    ['Sube la marea', { [a]: 22 }, { marea: 4 }], ['Orilla', { [t]: 16 }, { marea: 4, tierra: 'abajo1' }],
    ['Vaivén', { [g]: 20, [r]: 20 }, { marea: 3 }], ['Olas', {}, { marea: 3, tierra: 'ola' }],
    ['Algas', { [a]: 16 }, { marea: 3, lianas: 'pilares' }], ['El faro', { [g]: 26 }, { marea: 3, tierra: 'pilares' }],
    ['Bajamar', {}, { marea: 2, tierra: 'bordes' }], ['Cubitos en la playa', { [m]: 14 }, { marea: 3, hielo: 'media' }],
    ['Marejada', { [t]: 22, [a]: 22 }, { marea: 2, viento: 3 }], ['Marea viva', {}, { marea: 2, tierra: 'rombo', lianas: 'nucleo' }],
    // 7 · Bosque luminoso: la sombra crece si no la iluminas
    ['Cae la noche', {}, { sombra: 'nucleo+pares' }], ['Luciérnagas', { [g]: 18 }, { sombra: 'centro' }],
    ['Rincones oscuros', { [r]: 16 }, { sombra: 'esquinas' }], ['El sendero', {}, { sombra: 'media', tierra: 'raya' }],
    ['Luna nueva', { [m]: 26 }, { sombra: 'rombo' }], ['Zarzas de noche', {}, { sombra: 'abajo2', lianas: 'pilares' }],
    ['Brisa nocturna', { [t]: 20 }, { sombra: 'anillo', viento: 3 }], ['Rocío', { [a]: 24 }, { sombra: 'cruz' }],
    ['Escarcha', {}, { sombra: 'abajo3', hielo: 'pares' }], ['El bosque entero', { [g]: 14 }, { sombra: 'abajo4', tierra: 'centro' }],
    // 8 · Jardín flotante: islas con huecos entre medias
    ['Primer salto', { [r]: 18, [m]: 16 }, { huecos: 'picos' }], ['Isla con lago', { [a]: 24 }, { huecos: 'nucleo' }],
    ['Dos orillas', { [t]: 16 }, { huecos: 'istmo', tierra: 'raya' }], ['Archipiélago', { [g]: 18 }, { huecos: 'cuatro' }],
    ['Lianas colgantes', { [r]: 14 }, { huecos: 'nucleo', lianas: 'pares' }], ['Corriente de aire', { [m]: 24 }, { huecos: 'picos+nucleo', viento: 3 }],
    ['Nubes de hielo', {}, { huecos: 'cuatro', hielo: 'pares' }], ['Ingrávido', { [a]: 18, [t]: 18 }, { huecos: 'balcon', marea: 3 }],
    ['Noche en las alturas', { [g]: 12 }, { huecos: 'nucleo', sombra: 'esquinas', viento: 4 }],
    ['El jardín de Remedios', { [r]: 18, [m]: 18 }, { huecos: 'cuatro', tierra: 'rombo', lianas: 'pares' }]
  ];
  // Islas: solo se usan como huecos.
  F.istmo = '...##.../...##.../...##.../......../......../...##.../...##.../...##...';
  F.cuatro = '...##.../......../......../##.##.##/##.##.##/......../......../...##...';
  F.balcon = '##....../......../......../......../......../......../......../......##';

  /*AJUSTE*/
  // nivel: [movimientos, puntos para 2 estrellas, puntos para 3]
  const AJUSTE = {
    1: [25, 4400, 5500],
    2: [19, 5000, 6100],
    3: [19, 5000, 6400],
    4: [20, 5400, 6500],
    5: [44, 8500, 11500],
    6: [19, 5000, 6200],
    7: [40, 8300, 11500],
    8: [23, 6400, 7900],
    9: [39, 8400, 11600],
    10: [39, 8600, 11200],
    11: [21, 5600, 6900],
    12: [20, 5500, 6600],
    13: [23, 5400, 6700],
    14: [28, 8100, 9700],
    15: [28, 6900, 9000],
    16: [19, 5800, 7100],
    17: [24, 6000, 8000],
    18: [21, 6200, 7800],
    19: [33, 8900, 11000],
    20: [21, 6500, 7900],
    21: [28, 6400, 8300],
    22: [26, 6900, 8500],
    23: [25, 6700, 8100],
    24: [45, 8500, 11400],
    25: [22, 6200, 7800],
    26: [25, 6800, 8500],
    27: [32, 7900, 9600],
    28: [29, 7800, 9600],
    29: [35, 9200, 12100],
    30: [41, 10200, 12600],
    31: [44, 7400, 10200],
    32: [45, 8400, 11600],
    33: [45, 8100, 11400],
    34: [43, 6700, 9700],
    35: [42, 8200, 11100],
    36: [45, 9900, 12700],
    37: [44, 9200, 12300],
    38: [45, 10000, 12600],
    39: [44, 8900, 12100],
    40: [44, 9300, 11400],
    41: [24, 4700, 6100],
    42: [23, 5800, 7300],
    43: [15, 3900, 4900],
    44: [23, 6600, 8100],
    45: [15, 4500, 5600],
    46: [15, 4200, 5200],
    47: [17, 4900, 5900],
    48: [38, 8400, 11500],
    49: [18, 5200, 6300],
    50: [23, 6100, 7600],
    51: [21, 5600, 6800],
    52: [38, 6400, 8700],
    53: [21, 5900, 7300],
    54: [28, 6500, 8200],
    55: [33, 7400, 9400],
    56: [23, 6500, 7900],
    57: [32, 7600, 9900],
    58: [16, 4600, 5900],
    59: [18, 5900, 7500],
    60: [19, 5600, 7500],
    61: [15, 3600, 4800],
    62: [17, 4700, 5900],
    63: [18, 4700, 6000],
    64: [17, 4000, 5400],
    65: [21, 6000, 7400],
    66: [38, 7900, 11100],
    67: [15, 4600, 5900],
    68: [19, 5500, 7100],
    69: [15, 4300, 5600],
    70: [16, 4900, 6500],
    71: [20, 5100, 6500],
    72: [27, 5600, 6700],
    73: [25, 4000, 5000],
    74: [25, 3700, 4400],
    75: [40, 6300, 8200],
    76: [24, 5300, 6300],
    77: [19, 3000, 3600],
    78: [17, 5000, 6100],
    79: [15, 3400, 4400],
    80: [40, 5600, 6700]
  };
  /*FIN*/

  const NIVELES = LISTA.map(([nombre, piezas, extra], k) => {
    const n = k + 1, e = extra || {}, v = { n, nombre, mundo: Math.ceil(n / 10), viento: e.viento, marea: e.marea };
    const [movs, dos, tres] = AJUSTE[n] || [30, 6000, 9000];
    v.huecos = casillas(e.huecos);
    const vacias = new Set(v.huecos || []);
    v.objetivos = Object.assign({}, piezas);
    for (const [campo, meta] of [['tierra', 'tierra'], ['lianas', 'liana'], ['hielo', 'semilla'], ['sombra', 'sombra']]) {
      if (!e[campo]) continue;
      v[campo] = casillas(e[campo]).filter((i) => !vacias.has(i));
      if (campo === 'sombra' || campo === 'lianas') v[campo] = [...new Set(v[campo])];
      if (campo === 'lianas' && e.hielo) v.lianas = v.lianas.filter((i) => !casillas(e.hielo).includes(i));
      v.objetivos[meta] = campo === 'hielo' ? new Set(v[campo]).size : v[campo].length;
    }
    v.movs = movs;
    v.estrellas = [0, dos, tres];
    return v;
  });

  const MUNDOS = [
    { id: 'invernadero', nombre: 'Invernadero abandonado', color: '#8FB996', texto: 'Aprende a juntar, regar y restaurar.' },
    { id: 'prado', nombre: 'Prado encantado', color: '#B9CF7A', texto: 'El viento empuja una fila entera cada pocos movimientos.' },
    { id: 'desierto', nombre: 'Desierto dorado', color: '#E7BE73', texto: 'La tierra dura necesita dos riegos.' },
    { id: 'selva', nombre: 'Selva tropical', color: '#5FA36F', texto: 'Las lianas sujetan piezas: combínalas para soltarlas.' },
    { id: 'montanas', nombre: 'Montañas nevadas', color: '#A9C8DA', texto: 'Rompe el hielo desde al lado y rescata las semillas.' },
    { id: 'costa', nombre: 'Costa tropical', color: '#7CC6C3', texto: 'Con la marea, las piezas caen hacia arriba.' },
    { id: 'bosque', nombre: 'Bosque luminoso', color: '#8C86C4', texto: 'La sombra crece si no la iluminas.' },
    { id: 'jardin', nombre: 'Jardín flotante', color: '#E4A9BC', texto: 'Islas con huecos: las piezas saltan de una a otra.' }
  ];

  const api = { F, NIVELES, MUNDOS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else (raiz.BROTES = raiz.BROTES || {}).datos = api;
})(typeof window !== 'undefined' ? window : globalThis);
