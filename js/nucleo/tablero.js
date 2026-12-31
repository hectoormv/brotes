/* BROTES · motor del tablero (sin gráficos).
   Calcula cada jugada y devuelve una lista de pasos que la pantalla anima.
   No depende del navegador: también se ejecuta en Node para las pruebas. */
(function (raiz) {
  'use strict';

  const N = 8;
  const TIPOS = ['girasol', 'rosa', 'tulipan', 'cactus', 'margarita', 'gota'];
  const PUNTOS_PIEZA = 20;
  const PUNTOS_ESPECIAL = { regadera: 60, bomba: 80, arcoiris: 150 };

  function azar(semilla) {
    let s = semilla >>> 0;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const fila = (i) => Math.floor(i / N);
  const col = (i) => i % N;
  const idx = (f, c) => f * N + c;
  const dentro = (f, c) => f >= 0 && f < N && c >= 0 && c < N;
  const vecinas = (a, b) =>
    Math.abs(fila(a) - fila(b)) + Math.abs(col(a) - col(b)) === 1;

  class Tablero {
    constructor(opciones) {
      const o = opciones || {};
      this.rnd = azar(o.semilla === undefined ? (Math.random() * 2 ** 32) | 0 : o.semilla);
      this.nid = 1;
      this.celdas = new Array(N * N).fill(null);
      // Tierra seca: capas que se riegan al eliminar la pieza de encima.
      this.tierra = new Array(N * N).fill(0);
      (o.tierra || []).forEach((i) => this.tierra[i]++); // repetida = dos capas
      // Huecos entre islas: casillas que no existen; las piezas los saltan al caer.
      this.hueco = new Array(N * N).fill(false);
      (o.huecos || []).forEach((i) => (this.hueco[i] = true));
      // Sombra: se ilumina al eliminar encima o al lado; si no, crece.
      this.sombra = new Array(N * N).fill(false);
      (o.sombra || []).forEach((i) => (this.sombra[i] = true));
      this.huboLuz = false;
      (o.lianas || []).forEach((i) => (this.celdas[i] = { liana: true }));
      (o.hielo || []).forEach((i) => (this.celdas[i] = { hielo: ((this.celdas[i] && this.celdas[i].hielo) || 0) + 1 }));
      this.gravedad = 1; // 1 cae hacia abajo, -1 flota hacia arriba
      this.turno = 0;
      this.viento = o.viento || 0; // sopla cada tantos movimientos
      this.marea = o.marea || 0; // cambia la gravedad cada tantos movimientos
      this.llenarInicial();
      this.prepararViento();
    }

    prepararViento() {
      if (!this.viento) return;
      this.vientoFila = Math.floor(this.rnd() * N);
      this.vientoDir = this.rnd() < 0.5 ? -1 : 1;
    }

    /* ¿Se puede arrastrar? Ni huecos, ni piezas con lianas, ni hielo. */
    movible(i) {
      const p = this.celdas[i];
      return !!p && !p.liana && !p.hielo;
    }

    pieza(tipo, esp) {
      return { id: this.nid++, tipo: esp ? -1 : tipo, esp: esp || null };
    }

    llenarInicial() {
      let vueltas = 0;
      do {
        for (let i = 0; i < N * N; i++) {
          if (this.hueco[i]) { this.celdas[i] = null; continue; }
          const antes = this.celdas[i];
          if (antes && antes.hielo) {
            this.celdas[i] = Object.assign(this.pieza(-1), { hielo: antes.hielo });
            continue;
          }
          let t;
          do {
            t = Math.floor(this.rnd() * TIPOS.length);
          } while (this.formaria(i, t));
          this.celdas[i] = this.pieza(t);
          if (antes && antes.liana) this.celdas[i].liana = true;
        }
        if (++vueltas > 500) {
          // Casi todo bloqueado: una bomba garantiza que siempre haya salida.
          const libre = this.celdas.findIndex((p, i) => this.movible(i));
          this.celdas[libre < 0 ? this.celdas.findIndex(Boolean) : libre] = this.pieza(-1, 'bomba');
        }
      } while (!this.hayMovimientos());
    }

    formaria(i, t) {
      const f = fila(i), c = col(i), k = this.celdas;
      const es = (ff, cc) => dentro(ff, cc) && k[idx(ff, cc)] && k[idx(ff, cc)].tipo === t;
      return (es(f, c - 1) && es(f, c - 2)) || (es(f - 1, c) && es(f - 2, c));
    }

    /* ---------- detección ---------- */

    lineas() {
      const r = [];
      const mirar = (leer, hor) => {
        for (let a = 0; a < N; a++) {
          let ini = 0;
          for (let b = 1; b <= N; b++) {
            const p = this.celdas[leer(a, ini)];
            const q = b < N ? this.celdas[leer(a, b)] : null;
            if (q && p && p.tipo >= 0 && q.tipo === p.tipo) continue;
            if (p && p.tipo >= 0 && b - ini >= 3) {
              const cs = [];
              for (let k = ini; k < b; k++) cs.push(leer(a, k));
              r.push({ tipo: p.tipo, celdas: cs, hor });
            }
            ini = b;
          }
        }
      };
      mirar((f, c) => idx(f, c), true);
      mirar((c, f) => idx(f, c), false);
      return r;
    }

    /* Une líneas del mismo tipo que se cruzan y decide qué potenciador nace. */
    grupos(preferidas) {
      const pref = preferidas || [];
      const restantes = this.lineas();
      const gs = [];
      while (restantes.length) {
        const g = [restantes.pop()];
        for (let cambio = true; cambio; ) {
          cambio = false;
          for (let i = restantes.length - 1; i >= 0; i--) {
            const l = restantes[i];
            if (l.tipo === g[0].tipo && g.some((x) => x.celdas.some((c) => l.celdas.includes(c)))) {
              g.push(l);
              restantes.splice(i, 1);
              cambio = true;
            }
          }
        }
        const celdas = [...new Set(g.flatMap((l) => l.celdas))];
        const max = Math.max(...g.map((l) => l.celdas.length));
        const cruce = g.some((l) => l.hor) && g.some((l) => !l.hor);
        const esp = max >= 5 ? 'arcoiris' : cruce ? 'bomba' : max === 4 ? 'regadera' : null;
        let nace = -1;
        if (esp) {
          nace = pref.find((p) => celdas.includes(p));
          if (nace === undefined && cruce)
            nace = celdas.find((c) => g.filter((l) => l.celdas.includes(c)).length > 1);
          if (nace === undefined) nace = g[0].celdas[Math.floor(g[0].celdas.length / 2)];
        }
        gs.push({ tipo: g[0].tipo, celdas, esp, nace });
      }
      return gs;
    }

    cambiar(a, b) {
      const t = this.celdas[a];
      this.celdas[a] = this.celdas[b];
      this.celdas[b] = t;
    }

    /* Devuelve la mejor jugada disponible (para la pista) o null. */
    buscarMovimiento() {
      let mejor = null;
      for (let i = 0; i < N * N; i++) {
        const js = [];
        if (col(i) < N - 1) js.push(i + 1);
        if (fila(i) < N - 1) js.push(i + N);
        for (const j of js) {
          if (!this.movible(i) || !this.movible(j) || this.celdas[i].esp || this.celdas[j].esp) continue;
          this.cambiar(i, j);
          const gs = this.grupos([i, j]);
          this.cambiar(i, j);
          if (!gs.length) continue;
          const valor = gs.reduce((s, g) => s + g.celdas.length + (g.esp ? 5 : 0), 0);
          if (!mejor || valor > mejor.valor) {
            const propias = gs.flatMap((g) => g.celdas).map((c) => (c === i ? j : c === j ? i : c));
            mejor = { a: i, b: j, valor, celdas: [...new Set(propias)] };
          }
        }
      }
      return mejor;
    }

    hayMovimientos() {
      return this.celdas.some((p) => p && p.esp) || !!this.buscarMovimiento();
    }

    /* ---------- explosiones ---------- */

    alcance(i, esp, objetivo) {
      const f = fila(i), c = col(i), r = [];
      const cuadro = (n) => {
        for (let a = -n; a <= n; a++)
          for (let b = -n; b <= n; b++) if (dentro(f + a, c + b)) r.push(idx(f + a, c + b));
      };
      const bandas = (n) => {
        for (let d = -n; d <= n; d++)
          for (let k = 0; k < N; k++) {
            if (dentro(f + d, k)) r.push(idx(f + d, k));
            if (dentro(k, c + d)) r.push(idx(k, c + d));
          }
      };
      if (esp === 'bomba') cuadro(1);
      else if (esp === 'superbomba') cuadro(2);
      else if (esp === 'regadera') bandas(0);
      else if (esp === 'tormenta') bandas(1);
      else if (esp === 'todo') for (let k = 0; k < N * N; k++) r.push(k);
      else if (esp === 'arcoiris') {
        r.push(i);
        for (let k = 0; k < N * N; k++)
          if (this.celdas[k] && this.celdas[k].tipo === objetivo) r.push(k);
      }
      return [...new Set(r)];
    }

    masFrecuente() {
      const n = new Array(TIPOS.length).fill(0);
      this.celdas.forEach((p) => p && p.tipo >= 0 && n[p.tipo]++);
      return n.indexOf(Math.max(...n));
    }

    /* Detona una lista inicial y encadena los potenciadores alcanzados. */
    detonar(inicial) {
      const cola = inicial.map((x) => Object.assign({ onda: 0 }, x));
      const hechos = new Set(cola.map((x) => x.i));
      const quitar = new Set();
      const efectos = [];
      while (cola.length) {
        const e = cola.shift();
        const objetivo =
          e.esp === 'arcoiris' ? (e.objetivo === undefined ? this.masFrecuente() : e.objetivo) : null;
        const celdas = this.alcance(e.i, e.esp, objetivo);
        efectos.push({ esp: e.esp, i: e.i, celdas, objetivo, onda: e.onda });
        for (const c of celdas) {
          quitar.add(c);
          const p = this.celdas[c];
          if (p && p.esp && !hechos.has(c)) {
            hechos.add(c);
            cola.push({ i: c, esp: p.esp, onda: e.onda + 1 });
          }
        }
      }
      return { quitar: [...quitar], efectos };
    }

    /* ---------- resolución ---------- */

    aplicar(quitar, nacen, efectos, cascada) {
      const paso = {
        tipo: 'eliminar', cascada, efectos: efectos || [],
        quitar: [], nacen: [], caen: [], nuevas: [], riega: [], puntos: 0,
        suelta: [], golpes: [], luz: []
      };
      const heladas = new Set(), nacenEn = new Set(nacen.map((n) => n.i));
      const alLado = (i) => [i - N, i + N, col(i) ? i - 1 : -1, col(i) < N - 1 ? i + 1 : -1].filter((k) => k >= 0 && k < N * N);
      const alumbrar = (i) => { if (this.sombra[i]) { this.sombra[i] = false; this.huboLuz = true; paso.luz.push(i); } };
      for (const i of new Set(quitar)) {
        const p = this.celdas[i];
        if (!p) continue;
        if (p.hielo) { heladas.add(i); continue; }
        if (p.liana) {
          p.liana = false;
          paso.suelta.push({ i, id: p.id });
          paso.puntos += PUNTOS_PIEZA;
          if (!nacenEn.has(i)) continue; // la pieza se queda, ya libre
        }
        alLado(i).forEach((k) => { if (this.celdas[k] && this.celdas[k].hielo) heladas.add(k); alumbrar(k); });
        alumbrar(i);
        paso.quitar.push({ i, id: p.id, tipo: p.tipo, esp: p.esp });
        paso.puntos += PUNTOS_PIEZA;
        this.celdas[i] = null;
        if (this.tierra[i] > 0) {
          this.tierra[i]--;
          paso.riega.push(i);
        }
      }
      for (const i of heladas) {
        const p = this.celdas[i];
        paso.puntos += PUNTOS_PIEZA;
        if (--p.hielo > 0) { paso.golpes.push({ i, id: p.id, hielo: p.hielo }); continue; }
        paso.quitar.push({ i, id: p.id, tipo: -1, esp: null, semilla: true });
        this.celdas[i] = null;
        alumbrar(i);
        if (this.tierra[i] > 0) { this.tierra[i]--; paso.riega.push(i); }
      }
      for (const e of paso.efectos) paso.puntos += PUNTOS_ESPECIAL[e.esp] || 200;
      for (const n of nacen) {
        const p = this.pieza(-1, n.esp);
        this.celdas[n.i] = p;
        paso.nacen.push({ i: n.i, id: p.id, esp: n.esp });
        paso.puntos += PUNTOS_ESPECIAL[n.esp];
      }
      paso.puntos *= cascada;
      const abajo = this.gravedad > 0;
      for (let c = 0; c < N; c++) {
        // Casillas de la columna, empezando por el lado hacia el que se cae.
        const sitio = [];
        for (let f = 0; f < N; f++) if (!this.hueco[idx(f, c)]) sitio.push(idx(f, c));
        if (abajo) sitio.reverse();
        let destino = 0;
        for (const de of sitio) {
          const p = this.celdas[de];
          if (!p) continue;
          const a = sitio[destino++];
          if (a === de) continue;
          this.celdas[a] = p;
          this.celdas[de] = null;
          paso.caen.push({ id: p.id, de, a });
        }
        sitio.slice(destino).forEach((a, j) => {
          const p = this.pieza(Math.floor(this.rnd() * TIPOS.length));
          this.celdas[a] = p;
          paso.nuevas.push({ id: p.id, tipo: p.tipo, a, desdeFila: abajo ? -1 - j : N + j });
        });
      }
      return paso;
    }

    cascadas(pasos, preferidas) {
      let n = pasos.filter((p) => p.tipo === 'eliminar').length;
      for (;;) {
        const gs = this.grupos(n === 0 ? preferidas : []);
        if (!gs.length) break;
        n++;
        const nacen = gs.filter((g) => g.esp).map((g) => ({ i: g.nace, esp: g.esp }));
        pasos.push(this.aplicar(gs.flatMap((g) => g.celdas), nacen, [], n));
      }
      if (!this.hayMovimientos()) pasos.push(this.reorganizar());
      return pasos;
    }

    /* Intercambio del jugador. Devuelve { valido, pasos }. */
    mover(a, b) {
      if (!vecinas(a, b) || !this.movible(a) || !this.movible(b)) return { valido: false, pasos: [] };
      const pa = this.celdas[a], pb = this.celdas[b];
      this.cambiar(a, b);
      const pasos = [];
      if (pa.esp || pb.esp) {
        const inicial = [];
        if (pa.esp && pb.esp) {
          const par = [pa.esp, pb.esp].sort().join('+');
          if (par === 'arcoiris+arcoiris') inicial.push({ i: b, esp: 'todo' });
          else if (par.startsWith('arcoiris') || par === 'arcoiris+bomba') {
            // El arcoíris convierte un tipo entero en el otro potenciador.
            const otro = pa.esp === 'arcoiris' ? pb.esp : pa.esp;
            const t = this.masFrecuente();
            const conv = [];
            this.celdas.forEach((p, i) => {
              if (p && p.tipo === t && !p.liana) {
                p.antes = p.tipo;
                p.tipo = -1;
                p.esp = otro;
                conv.push({ i, id: p.id, esp: otro, antes: t });
              }
            });
            pasos.push({ tipo: 'convertir', celdas: conv, desde: b });
            this.celdas[b].esp = null; this.celdas[a].esp = null;
            inicial.push({ i: b, esp: otro }, ...conv.map((x) => ({ i: x.i, esp: otro })));
          } else if (par === 'bomba+bomba') inicial.push({ i: b, esp: 'superbomba' });
          else inicial.push({ i: b, esp: 'tormenta' });
          // Los dos originales ya se han gastado en la combinación.
          this.celdas[a].esp = null; this.celdas[b].esp = null;
        } else {
          const donde = pa.esp ? b : a;
          const esp = pa.esp || pb.esp;
          const otro = pa.esp ? pb : pa;
          inicial.push({ i: donde, esp, objetivo: esp === 'arcoiris' ? otro.tipo : undefined });
        }
        const d = this.detonar(inicial);
        const quitar = new Set(d.quitar);
        if (pa.esp !== undefined && pa.tipo === -1) quitar.add(b);
        if (pb.tipo === -1) quitar.add(a);
        pasos.push(this.aplicar([...quitar], [], d.efectos, 1));
      } else if (!this.grupos([b, a]).length) {
        this.cambiar(a, b);
        return { valido: false, pasos: [] };
      }
      return { valido: true, pasos: this.cascadas(pasos, [b, a]) };
    }

    /* Toque sobre un potenciador que ya está en el tablero. */
    activar(i) {
      const p = this.celdas[i];
      if (!p || !p.esp) return { valido: false, pasos: [] };
      const d = this.detonar([{ i, esp: p.esp }]);
      return { valido: true, pasos: this.cascadas([this.aplicar(d.quitar, [], d.efectos, 1)]) };
    }

    /* Potenciador del inventario usado sobre una casilla. No gasta movimiento. */
    usar(cual, i) {
      const p = this.celdas[i];
      if (!p) return { valido: false, pasos: [] };
      let d;
      if (cual === 'martillo') {
        d = p.esp ? this.detonar([{ i, esp: p.esp }]) : { quitar: [i], efectos: [] };
        d.efectos = [{ esp: 'martillo', i, celdas: [i], onda: 0 }, ...d.efectos];
      } else {
        const ini = [{ i, esp: cual, objetivo: p.tipo >= 0 ? p.tipo : undefined }];
        d = this.detonar(ini);
      }
      return { valido: true, pasos: this.cascadas([this.aplicar(d.quitar, [], d.efectos, 1)]) };
    }

    /* Fin de nivel: los movimientos sobrantes brotan como potenciadores y estallan. */
    lluviaFinal(cuantos) {
      const libres = this.celdas.map((p, i) => (this.movible(i) && !p.esp ? i : -1)).filter((i) => i >= 0);
      const conv = [];
      for (let k = 0; k < cuantos && libres.length; k++) {
        const i = libres.splice(Math.floor(this.rnd() * libres.length), 1)[0];
        const p = this.celdas[i];
        const esp = this.rnd() < 0.6 ? 'regadera' : 'bomba';
        conv.push({ i, id: p.id, esp, antes: p.tipo });
        p.tipo = -1;
        p.esp = esp;
      }
      const todos = this.celdas.map((p, i) => (p && p.esp ? { i, esp: p.esp } : null)).filter(Boolean);
      if (!todos.length) return [];
      const d = this.detonar(todos);
      const pasos = conv.length ? [{ tipo: 'convertir', celdas: conv, desde: -1 }] : [];
      pasos.push(this.aplicar(d.quitar, [], d.efectos, 1));
      return this.cascadas(pasos);
    }

    /* Lo que hace el mundo después de cada movimiento gastado. */
    finTurno() {
      const pasos = [];
      this.turno++;
      const oscuras = this.sombra.map((x, i) => (x ? i : -1)).filter((i) => i >= 0);
      if (oscuras.length && !this.huboLuz) {
        const cabe = [];
        for (const i of oscuras)
          for (const k of [i - N, i + N, i - 1, i + 1])
            if (k >= 0 && k < N * N && vecinas(i, k) && !this.sombra[k] && !this.hueco[k]) cabe.push(k);
        if (cabe.length) {
          const i = cabe[Math.floor(this.rnd() * cabe.length)];
          this.sombra[i] = true;
          pasos.push({ tipo: 'sombra', i });
        }
      }
      this.huboLuz = false;
      if (this.marea && this.turno % this.marea === 0) {
        this.gravedad *= -1;
        pasos.push({ tipo: 'marea', gravedad: this.gravedad });
      }
      if (this.viento && this.turno % this.viento === 0) {
        const cs = [];
        for (let c = 0; c < N; c++) if (!this.hueco[idx(this.vientoFila, c)]) cs.push(idx(this.vientoFila, c));
        const ps = cs.map((i) => this.celdas[i]), n = cs.length;
        const mueve = ps.map((p, k) => {
          const a = cs[(k + this.vientoDir + n) % n];
          this.celdas[a] = p;
          return { id: p.id, de: cs[k], a };
        });
        pasos.push({ tipo: 'viento', fila: this.vientoFila, dir: this.vientoDir, mueve });
        this.prepararViento();
        this.cascadas(pasos);
      }
      return pasos;
    }

    /* Mezcla las piezas hasta que no haya combinaciones hechas y sí jugadas. */
    reorganizar() {
      const antes = this.celdas.slice();
      const libres = antes.map((p, i) => i).filter((i) => this.movible(i));
      let intentos = 0;
      do {
        if (++intentos > 200) {
          // Reparto imposible de mezclar: se renuevan las piezas.
          this.llenarInicial();
          return {
            tipo: 'renovar',
            piezas: this.celdas.map((p, i) => p && { id: p.id, tipo: p.tipo, esp: p.esp, hielo: p.hielo, liana: p.liana, a: i }).filter(Boolean)
          };
        }
        for (let k = libres.length - 1; k > 0; k--) this.cambiar(libres[k], libres[Math.floor(this.rnd() * (k + 1))]);
      } while (this.lineas().length || !this.hayMovimientos());
      return {
        tipo: 'reorganizar',
        mueve: this.celdas.map((p, i) => p && { id: p.id, de: antes.indexOf(p), a: i }).filter(Boolean)
      };
    }
  }

  const api = { N, TIPOS, Tablero, azar, fila, col, idx, vecinas };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else (raiz.BROTES = raiz.BROTES || {}).motor = api;
})(typeof window !== 'undefined' ? window : globalThis);
