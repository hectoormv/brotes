/* BROTES · versión del juego y aviso de actualizaciones.
   Pregunta a GitHub cuál es la última versión publicada; no envía ningún dato de la partida.
   Al publicar una versión hay que subir el número aquí y en package.json (las pruebas lo comprueban). */
(function (raiz) {
  'use strict';
  const VERSION = '0.5.0';
  const REPO = 'hectoormv/brotes';
  const PAGINA = `https://github.com/${REPO}/releases/latest`;

  // ¿Es a más nueva que b? Compara número a número: 0.10.0 > 0.9.0
  function masNueva(a, b) {
    const n = (v) => String(v).replace(/^v/, '').split('.').map((x) => parseInt(x, 10) || 0);
    const x = n(a), y = n(b);
    for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
    return false;
  }
  const enAndroid = () => !!(raiz.Capacitor && raiz.Capacitor.isNativePlatform && raiz.Capacitor.isNativePlatform());

  /* Devuelve { estado: 'nueva' | 'al-dia' | 'sin-datos', version, enlace } */
  async function comprobar() {
    const corte = new AbortController(), reloj = setTimeout(() => corte.abort(), 10000);
    try {
      const r = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { signal: corte.signal, cache: 'no-store' });
      if (!r.ok) return { estado: 'sin-datos' };
      const d = await r.json(), version = String(d.tag_name || '').replace(/^v/, '');
      if (!/^\d+(\.\d+){1,2}$/.test(version)) return { estado: 'sin-datos' };
      if (!masNueva(version, VERSION)) return { estado: 'al-dia', version };
      const archivo = enAndroid() ? 'BROTES.apk' : 'BROTES.html';
      // Si el archivo aún se está subiendo, se avisa la próxima vez.
      if (!(d.assets || []).some((a) => a.name === archivo)) return { estado: 'al-dia', version };
      return { estado: 'nueva', version, enlace: `https://github.com/${REPO}/releases/download/v${version}/${archivo}` };
    } catch (e) {
      return { estado: 'sin-datos' };
    } finally {
      clearTimeout(reloj);
    }
  }
  // En Android, Capacitor abre los enlaces de fuera en el navegador del móvil.
  const abrir = (url) => { if (enAndroid()) location.href = url; else raiz.open(url, '_blank', 'noopener'); };

  const api = { VERSION, PAGINA, masNueva, enAndroid, comprobar, abrir, ultima: null };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else (raiz.BROTES = raiz.BROTES || {}).version = api;
})(typeof window !== 'undefined' ? window : globalThis);
