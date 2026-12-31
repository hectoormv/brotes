/* BROTES · sonido sintetizado con WebAudio: no necesita archivos de audio. */
(function () {
  'use strict';
  const B = window.BROTES;
  let ac = null, maestro, musica, reloj = null, paso = 0, siguiente = 0;
  const aj = () => B.guardado.estado.ajustes;
  const ESCALA = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];

  function iniciar() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    maestro = ac.createGain(); maestro.gain.value = 0.5; maestro.connect(ac.destination);
    musica = ac.createGain(); musica.gain.value = 0.16; musica.connect(maestro);
    ponerMusica();
  }
  function nota(f, t, d, vol, tipo, destino) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = tipo || 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    o.connect(g); g.connect(destino || maestro); o.start(t); o.stop(t + d + 0.03);
    return o;
  }
  function ruido(t, d, vol, f, q) {
    const n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), c = b.getChannelData(0);
    for (let i = 0; i < n; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = b; fl.type = 'bandpass'; fl.frequency.value = f; fl.Q.value = q || 0.8; g.gain.value = vol;
    s.connect(fl); fl.connect(g); g.connect(maestro); s.start(t);
  }
  // Kalimba: fundamental y un armónico corto.
  const kalimba = (f, t, vol, dest) => { nota(f, t, 0.9, vol, 'sine', dest); nota(f * 3, t, 0.16, vol * 0.22, 'sine', dest); };

  const EFECTOS = {
    toque: (t) => nota(620, t, 0.07, 0.14, 'triangle'),
    mover: (t) => { nota(420, t, 0.08, 0.13, 'triangle'); nota(560, t + 0.05, 0.08, 0.1, 'triangle'); },
    malo: (t) => { nota(230, t, 0.12, 0.16, 'triangle'); nota(190, t + 0.09, 0.16, 0.16, 'triangle'); },
    brote: (t, n) => { const i = Math.min(ESCALA.length - 3, (n || 1) - 1); kalimba(ESCALA[i], t, 0.26); kalimba(ESCALA[i + 2], t + 0.06, 0.2); ruido(t, 0.09, 0.12, 2400); },
    nace: (t) => [0, 2, 4, 7].forEach((i, k) => kalimba(ESCALA[i], t + k * 0.05, 0.2)),
    bomba: (t) => { ruido(t, 0.38, 0.8, 260, 0.5); nota(120, t, 0.32, 0.4).frequency.exponentialRampToValueAtTime(48, t + 0.3); },
    regadera: (t) => { ruido(t, 0.42, 0.34, 1700, 0.7); ruido(t + 0.08, 0.36, 0.24, 3200, 0.9); },
    arcoiris: (t) => ESCALA.slice(0, 9).forEach((f, k) => kalimba(f, t + k * 0.045, 0.17)),
    martillo: (t) => { ruido(t, 0.07, 0.7, 900, 1.4); nota(180, t, 0.12, 0.34, 'triangle'); },
    objetivo: (t) => kalimba(ESCALA[7], t, 0.12),
    moneda: (t) => { nota(988, t, 0.09, 0.12, 'square'); nota(1319, t + 0.07, 0.2, 0.1, 'square'); },
    estrella: (t, n) => { kalimba(ESCALA[4 + (n || 0) * 2], t, 0.32); kalimba(ESCALA[2 + (n || 0) * 2], t, 0.2); },
    victoria: (t) => [0, 2, 4, 5, 7, 9].forEach((i, k) => { kalimba(ESCALA[i], t + k * 0.11, 0.28); kalimba(ESCALA[i] / 2, t + k * 0.11, 0.14); }),
    derrota: (t) => [4, 3, 1, 0].forEach((i, k) => kalimba(ESCALA[i] / 2, t + k * 0.18, 0.28)),
    hielo: (t) => { ruido(t, 0.12, 0.3, 4200, 2); kalimba(1568, t, 0.12); kalimba(2093, t + 0.05, 0.08); },
    viento: (t) => { ruido(t, 0.7, 0.4, 700, 0.6); ruido(t + 0.15, 0.6, 0.25, 1300, 0.8); },
    sombra: (t) => { nota(196, t, 0.35, 0.14); nota(185, t + 0.12, 0.4, 0.12); },
    restaurar: (t) => { ruido(t, 0.1, 0.4, 1000); ruido(t + 0.16, 0.1, 0.4, 1200); [0, 2, 4, 7, 9].forEach((i, k) => kalimba(ESCALA[i], t + 0.32 + k * 0.08, 0.24)); }
  };
  function tocar(n, x) {
    if (!ac || !aj().sonido || ac.state !== 'running') return;
    EFECTOS[n](ac.currentTime + 0.001, x);
  }

  // Música: arpegio tranquilo sobre cuatro acordes, con silencios.
  const ACORDES = [[0, 2, 4, 5], [1, 3, 4, 6], [0, 3, 5, 7], [2, 4, 6, 8]];
  function secuencia() {
    while (siguiente < ac.currentTime + 0.3) {
      const a = ACORDES[Math.floor(paso / 16) % 4], p = paso % 8;
      if (p === 0) nota(ESCALA[a[0]] / 4, siguiente, 1.9, 0.5, 'sine', musica);
      if ([0, 2, 3, 5, 6].includes(p) && Math.random() < 0.8) kalimba(ESCALA[a[(p + (paso >> 3)) % 4]], siguiente, 0.42, musica);
      if (p === 4 && Math.random() < 0.5) kalimba(ESCALA[a[3]] * 2, siguiente, 0.16, musica);
      siguiente += 0.29; paso++;
    }
  }
  function ponerMusica() {
    if (!ac) return;
    clearInterval(reloj); reloj = null;
    if (aj().musica && !document.hidden) { siguiente = ac.currentTime + 0.1; reloj = setInterval(secuencia, 90); }
  }
  document.addEventListener('visibilitychange', () => { if (ac) { if (document.hidden) ac.suspend(); else ac.resume(); ponerMusica(); } });
  const vibrar = (p) => { if (aj().vibracion && navigator.vibrate) try { navigator.vibrate(p); } catch (e) { /* sin vibración */ } };

  B.sonido = { iniciar, tocar, ponerMusica, vibrar };
})();
