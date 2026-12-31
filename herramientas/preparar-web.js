// Copia el juego a www/, que es lo que Capacitor mete en la aplicación.
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..'), www = path.join(raiz, 'www');
fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(www);
for (const x of ['index.html', 'css', 'js', 'fuentes', 'recursos']) fs.cpSync(path.join(raiz, x), path.join(www, x), { recursive: true });
console.log('www/ lista');
