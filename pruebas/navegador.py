"""Juega de verdad en Chrome con ratón/dedo y guarda capturas.
   python3 pruebas/navegador.py [carpeta_de_capturas]"""
import sys, os, time
from playwright.sync_api import sync_playwright
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SAL = sys.argv[1] if len(sys.argv) > 1 else '/tmp/cap/j'
os.makedirs(SAL, exist_ok=True)
errores = []
def ok(c, t): print(('  ok   ' if c else '  MAL  ') + t); (None if c else errores.append(t))
VER = "()=>{const v=BROTES.partida._ver();return {movs:v.movs,puntos:v.puntos,faltan:{...v.faltan},ocupado:v.ocupado,fin:v.fin,L:v.L}}"
# elige la jugada que más ayuda, como un jugador atento
MEJOR = """()=>{const {tab,faltan,L}=BROTES.partida._ver(),T=BROTES.motor.TIPOS;const e=tab.celdas.findIndex(p=>p&&p.esp&&p.esp!=='arcoiris');if(e>=0)return{toque:1,a:e};
let m=null;for(let i=0;i<64;i++)for(const j of [i+1,i+8]){if(j>63||(j===i+1&&j%8===0)||!tab.movible(i)||!tab.movible(j)||tab.celdas[i].esp||tab.celdas[j].esp)continue;tab.cambiar(i,j);const g=tab.grupos([i,j]);tab.cambiar(i,j);
const v=g.reduce((s,x)=>s+(faltan[T[x.tipo]]>0?x.celdas.length*2:1),0);if(g.length&&(!m||v>m.v))m={a:i,b:j,v}}return m}"""
def centro(L, i): return L['x'] + (i % 8 + .5) * L['c'], L['y'] + (i // 8 + .5) * L['c']
def libre(g):
    g.wait_for_function("document.querySelector('#corte').className===''", timeout=20000)
    g.wait_for_function("()=>{const v=BROTES.partida._ver();return !v.ocupado||!document.querySelector('#velo').hidden}", timeout=40000)
def arrastra(g, a, b):
    L = g.evaluate(VER)['L']; x, y = centro(L, a); u, v = centro(L, b)
    g.mouse.move(x, y); g.mouse.down(); g.mouse.move((x+u)/2, (y+v)/2, steps=3); g.mouse.move(u, v, steps=3); g.mouse.up()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=swiftshader'])
    c = b.new_context(viewport={'width': 412, 'height': 880}, device_scale_factor=2, has_touch=True, locale='es-ES')
    g = c.new_page()
    g.on('console', lambda m: errores.append('consola: ' + m.text) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
    g.on('pageerror', lambda e: errores.append('error: ' + str(e)))
    foto = lambda n: g.screenshot(path=f'{SAL}/{n}.png')
    g.goto('file://' + RAIZ + '/index.html'); g.wait_for_selector('body[data-listo]', timeout=60000); time.sleep(.8)
    foto('01-historia')
    for _ in range(3): g.click('#seguir'); time.sleep(.2)
    time.sleep(.6); foto('02-casa')
    g.click('#c-jugar'); time.sleep(.5); foto('03-nivel'); g.click('#jugar'); time.sleep(.6); libre(g); time.sleep(.4); foto('04-partida')
    # movimiento inválido
    inv = g.evaluate("()=>{const {tab}=BROTES.partida._ver();for(let i=0;i<63;i++){if(i%8===7)continue;tab.cambiar(i,i+1);const n=tab.grupos([]).length;tab.cambiar(i,i+1);if(!n)return i}}")
    arrastra(g, inv, inv+1); time.sleep(.6); ok(g.evaluate(VER)['movs'] == 25, 'el movimiento inválido no gasta jugada')
    n = 0
    while g.evaluate("document.querySelector('#velo').hidden") and n < 40:
        m = g.evaluate(MEJOR); v = g.evaluate(VER)
        if v['fin']: time.sleep(.5); continue
        if m.get('toque'): g.mouse.click(*centro(v['L'], m['a']))
        else: arrastra(g, m['a'], m['b'])
        n += 1
        if n == 2: time.sleep(.42); foto('06-cascada')
        g.wait_for_timeout(300); 
        try: libre(g)
        except Exception: break
    g.wait_for_selector('.panel.victoria', timeout=30000); time.sleep(3.5); foto('07-victoria')
    e = g.evaluate("BROTES.guardado.estado"); ok(e['estrellas'].get('1', 0) >= 1 and e['monedas'] > 60, f"victoria: {e['estrellas']} · {e['monedas']} monedas · {n} jugadas")
    ok(g.evaluate("BROTES.guardado.nivelActual()") == 2, 'se desbloquea el nivel 2')
    g.click('#a-casa'); time.sleep(2.2); g.evaluate('BROTES.paneles.quitarAviso()'); foto('08-vuelta')
    g.click('.marca-obra.puede'); time.sleep(.5); foto('09-mejora'); g.click('#hacer'); time.sleep(4.5); foto('10-restaurado')
    ok(g.evaluate("BROTES.guardado.estado.mejoras.length") == 1, 'la restauración se aplica')
    antes = g.evaluate("JSON.stringify(BROTES.guardado.estado)")
    g.close(); g = c.new_page(); g.on('pageerror', lambda e: errores.append('error: ' + str(e)))
    g.goto('file://' + RAIZ + '/index.html'); g.wait_for_selector('body[data-listo]', timeout=60000)
    ok(g.evaluate("JSON.stringify(BROTES.guardado.estado)") == antes, 'al cerrar y abrir se conserva todo el progreso')
    ok(g.evaluate("document.querySelector('#velo').hidden"), 'la historia no se repite')
    for s in ['tienda', 'coleccion', 'mejoras', 'mundos', 'ajustes']:
        g.click('#c-' + s); time.sleep(.45); foto('11-' + s); g.click('.cerrar'); time.sleep(.15)
    g.click('#c-jugar'); time.sleep(.2); g.click('#jugar'); time.sleep(.6); libre(g)
    g.evaluate("()=>{const v=BROTES.partida._ver();for(const k in v.faltan)v.faltan[k]=9999}")
    # los cuatro potenciadores
    for k, i in [('martillo', 0), ('bomba', 27), ('regadera', 36), ('arcoiris', 45)]:
        antes = g.evaluate(VER); n0 = g.evaluate(f"BROTES.guardado.estado.potenciadores.{k}")
        if antes['fin'] or not all(True for _ in [0]): break
        g.click(f'.pot[data-k={k}]'); time.sleep(.15); x, y = centro(antes['L'], i); g.mouse.click(x, y); time.sleep(.24); foto('05-' + k); libre(g)
        d = g.evaluate(VER); ok(d['puntos'] > antes['puntos'] and d['movs'] == antes['movs'] and g.evaluate(f"BROTES.guardado.estado.potenciadores.{k}") == n0 - 1, f'potenciador {k}: suma puntos, se gasta y no consume movimiento')
        if not g.evaluate("document.querySelector('#velo').hidden"): break
    g.click('#p-pausa'); g.click('#a-casa'); time.sleep(1.8)
    # derrota y continuar
    g.evaluate("BROTES.guardado.estado.monedas=500"); g.click('#c-jugar'); g.click('#jugar'); time.sleep(.6); libre(g)
    g.evaluate("()=>{const v=BROTES.partida._ver();for(const k in v.faltan)v.faltan[k]=9999}")
    for _ in range(24):
        m = g.evaluate(MEJOR); v = g.evaluate(VER)
        if v['fin']: break
        (g.mouse.click(*centro(v['L'], m['a'])) if m.get('toque') else arrastra(g, m['a'], m['b'])); g.wait_for_timeout(250); libre(g)
    g.wait_for_selector('.panel.derrota', timeout=20000); time.sleep(.5); foto('12-derrota'); g.click('#mas'); time.sleep(.3)
    v = g.evaluate(VER); ok(v['movs'] == 5 and not v['ocupado'] and g.evaluate("BROTES.guardado.estado.monedas") == 410, 'derrota: comprar 5 movimientos permite seguir')
    g.click('#p-pausa'); time.sleep(.4); foto('13-pausa'); g.go_back(); time.sleep(.3); ok(g.evaluate("document.querySelector('#velo').hidden && BROTES.app.pantalla==='partida'"), 'el botón Atrás cierra el panel sin salir del juego')
    # actualizaciones, con respuestas simuladas de GitHub
    import json
    def github(tag, estado=200):
        g.unroute('**/api.github.com/**')
        g.route('**/api.github.com/**', lambda r: r.fulfill(status=estado, headers={'access-control-allow-origin': '*'}, content_type='application/json', body=json.dumps({'tag_name': tag, 'assets': [{'name': 'BROTES.html'}, {'name': 'BROTES.apk'}]})))
    def buscar(): g.click('#c-ajustes'); g.click('#buscar'); g.wait_for_function("document.querySelector('#panel h2').textContent!=='Buscando…'"); return g.inner_text('#panel h2')
    g.evaluate("BROTES.version.ultima=null;BROTES.app.casa()"); time.sleep(.4)
    github('v0.1.0'); ok(buscar() == 'Estás al día', 'actualizar: al día'); g.click('#vale')
    github('x', 404); ok(buscar() == 'No he podido mirarlo', 'actualizar: sin datos no rompe nada'); g.click('.cerrar')
    ok(not g.is_visible('#c-nueva'), 'sin versión nueva no hay botón')
    github('v9.0.0'); g.reload(); g.wait_for_selector('body[data-listo]', timeout=60000); g.wait_for_selector('#c-nueva', state='visible'); time.sleep(.6); foto('14-nueva')
    g.click('#c-nueva'); time.sleep(.5); foto('15-actualizar')
    c.route('**/releases/download/**', lambda r: r.fulfill(body='x'))
    with c.expect_page() as pp: g.click('#bajar')
    ok('v9.0.0/BROTES.html' in pp.value.url or pp.value.url == 'about:blank', 'actualizar: abre la descarga'); pp.value.close(); g.click('.cerrar')
    # un nivel de cada mundo: se abre, se juega y no falla
    g.evaluate("()=>{const e=BROTES.guardado.estado;for(let i=1;i<=80;i++)e.estrellas[i]=1+i%3;BROTES.guardado.guardar()}")
    for n in [19, 26, 38, 50, 55, 65, 70, 74, 80]:
        g.evaluate(f"BROTES.app.jugar({n})"); time.sleep(1.0); libre(g); time.sleep(.3); foto(f'20-nivel{n}')
        ini = g.evaluate(VER)['movs']
        for k in range(5):
            m = g.evaluate(MEJOR); v = g.evaluate(VER)
            if v['fin'] or not m: break
            (g.mouse.click(*centro(v['L'], m['a'])) if m.get('toque') else arrastra(g, m['a'], m['b'])); g.wait_for_timeout(250); libre(g)
        time.sleep(.3); foto(f'21-nivel{n}')
        # lo que se ve coincide con lo que dice el motor
        ig = g.evaluate("()=>{const {tab,piezas}=BROTES.partida._ver();return tab.celdas.every((p,i)=>!p||(()=>{const v=piezas.get(p.id);return v&&Math.abs(v.x-i%8)<.01&&Math.abs(v.y-Math.floor(i/8))<.01&&v.tipo===p.tipo&&!!v.liana===!!p.liana&&(v.hielo||0)===(p.hielo||0)})())&&piezas.size===tab.celdas.filter(Boolean).length}")
        ok(ig and g.evaluate(VER)['movs'] < ini, f'nivel {n}: se juega y la pantalla coincide con el motor')
        if not g.evaluate("document.querySelector('#velo').hidden"): g.click('#a-casa'); time.sleep(1.8)
    b.close()
print('\n'.join(errores) if errores else 'Sin errores')
sys.exit(1 if errores else 0)
