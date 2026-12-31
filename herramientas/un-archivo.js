// Junta todo el juego en un solo HTML para pasarlo por WhatsApp, Drive, etc.
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..'), leer = (f) => fs.readFileSync(path.join(raiz, f));
let h = leer('index.html').toString();
const css = leer('css/estilos.css').toString().replace(/url\(\.\.\/(fuentes\/[\w.-]+)\)/g, (_, f) => `url(data:font/woff2;base64,${leer(f).toString('base64')})`);
h = h.replace('<link rel="stylesheet" href="css/estilos.css">', () => `<style>${css}</style>`);
h = h.replace('href="recursos/icono.svg"', () => `href="data:image/svg+xml;base64,${leer('recursos/icono.svg').toString('base64')}"`);
h = h.replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>${leer(f).toString().replace(/<\/script/g, '<\\/script')}</script>`);
fs.writeFileSync(path.join(raiz, 'BROTES.html'), h);
console.log('BROTES.html', Math.round(h.length / 1024) + ' KB');
