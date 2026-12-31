/* Prueba el APK en un Android conectado por adb (emulador o móvil con depuración USB).
   node pruebas/android.js ruta/al.apk      (Node 22 o posterior)
   OJO: desinstala antes la versión de prueba que haya, con su partida. */
const { execFileSync, execSync } = require('child_process');
const APK = process.argv[2], ID = 'com.hvalles.brotes';
const adb = (...a) => execFileSync('adb', a, { encoding: 'utf8', timeout: 120000 }).trim();
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
let mal = 0;
const ok = (c, t) => { console.log((c ? '  ok   ' : '  MAL  ') + t); if (!c) mal++; };

async function hasta(f, ms, que) {
  const fin = Date.now() + ms;
  let ultimo;
  while (Date.now() < fin) { try { const r = await f(); if (r) return r; } catch (e) { ultimo = e; } await dormir(500); }
  throw new Error('Se agotó el tiempo: ' + que + (ultimo ? ' (' + ultimo.message + ')' : ''));
}
// Se conecta al WebView del juego para leer su estado; los toques van por adb, como un dedo.
async function conectar() {
  const pid = await hasta(() => { try { return adb('shell', 'pidof', ID); } catch (e) { return ''; } }, 30000, 'proceso');
  adb('forward', 'tcp:9222', 'localabstract:webview_devtools_remote_' + pid.split(' ')[0]);
  const pag = await hasta(async () => (await (await fetch('http://127.0.0.1:9222/json')).json()).find((p) => p.type === 'page'), 60000, 'WebView');
  const ws = new WebSocket(pag.webSocketDebuggerUrl);
  await new Promise((r, m) => { ws.onopen = r; ws.onerror = m; });
  let n = 0; const esperan = {}, errores = [];
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id) esperan[d.id](d);
    if (d.method === 'Runtime.exceptionThrown') errores.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errores.push(d.params.args.map((a) => a.value || a.description).join(' '));
  };
  const cdp = (method, params) => new Promise((r) => { esperan[++n] = r; ws.send(JSON.stringify({ id: n, method, params })); });
  await cdp('Runtime.enable');
  const js = async (e) => { const r = await cdp('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description); return r.result.result.value; };
  return { js, cdp, errores, cerrar: () => ws.close() };
}
const FOTOS = process.env.FOTOS_EN_REGISTRO;
// Foto de la pantalla real del móvil, reducida, dentro del registro.
async function foto(w, nombre) {
  if (!FOTOS) return;
  try {
    execSync('adb exec-out screencap -p > pantalla.png');
    execSync('python3 -c "from PIL import Image;i=Image.open(\'pantalla.png\').convert(\'RGB\');i.resize((360,360*i.height//i.width)).save(\'pantalla.jpg\',quality=60)"');
    console.log(`FOTO ${nombre} ` + require('fs').readFileSync('pantalla.jpg').toString('base64'));
  } catch (e) { console.log('       sin foto: ' + e.message.slice(0, 200)); }
}
// En algunos Android la barra de estado empuja el juego hacia abajo: se mide con un toque.
let despl = [0, 0];
async function calibrar(w) {
  await w.js("window.__p=null;addEventListener('pointerdown',e=>{window.__p=[e.clientX*devicePixelRatio,e.clientY*devicePixelRatio]},{capture:true,once:true});1");
  const [an, al] = adb('shell', 'wm', 'size').match(/(\d+)x(\d+)\s*$/).slice(1).map(Number), x = Math.round(an / 2), y = Math.round(al / 2);
  adb('shell', 'input', 'tap', String(x), String(y));
  const p = await hasta(() => w.js('window.__p'), 30000, 'toque de medida');
  despl = [Math.round(x - p[0]), Math.round(y - p[1])];
  console.log('       desplazamiento del juego en pantalla: ' + despl);
}
const abrir = () => adb('shell', 'am', 'start', '-W', '-n', ID + '/.MainActivity');
const listo = (w) => hasta(() => w.js("document.body.dataset.listo==='1'"), 120000, 'carga del juego');
const centro = (w, sel) => w.js(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e||!e.offsetWidth)return null;const r=e.getBoundingClientRect(),d=devicePixelRatio;return [Math.round((r.left+r.width/2)*d),Math.round((r.top+r.height/2)*d)]})()`);
async function tocar(w, sel) { const p = await hasta(() => centro(w, sel), 15000, sel); await dormir(400); adb('shell', 'input', 'tap', ...(await centro(w, sel) || p).map((v, i) => String(v + despl[i]))); await dormir(700); }

(async () => {
  try { adb('uninstall', ID); } catch (e) { /* no estaba */ }
  console.log(adb('install', APK));
  adb('logcat', '-c');
  abrir();
  let w = await conectar();
  const t0 = Date.now();
  await listo(w);
  ok(true, `carga completa en ${((Date.now() - t0) / 1000).toFixed(1)} s desde la conexión`);
  console.log('       ' + (await w.js("navigator.userAgent.match(/Chrome\\S+/)[0]+' · '+innerWidth+'x'+innerHeight+' · dpr '+devicePixelRatio+' · márgenes '+['top','bottom'].map(k=>getComputedStyle(document.documentElement).getPropertyValue('--safe-area-inset-'+k)).join(' / ')")));
  await dormir(3000); await foto(w, 'historia');
  const pintado = "(()=>{const P=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,s=new Set();let a=0;for(let i=0;i<d.length;i+=4*97){if(d[i+3]>20)a++;s.add(d[i]>>4<<8|d[i+1]>>4<<4|d[i+2]>>4)}return [a/(d.length/388),s.size]};const E=BROTES.escena.img;const v=Object.keys(E).filter(k=>P(E[k])[0]<.02);return {escena:P(document.querySelector('#lienzo')),dibujos:Object.keys(E).length,vacios:v.slice(0,8)}})()";
  const pix = await w.js(pintado);
  ok(!pix.vacios.length && pix.escena[1] > 30, 'los dibujos se pintan: ' + JSON.stringify(pix));
  await calibrar(w);
  for (let i = 0; i < 3; i++) await tocar(w, '#seguir');
  ok(await w.js("document.querySelector('#velo').hidden && !!BROTES.guardado.estado.vistos.historia"), 'la historia se pasa tocando');
  await dormir(1500); await foto(w, 'invernadero');
  await tocar(w, '#c-jugar'); await tocar(w, '#jugar');
  await hasta(() => w.js("BROTES.app.pantalla==='partida' && !BROTES.partida._ver().ocupado"), 120000, 'empezar el nivel 1');
  await dormir(500); await foto(w, 'nivel1');

  const medirFps = () => w.js("new Promise(r=>{let n=0;const t=performance.now(),f=()=>{n++;performance.now()-t>4000?r(Math.round(n/.4)/10):requestAnimationFrame(f)};f()})");
  console.log('       ' + (await medirFps()) + ' fps (emulador sin tarjeta gráfica: solo orientativo)');
  const estado = () => w.js("(()=>{const v=BROTES.partida._ver();return JSON.stringify({movs:v.movs,puntos:v.puntos,ocupado:v.ocupado,fin:v.fin,p:BROTES.app.pantalla,velo:document.querySelector('#velo').hidden,t:window.__toques})})()");
  await w.js("window.__toques=[];for(const k of ['pointerdown','pointerup','pointercancel'])addEventListener(k,e=>__toques.push(k.slice(7)+Math.round(e.clientX)+','+Math.round(e.clientY)),true);1");
  for (let i = 0; i < 3; i++) {
    const m = await w.js("(()=>{const {tab,L,movs}=BROTES.partida._ver(),d=devicePixelRatio,c=k=>[(L.x+(k%8+.5)*L.c)*d,(L.y+((k>>3)+.5)*L.c)*d].map(Math.round);const m=tab.buscarMovimiento();return m&&{a:c(m.a),b:c(m.b),movs}})()");
    if (!m) break;
    adb('shell', 'input', 'swipe', ...[...m.a, ...m.b].map((v, i) => String(v + despl[i % 2])), '500');
    await hasta(() => w.js(`BROTES.partida._ver().movs===${m.movs - 1} && !BROTES.partida._ver().ocupado`), 150000, 'jugada ' + (i + 1)).catch(async (e) => { await foto(w, 'fallo'); throw new Error(e.message + ' ' + (await estado()) + ' esperado ' + JSON.stringify(m)); });
  }
  ok(await w.js('BROTES.partida._ver().puntos>0 && BROTES.partida._ver().movs===22'), 'tres jugadas arrastrando: ' + (await w.js('BROTES.partida._ver().puntos')) + ' puntos');
  adb('shell', 'input', 'keyevent', 'BACK'); await dormir(4000);
  ok(await w.js("!document.querySelector('#velo').hidden && document.querySelector('#panel').classList.contains('pausa')"), 'Atrás durante la partida abre la pausa');
  await foto(w, 'pausa');
  adb('shell', 'input', 'keyevent', 'BACK'); await dormir(4000);
  ok(await w.js("document.querySelector('#velo').hidden && BROTES.app.pantalla==='partida'"), 'Atrás otra vez vuelve a la partida');
  await tocar(w, '#p-pausa'); await tocar(w, '#a-casa');
  await hasta(() => w.js("BROTES.app.pantalla==='casa' && document.querySelector('#corte').className===''"), 60000, 'volver al invernadero');
  ok(await w.js("BROTES.app.pantalla==='casa'"), 'se sale al invernadero');

  // Progreso y persistencia
  await w.js("BROTES.guardado.premiar(1,2,5000,3);BROTES.app.refrescar();1");
  const antes = await w.js('JSON.stringify(BROTES.guardado.estado)');
  await dormir(2500);
  adb('shell', 'input', 'keyevent', 'BACK'); await dormir(2000);
  const foco = adb('shell', 'dumpsys', 'activity', 'activities').split('\n').find((l) => /ResumedActivity/.test(l)) || '';
  ok(!foco.includes(ID) && !!adb('shell', 'pidof', ID), 'Atrás en el invernadero minimiza el juego sin cerrarlo');
  w.cerrar();
  await dormir(6000);
  adb('shell', 'am', 'force-stop', ID); abrir(); w = await conectar(); await listo(w);
  ok((await w.js('JSON.stringify(BROTES.guardado.estado)')) === antes, 'cerrar la app a la fuerza conserva la partida');
  w.cerrar();
  console.log(adb('install', '-r', APK)); abrir(); w = await conectar(); await listo(w);
  ok((await w.js('JSON.stringify(BROTES.guardado.estado)')) === antes, 'instalar encima conserva la partida');
  // Actualizar: con una versión nueva simulada, el botón sale del juego hacia el navegador.
  await w.js("BROTES.version.ultima={estado:'nueva',version:'9.9.9',enlace:'https://github.com/hectoormv/brotes/releases/download/v9.9.9/BROTES.apk'};BROTES.app.refrescar();1");
  await tocar(w, '#c-nueva'); await dormir(1500); await foto(w, 'actualizar');
  adb('logcat', '-c');
  await tocar(w, '#bajar'); await dormir(5000);
  const sale = execSync('adb logcat -d | grep -E "START u0.*VIEW.*github.com" || true', { encoding: 'utf8' });
  ok(/BROTES\.apk|github\.com/.test(sale), 'el botón Actualizar abre la descarga en el navegador');
  ok(await w.js("location.host==='localhost' && BROTES.app.pantalla==='casa'"), 'el juego sigue abierto detrás');
  abrir(); await dormir(3000); await w.js("BROTES.paneles.cerrar();1");
  // Un nivel de cada mundo en el WebView de Android
  await w.js("(()=>{const e=BROTES.guardado.estado;for(let i=1;i<=80;i++)e.estrellas[i]=1})()");
  for (const n of [20, 26, 38, 50, 55, 65, 80]) {
    await w.js(`BROTES.app.jugar(${n})`); await dormir(500);
    await hasta(() => w.js('!BROTES.partida._ver().ocupado'), 120000, 'nivel ' + n);
    if (n === 80 || n === 50) await foto(w, 'nivel' + n);
  }
  ok(true, 'se abre un nivel de cada mundo');
  ok(!w.errores.length, 'sin errores de JavaScript' + (w.errores.length ? ': ' + w.errores.slice(0, 3).join(' | ') : ''));
  const caidas = execSync(`adb logcat -d | grep -E "FATAL EXCEPTION|ANR in ${ID}" || true`, { encoding: 'utf8', maxBuffer: 1 << 26 }).trim();
  ok(!caidas.includes(ID) && !caidas.includes('FATAL'), 'la app no se cierra sola' + (caidas ? ': ' + caidas.slice(0, 300) : ''));
  w.cerrar();
  console.log(mal ? mal + ' comprobaciones fallan' : 'El APK funciona en Android');
  process.exit(mal ? 1 : 0);
})().catch((e) => {
  console.log('  MAL  ' + e.message);
  try { console.log(execSync('adb logcat -d | grep -iE "AndroidRuntime|chromium|Capacitor" | tail -40', { encoding: 'utf8', maxBuffer: 1 << 26 })); } catch (x) { /* sin registro */ }
  process.exit(1);
});
