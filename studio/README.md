# Vertical Intelligence Studio

Interfaz de solo lectura para consultar la investigación y el análisis comercial de Vertical Intelligence. El sistema visual sigue el manual de marca 7iDeas v2 (ver `DESIGN.md` en la raíz).

## Cómo abrirlo en local

```bash
node studio/serve.mjs            # desde la raíz del proyecto
# → http://localhost:5173/studio/
```

No hay instalación ni build. Node 18 o superior hace falta solo para el servidor local, las pruebas y el empaquetado. La app corre en las versiones actuales de Chrome, Edge, Firefox y Safari.

Si abrís `index.html` con doble clic (`file://`), el navegador bloquea la lectura de los datos. El Studio lo explica y permite soltar los ZIP a mano.

## Publicarlo en el hosting (Ferozo → sieteideas.com/innovacion/)

```bash
node studio/tools/package.mjs                         # arma dist/innovacion/
node studio/serve.mjs --dir dist/innovacion           # vista previa → http://localhost:5173/innovacion/
```

`dist/innovacion/` es autocontenida:

- `index.html`, `css/`, `js/` y `fonts/`.
- `datos/`, con cada paquete que referencia el catálogo.
- `catalog.json`, con las rutas reescritas.
- `.htaccess`: sin listado de directorios, tipos MIME, `noindex` y sin caché para los datos.

**Pasos:**

1. Subí el **contenido** de esa carpeta, incluido `.htaccess` (es un archivo oculto), a `public_html/innovacion/` por FTP o con el administrador de archivos.
2. **Antes de compartir el enlace**, protegé el directorio con usuario y contraseña desde el panel, en "Directorios protegidos".

Los paquetes son material interno. Sin esa protección, cualquiera que conozca la URL puede abrir el Studio y descargar los ZIP. Las etiquetas `noindex` solo evitan que los buscadores lo indexen; no restringen el acceso.

Para actualizar, volvé a correr el empaquetado y reemplazá la carpeta. La app usa solo rutas relativas, así que funciona en cualquier subcarpeta.

## Arquitectura de datos

Las pantallas no conocen archivos, ZIP ni endpoints. El flujo es:

```
catalog.json ─► CatalogService ─► loadMarket() ─► ResearchService / CommercialService ─► buildModel() ─► pantallas
                                                    │
                                                    └─ fuente: ZipSource | JsonSource | (adaptador VI)
```

| Pieza | Archivo | Responsabilidad |
|---|---|---|
| Contrato | `js/data/contract.js` | Documentos lógicos (`research`, `organizations`, `analysis`…) y dónde viven dentro de un paquete. |
| Fuentes | `js/data/sources/` | Cómo se obtiene cada documento: ZIP descomprimido en el navegador con verificación SHA-256, o carpeta de JSON locales. |
| Servicios | `js/data/services.js` | Catálogo (mercados y revisiones), carga, validación mínima y normalización. Registra qué secciones trae la publicación. |
| Modelo | `js/data/model.js` | Índice de registros, referencias y conteos. Nunca recalcula puntuaciones. |
| E/S | `js/data/io.js` | Único punto que usa `fetch`. En las pruebas se reemplaza por lectura de disco. |

### Conectar el adaptador de Vertical Intelligence

Implementá una fuente con la misma interfaz que `ZipSource` o `JsonSource`:

- `open()`
- `anchor(path)`
- `json(path)`: devuelve `null` si el documento no existe.
- `documents()`
- `text(path)`

Después registrala y apuntá el catálogo a ella:

```js
import { registerSource } from './data/sources/index.js';
registerSource('vi', ViAdapterSource);
```

```json
{ "research": { "type": "vi", "market": "VI-003", "revision": "…" } }
```

Las pantallas, el modelo y los servicios no cambian.

## Catálogo: mercados y revisiones

`catalog.json` (esquema `studio-catalog-2`) tiene una lista de `markets`. Cada mercado tiene `revisions`, de la más reciente a la más antigua.

En cada revisión:

- `research` es obligatorio.
- `commercial` es opcional. `null` significa investigación sin análisis comercial.

Hay dos formas de fuente:

```json
{ "zip": "../03-datos-reales/paquete.zip", "sha256": "…" }      // ZIP tal como se publica
{ "base": "../03-datos-reales/VI-003/investigacion" }            // carpeta con data/research.json, data/intelligence/*.json
```

**Agregar un mercado o una revisión es agregar una entrada.** No se toca código. El mercado se elige con `?m=ID&r=REVISION` o desde el selector del menú lateral.

Campos opcionales:

- `highlights.partition`: gráfico de parte de un todo del inicio, con IDs de métricas del propio paquete.
- `attachments`: documentos sueltos de gobierno, como actas.
- `company_url`: el enlace "Ir a 7iDeas". Está vacío por ahora.

El esquema anterior, `studio-catalog-1`, se sigue leyendo.

### Datos incompletos

En la investigación, solo `data/research.json` es obligatorio. Si falta otro archivo, la vista correspondiente muestra "No incluido en esta publicación" en vez de ceros, y "Identidad y límites" lista las secciones ausentes. Sin análisis comercial, las tres vistas comerciales lo informan y el inicio muestra solo la investigación.

## Prueba de aceptación

```bash
node studio/tests/acceptance.mjs
```

La prueba hace cuatro comprobaciones:

1. Carga cada mercado y revisión del catálogo real, y renderiza todas las pantallas, pestañas y fichas sin errores.
2. Arma en memoria un segundo mercado de prueba, `VI-901`. Sus datos se derivan de Salud con todo nombre reemplazado. Lo agrega **solo como entrada de catálogo**, con fuente de JSON locales y dos revisiones, y comprueba que ninguna pantalla muestre rastros de Salud.
3. Comprueba los datos incompletos: la revisión más reciente de `VI-901` no trae personas, cálculos ni análisis comercial.
4. Comprueba que el código del frontend no contenga identificadores ni nombres de mercados.

Con `--write <carpeta>` también escribe ese mercado a disco, para verlo en el navegador.

## Estructura

```
studio/
  index.html  serve.mjs  catalog.json
  css/studio.css            tokens de marca, componentes y movimiento
  fonts/                    Inter variable (OFL), local
  js/main.js                arranque, rutas (#/vista?tab=&q=&f=) y atajos
  js/data/                  contrato, fuentes, servicios y modelo (ver arriba)
  js/lib/zip.js             lector ZIP mínimo
  js/ui/                    ficha lateral apilable, búsqueda (Ctrl K o /), ilustraciones SVG
  js/views/*.js             pantallas y fichas por tipo de registro
  tests/acceptance.mjs      prueba de aceptación
  tools/package.mjs         empaquetado para hosting estático
```

## Reglas que respeta

- No promedia los ejes CR-1 ni los convierte en probabilidad. El orden viene de `validation_sequence`.
- Lo que falta se muestra como faltante. Una referencia ausente nunca aparece como verificada.
- Todo texto de los JSON se escapa. Solo se enlazan URL http(s).
- `prefers-reduced-motion` muestra todas las escenas en su estado final.
