[![Experz · Guía práctica de cómo trabajan los expertos](../media/experz.png)](https://dankezo.github.io/experz/es/)

<p align="center"><a href="../../README.md">English</a> · <a href="vi.md">Tiếng Việt</a> · <a href="zh.md">中文</a> · <a href="fr.md">Français</a> · <a href="ru.md">Русский</a> · <strong>Español</strong> · <a href="fil.md">Filipino</a> · <a href="th.md">ไทย</a> · <a href="ja.md">日本語</a> · <a href="ko.md">한국어</a></p>

# Experz

**Busca por problema. Descubre cómo lo abordó un especialista. Comprueba la fuente.**

Experz es una wiki independiente que reúne charlas, artículos y métodos de trabajo en tecnología, finanzas, negocios y salud. Los lectores pueden saltar al momento exacto de una charla. Los agentes pueden consultar las mismas referencias en un archivo pequeño con su número de versión.

[Explorar la wiki](https://dankezo.github.io/experz/es/) · [▶ Ver el vídeo de 32 segundos · EN](https://dankezo.github.io/experz/media/) · [Últimas publicaciones](https://dankezo.github.io/experz/es/#news) · [Acceso para agentes](https://dankezo.github.io/experz/llms.txt) · [Cobertura de las fuentes](../../research/video-backlog.md)

## Empieza con un problema real

| Pregunta | Por dónde empezar |
| --- | --- |
| ¿Por qué mi modelo confunde dos clases? | [Revisa una muestra antes de entrenar el modelo](https://dankezo.github.io/experz/es/#lesson/inspect-training-data) y comprueba que las etiquetas correspondan a los datos. |
| ¿Qué errores de interfaz se escapan al seguir un guion de prueba? | [Escucha a Lauren Tan en el minuto 36:08](https://dankezo.github.io/experz/es/#original/tan-palmer-factory/2168) y aplica una prueba basada en propiedades a un campo de búsqueda. |
| ¿Compensa comprar una segunda GPU? | [Ajusta el tiempo de espera](https://dankezo.github.io/experz/es/#read/musk-tomorrowx-training) y compara la cantidad de imágenes procesadas por segundo con el coste por imagen. |

Abre un perfil para consultar lecciones, publicaciones, hitos profesionales y eventos. Usa **Copiar para agente** para compartir la fuente seleccionada junto con su contexto. Si la reproducción está restringida, la página del vídeo incluye un enlace al sitio de quien lo publicó.

## Obtener una ficha técnica

Consulta el [manifiesto](https://dankezo.github.io/experz/manifest.json), busca en el [índice del idioma elegido](https://dankezo.github.io/experz/index/en/search.json) y descarga [la ficha que te interesa](https://dankezo.github.io/experz/techniques/inspect-training-data.json). Antes de aplicar la técnica, revisa la versión, la fuente original y sus limitaciones.

Tras compilar el sitio en tu equipo, ejecuta estos comandos desde la raíz del repositorio.

```sh
python tools/experz.py search "inspect training data" --lang en
python tools/experz.py get inspect-training-data --lang en
python tools/experz.py study --id tan-judges
```

Para investigar el contenido de los vídeos, consulta primero [el índice de transcripciones de una persona](https://dankezo.github.io/experz/people/lauren-tan/transcript-sources.json). La existencia de una pista de subtítulos no basta para confirmar qué dijo alguien. Si faltan pruebas, indica cuáles.

## Ejecutar el sitio en local

Usa **Node.js 24** y **Python 3.12**.

```sh
npm ci
python -m pip install -r tools/requirements.txt
npm run build
npm run preview -- --host 127.0.0.1 --port 4321
```

Abre el [sitio local](http://127.0.0.1:4321/es/). Usa `npm run dev` para modificar la interfaz. La compilación de producción también genera archivos Markdown, JSON y RSS. Antes de probar el formulario, asigna a `PUBLIC_EXPERZ_API` la URL de un Worker local. Por defecto, el formulario envía solicitudes a la cola de producción.

<details>
<summary><strong>Comprobaciones antes de abrir una solicitud de cambios</strong></summary>

```sh
npm test
python -m unittest discover -s tests -v
python tools/experz.py validate --dist dist
python tools/experz.py eval
npx playwright install chromium
node scripts/browser.mjs
```

Define `BASE_PATH=/experz/` tanto al compilar el sitio como al ejecutar las pruebas de navegador para usar la misma ruta que GitHub Pages.

</details>

## Idiomas y fuentes

La interfaz está disponible en inglés, vietnamita, chino, francés, ruso, español, filipino, tailandés, japonés y coreano. Las fichas técnicas se ofrecen en los seis primeros idiomas. Los análisis más extensos se redactan principalmente en vietnamita. Cuando falta una traducción, algunas entradas se muestran en su idioma original.

El sistema rastrea fuentes públicas a diario y pone los nuevos materiales en la cola de revisión. Para proponer a alguien, abre la wiki y envía un enlace público. Un solo artículo puede bastar si enseña algo útil. El equipo editorial comprueba la autoría y las pruebas antes de publicar los cambios mediante una pull request.

Experz elabora los perfiles de forma independiente. Figurar en la wiki no implica que la persona respalde el proyecto. Los derechos sobre las obras originales pertenecen a sus respectivos titulares.

[Procesamiento de datos](../../tools/README.md) · [Revisión de transcripciones](../../tools/TRANSCRIPTS.md) · [Flujo de trabajo con Dot](../../DOT.md) · [API de propuestas](../../worker/README.md) · [Proyectos de referencia](../../RESEARCH.md) · [Ilustraciones](../../ART.md)
