<h1 align="center">🌱 BROTES</h1>

<p align="center">Un match-3 de plantas con 80 niveles, ocho mundos y un invernadero mágico por reconstruir.<br>
HTML, CSS y JavaScript, sin dependencias. Todo el arte está dibujado con código.</p>

<h3 align="center"><a href="https://github.com/hectoormv/brotes/releases/latest/download/BROTES.apk">📱 Descargar para Android</a> &nbsp;·&nbsp; <a href="https://github.com/hectoormv/brotes/releases/latest/download/BROTES.html">💻 Descargar para el ordenador</a></h3>

<p align="center"><img src="capturas/invernadero-restaurado.jpg" alt="El invernadero restaurado, con la fuente, los parterres, el estanque y el taller" width="820"></p>

## Así se juega

<table>
<tr>
<td width="320"><img src="capturas/partida.gif" alt="Una partida: se juntan flores, estalla una bomba de polen y una regadera" width="300"></td>
<td>

**Junta tres o más plantas iguales** para cumplir los objetivos antes de quedarte sin movimientos.

- Con cuatro nace una **regadera explosiva**, que riega fila y columna.
- En L o en T, una **bomba de polen**.
- Con cinco, una **flor arcoíris**, que recoge todas las de un tipo.
- Y puedes mezclar dos potenciadores.

Cada victoria da monedas, semillas y materiales para restaurar el invernadero. La partida se guarda sola.

</td>
</tr>
</table>

## Instalar

- **Android:** descarga `BROTES.apk`, ábrelo y acepta instalar apps de ese origen. El juego avisa cuando hay una versión nueva.
- **Ordenador:** descarga `BROTES.html` y ábrelo con Chrome. No necesita internet.

<details>
<summary>Para desarrollar</summary>

Abre `index.html` con Chrome: no hay que compilar nada. El código está en `js/` y los niveles en `js/nucleo/niveles.js`.

    npm run pruebas     comprueba el motor y los 80 niveles
    npm run ajustar     recalcula movimientos y estrellas simulando partidas

Para publicar una versión, sube el número en `package.json` y en `js/nucleo/version.js`, y haz *push* a `main`:
GitHub crea el APK y lo pone en *Releases*.

Tipografías: Grandstander y Nunito, con licencia OFL.

</details>
