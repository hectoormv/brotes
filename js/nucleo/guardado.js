/* BROTES · guardado automático en localStorage. Cada cambio se escribe al momento. */
(function () {
  'use strict';
  const B = window.BROTES;
  const CLAVE = 'brotes.partida.v1';

  const nuevo = () => ({
    version: 1,
    monedas: 60, semillas: 2, materiales: 1,
    estrellas: {},      // { nivel: 1..3 }
    records: {},        // { nivel: puntos }
    mejoras: [],        // ids restaurados
    decos: {},          // { id: { puesta: true } }
    potenciadores: { martillo: 2, bomba: 1, regadera: 1, arcoiris: 1 },
    vistos: {},         // historia y consejos ya mostrados
    ajustes: { musica: true, sonido: true, vibracion: true },
    total: { piezas: 0, partidas: 0 }
  });

  let disponible = true;
  function leer() {
    const base = nuevo();
    try {
      const t = localStorage.getItem(CLAVE);
      if (!t) return base;
      const d = JSON.parse(t);
      for (const k of Object.keys(base)) {
        if (d[k] === undefined || d[k] === null || typeof d[k] !== typeof base[k]) continue;
        base[k] = Array.isArray(base[k]) || typeof base[k] !== 'object' ? d[k] : Object.assign(base[k], d[k]);
      }
    } catch (e) {
      disponible = false;
    }
    return base;
  }

  const api = {
    estado: leer(),
    guardar() {
      try {
        localStorage.setItem(CLAVE, JSON.stringify(api.estado));
        disponible = true;
      } catch (e) {
        disponible = false;
      }
      return disponible;
    },
    borrar() {
      api.estado = nuevo();
      api.guardar();
    },
    get disponible() { return disponible; },
    nivelActual() {
      const n = B.datos.NIVELES.find((x) => !api.estado.estrellas[x.n]);
      return n ? n.n : B.datos.NIVELES.length;
    },
    puedePagar(p) {
      return Object.keys(p).every((k) => api.estado[k] >= p[k]);
    },
    pagar(p) {
      if (!api.puedePagar(p)) return false;
      Object.keys(p).forEach((k) => (api.estado[k] -= p[k]));
      api.guardar();
      return true;
    },
    /* Premio de un nivel. Repetirlo da menos, pero siempre da algo. */
    premiar(n, estrellas, puntos, sobran) {
      const e = api.estado, antes = e.estrellas[n] || 0, primera = !antes;
      const extra = Math.max(0, estrellas - antes);
      const premio = primera
        ? { monedas: 100 + sobran * 10 + estrellas * 25, semillas: 3 + estrellas, materiales: 2 + estrellas }
        : { monedas: 40 + sobran * 3 + extra * 25, semillas: 1 + extra, materiales: 1 + extra };
      Object.keys(premio).forEach((k) => (e[k] += premio[k]));
      // Terminar un mundo regala un potenciador de cada.
      const mundo = primera && n % 10 === 0;
      if (mundo) Object.keys(e.potenciadores).forEach((k) => e.potenciadores[k]++);
      e.estrellas[n] = Math.max(antes, estrellas);
      const record = puntos > (e.records[n] || 0);
      if (record) e.records[n] = puntos;
      e.total.partidas++;
      api.guardar();
      return { premio, primera, record, mundo };
    }
  };
  B.guardado = api;
})();
