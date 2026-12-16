# Vertical Intelligence Studio · 7iDeas

**¿Vas a subir cambios o te aparece “403 Forbidden”?** [Ir a la guía de Ferozo y FileZilla](#paquete-para-ferozo).

Interfaz interna de solo lectura para Dirección, Comercial e Investigación. El navegador usa HTML, CSS, SVG y módulos JavaScript nativos. No hay compilación, dependencias de ejecución remotas ni analítica. La única preferencia guardada en el navegador es el tema visual.

## Abrir localmente

Desde la raíz del proyecto en PowerShell, con Node 24 y el `tar.exe` de Windows (bsdtar, con soporte ZIP).

```powershell
Set-Location studio-codex
node tools/serve.mjs
```

Abrí [la aplicación local](http://127.0.0.1:4173/innovacion/). Para usar otro puerto ejecutá `node tools/serve.mjs 4200`. El servidor solo escucha en la interfaz local. Detenelo con Ctrl+C. Tras cambiar el catálogo o los ZIP hay que reiniciarlo. No abras el HTML por file://. El control de integridad del navegador requiere localhost, 127.0.0.1 o HTTPS.

Los comandos de este documento se ejecutan dentro de `studio-codex/`. Para otro sistema con bsdtar instalado se puede indicar su ruta en la variable `BSDTAR`. GNU tar no admite estos ZIP.

## Navegar

- Elegí una edición en **Mercado y revisión**. Se abre la primera del catálogo al iniciar. Su posición la define quien prepara el catálogo. El selector informa el corte y las identidades de revisión y perfil.
- **Resumen** permite abrir la recomendación y la primera oportunidad de la secuencia. Las alternativas incluyen la situación actual. Los límites inferior y superior de cada eje CR-1 y su peso abierto se leen directamente de la evaluación.
- Usá **Ctrl K** o **⌘ K** para buscar. Tab recorre los controles, Intro abre y Escape cierra la ficha. **Volver** recupera el detalle anterior. La búsqueda de sección sigue aplicada. En el grafo se puede cambiar el centro y abrir el vínculo o el vecino.
- En **Tecnología y procesos** se consultan por separado adopción, oferta y vigencia. En **Evidencias** se llega a la fuente, su consulta y las limitaciones. Los enlaces externos solo se abren por decisión del lector.
- El sol o la luna cambian entre modo claro y oscuro. Al abrir por primera vez se respeta el tema del sistema. En el lector también podés usar **A+** para agrandar el texto.
- **Biblioteca** presenta los informes con índice, listas, tablas y referencias. Elegí un capítulo en la columna izquierda o en el selector de secciones de la vista móvil. Los originales se descargan desde el listado o el lector. El lector interpreta el subconjunto de Markdown de las entregas y no ejecuta HTML. Las referencias sin un destino disponible quedan como texto. Si el documento está disponible pero falta la sección, se abre el documento con un aviso.
- El piloto recupera los 17 entregables del prototipo, distribuidos en 7 de Investigación, 6 de Comercial y 4 de Gobierno. **Anexos** conserva la guía de la edición, el directorio de prospectos documentales y el informe ejecutivo de la edición comercial. Este último es distinto del informe ejecutivo final de la raíz del ZIP. **Técnicos** ofrece tres fichas de control. Los JSON originales quedan disponibles para descarga. Los ZIP, archivos ejecutables, copias históricas y exploradores HTML quedan fuera del sitio.

## Datos y límites

`catalog.json` selecciona pares explícitos de paquetes de `../03-datos-reales/`. La app y sus herramientas no escriben allí. El piloto incluye una candidata histórica documental y la revisión comercial r000006. La coincidencia de edición permite explorarlas juntas. La copia documental sigue siendo candidata y no acredita por sí sola una publicación canónica. La conformidad documental no habilita contactar, vender, invertir ni realizar pruebas externas.

1. `tools/export.mjs` comprueba el SHA-256 de cada ZIP antes de leer entradas concretas por salida estándar. Valida los hashes de los archivos usados, versiones, identidad, visibilidad interna y perfil. Carga `data/research.json`, las colecciones disponibles de `data/intelligence/`, el registro de vacíos cuando existe y `edicion/analysis.json`. Usa los manifiestos para identificar los originales. El Markdown no alimenta entidades.
2. Genera en memoria un catálogo y un JSON `studio-1` por selección. El servidor de desarrollo los entrega por HTTP local. El empaquetador guarda los mismos archivos. Una combinación incompatible deja el análisis y sus documentos fuera de esa selección y muestra la advertencia. Un hash inválido, un archivo declarado y ausente o un contrato desconocido bloquean la generación.
3. `app/service.js` expone `repository.listMarkets()` y `repository.getContext(entry)`. Comprueba el hash del JSON con Web Crypto y valida el contexto. `context()` indexa por tipo e ID dentro de cada edición, resuelve relaciones, citas, perfil y alternativas. Una colección ausente figura sin dato. Una lista presente y vacía tiene cero registros. Las referencias pendientes se identifican explícitamente.
4. `app/studio.js` controla estado, teclado y fichas. `views.js` y `detail.js` consumen ese contexto. `art.js` contiene escenas e iconos SVG. La ciudad ilustra el concepto de red sin representar coordenadas ni ubicaciones comprobadas. El grafo sí usa los vínculos de la edición. `studio.css` aplica Inter, los tokens de marca y movimiento reducido. Inter variable 3.018 está incluida bajo SIL OFL 1.1 en `app/OFL.txt`.

El hash del catálogo local sirve para detectar alteraciones respecto del catálogo confiable. Si se sustituyen catálogo y datos juntos, este mecanismo por sí solo no garantiza autenticidad. El adaptador canónico y el verificador del núcleo siguen pendientes. No hay autenticación de usuarios en JavaScript ni autorizaciones comerciales en esta interfaz.

## Incorporar otro mercado o revisión

El responsable del catálogo debe facilitar los ZIP autorizados en la entrada de datos. Verificá su procedencia y contrastá los hashes con la entrega confiable. Este comando permite obtener los valores locales.

```powershell
Get-FileHash ../03-datos-reales/*.zip -Algorithm SHA256
```

Agregá un objeto al arreglo de `catalog.json` sin sobrescribir la revisión anterior. Los nombres son relativos al directorio de entrada, sin subcarpetas. Los hashes se escriben en minúsculas. Ejemplo de forma para investigación sola, con valores ilustrativos que hay que reemplazar.

```json
{
  "research": {
    "zip": "paquete-documental.zip",
    "sha256": "<64 dígitos hexadecimales>"
  }
}
```

Si corresponde, agregá una clave `commercial` con la misma estructura. El campo opcional `illustration` admite `"hospital"` y por omisión se dibuja un edificio con un indicador. El nombre, la geografía y el contenido vienen siempre de los JSON. No se elige una edición por la fecha del archivo.

Se espera la distribución documental 1.4 con `manifiesto-distribucion.json`, su `formal_manifest` y los archivos declarados. Para comercial se espera la distribución interna 1.0 con `edicion/manifest.json` y la evaluación CR-1. El exportador admite una carpeta raíz contenedora en el ZIP. No es un importador universal de JSON. Si cambia el contrato se debe adaptar y validar la proyección.

Si la entrega comercial incluye `manifest-integridad.json`, el exportador contrasta su identidad y sus hashes con la edición y toma de la raíz los informes declarados para la entrega final. Para incluir un acta externa al ZIP, configurá `commercial.minutes` con el nombre del archivo Markdown en `03-datos-reales/`, su `sha256`, el identificador `analysis` y la `revision` correspondiente. El acta solo se incluye si coincide con el análisis seleccionado. El exportador nunca busca un acta por fecha o similitud del nombre.

`app/reader.js` interpreta los documentos y `app/reader.css` contiene los estilos de lectura, animaciones adicionales y tema nocturno. `app/theme.js` carga la preferencia local antes del primer dibujo de la página.

Para conectar Vertical Intelligence, el adaptador debe descubrir las publicaciones desde el catálogo del núcleo, verificar sellos y esquema, filtrar por autorización antes de exportar y resolver edición documental, revisión, perfil y audiencia exactos. Puede emitir el mismo `catalog.json` de salida y los archivos `data/N.json` con sus hashes. Otra opción es sustituir los dos métodos de `repository` por lecturas del adaptador autorizado que entreguen el mismo contexto indexado. No hay un endpoint supuesto. Mantené ZIP y sellos originales en el repositorio de auditoría.

## Verificación

```powershell
node --test test/acceptance.test.mjs
```

No requiere instalar paquetes. La prueba de segundo mercado agrega al catálogo la configuración de `test/demo.mjs` y usa el ZIP sintético de `test/` en un origen de prueba aislado. Comprueba que los archivos del frontend permanecen idénticos, que el servicio abre ambos mercados y que todas las vistas funcionan con datos parciales y sin análisis. También se verifican cifras y ejes del piloto, cruces de revisión, integridad, referencias, fichas y grafos. Los ejemplos sintéticos no se empaquetan.

La prueba de navegador es opcional para el desarrollo y requiere Playwright ya disponible para Node y Chrome instalado. En este equipo se utilizó Playwright 1.62.1 y Chromium 153. Si Playwright está fuera del proyecto, indicá su carpeta de módulos con `NODE_PATH`. Para otro ejecutable se puede indicar `CHROMIUM_PATH`. Ejemplo con los recursos locales de este equipo.

```powershell
$env:NODE_PATH = "$env:USERPROFILE/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules"
$env:CHROMIUM_PATH = "$env:LOCALAPPDATA/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-win64/chrome-headless-shell.exe"
node test/browser.mjs
```

La prueba bloquea solicitudes fuera del origen de prueba. Usa 1440×900 y 390×844 con emulación táctil, movimiento normal y reducido respectivamente. Recorre vistas, pestañas, búsqueda por teclado, fichas encadenadas, retorno, grafo, documentos, cambio de mercado y una alteración de integridad simulada en memoria. Controla ancho, consola y errores JavaScript. No sustituye una auditoría completa de accesibilidad, pruebas en teléfonos físicos ni una prueba del servidor Apache.

## Paquete para Ferozo

**Destino en FileZilla** → `/public_html/innovacion/`  
**Dirección del sitio** → `https://sieteideas.com/innovacion/`

Abrí PowerShell en `dashboard-verticales` y ejecutá `Set-Location studio-codex` una sola vez. Después elegí el caso que corresponda.

| Situación | Qué hacer |
|---|---|
| Ya subiste los archivos y aparece **403 Forbidden** | Revisá la protección de la carpeta siguiendo los pasos de abajo. No hace falta volver a generar el paquete. |
| El sitio funciona con contraseña y querés subir cambios | Ejecutá `node tools/export.mjs --actualizar`. Conservá el `.htaccess` remoto. |
| Es una instalación nueva en una carpeta vacía | Ejecutá `node tools/export.mjs`. El paquete inicial bloquea el acceso hasta configurar la autenticación. |

### Si la carpeta ya está subida y aparece Forbidden

El paquete inicial contiene una regla de bloqueo deliberada. Una respuesta 403 sin solicitud de contraseña es el resultado previsto si está vigente solo `Require all denied`. Subir otra vez los archivos de la aplicación no cambia esa regla.

1. **En Ferozo**, mantené el bloqueo mientras configurás la protección por contraseña de `/public_html/innovacion/`, incluida la subcarpeta `data/`. Asigná acceso solo al equipo autorizado.
2. **En una ventana privada**, abrí el sitio. Si pide contraseña y podés entrar con tu usuario, pasá directamente a la comprobación final.
3. **Si sigue el 403**, actualizá el listado remoto en FileZilla. En `/public_html/innovacion/`, hacé clic derecho sobre `.htaccess` y elegí **Ver/Editar**.
4. Confirmá que la carpeta ya exige un usuario o grupo autorizado. Solo si esa protección está configurada y todavía figura la línea `Require all denied` del paquete, quitá **únicamente esa línea**. Guardá y aceptá la subida del archivo editado en FileZilla. Conservá las reglas del proveedor y las cabeceras.
5. Repetí la comprobación final. Si persiste el 403 con un usuario autorizado, pedí al administrador que revise los permisos de la carpeta y las reglas de Apache heredadas.

**Si no podés confirmar que la carpeta está protegida, dejá el bloqueo y consultá al administrador.** No borres el `.htaccess` ni uses `Require all granted`. Los informes completos están en los JSON.

### Actualizar una carpeta con la protección ya comprobada

```powershell
$destino = node tools/export.mjs --actualizar
Write-Output $destino
```

1. En el panel local de FileZilla, abrí la ruta que imprimió PowerShell. Termina en `salida/<fecha-UTC>-actualizar/innovacion/`.
2. En el panel remoto, abrí `/public_html/innovacion/`. Confirmá que estás dentro de la carpeta que ya tiene el `.htaccess` protegido.
3. Usá transferencia binaria por FTPS o SFTP, según admita el hosting. Subí **el contenido** de la carpeta local, incluida `data/`. El archivo `index.html` debe quedar en `/public_html/innovacion/index.html`. Evitá crear una segunda carpeta `innovacion` dentro de la primera.
4. Actualizá los archivos coincidentes sin sincronizar eliminaciones. Conservá el `.htaccess` remoto. Revisá que FileZilla no muestre transferencias fallidas.

El paquete de actualización omite `.htaccess`. No configura la autenticación ni corrige por sí mismo un 403 previo. Si ya tenés Playwright disponible, podés probar el paquete localmente con `node test/browser.mjs "$destino" --actualizar`.

### Instalación nueva con bloqueo inicial

```powershell
$destino = node tools/export.mjs
Write-Output $destino
node test/browser.mjs "$destino"
```

Cada ejecución crea `salida/<fecha-UTC>-inicial/innovacion/`. El sitio usa rutas relativas y no necesita Node en el hosting. El último comando sirve esos archivos localmente bajo `/innovacion/`, sin emular las reglas de Apache. El material interno está incluido en el paquete. No subas el repositorio, las capturas ni la carpeta de pruebas.

Para la prueba aislada en Apache de Windows usá `node --test test/apache.test.mjs`. Busca XAMPP en `C:/xampp/apache` o en `APACHE_HOME`. Usa un puerto local, un directorio temporal y una identidad sintética descartable. Comprueba el 403 inicial y las respuestas 401 y 200 después de simular la configuración de autenticación del hosting. Si no hay ejecutable, se omite esa prueba de integración.

**Acceso cerrado de origen.** El archivo `.htaccess` incluye `Require all denied` para Apache 2.4. Con esa directiva activa, el resultado esperado es 403. Las siguientes tareas corresponden al administrador autorizado del hosting.

1. Confirmar que el proveedor admite HTTPS, autenticación por directorio, reglas de autorización, `Options -Indexes` y los encabezados de `mod_headers`. Preparar la protección de la carpeta `innovacion` y todo su contenido antes de transferir datos. Ensayar primero con archivos sintéticos. Si Apache ignora la configuración o no garantiza protección recursiva, detener la publicación.
2. Configurar en el panel de Ferozo el acceso del equipo interno autorizado. Integrar sus directivas de autenticación con el archivo entregado, conservando las cabeceras y reemplazando exclusivamente el bloqueo por la autorización efectiva del grupo. No sobrescribir la protección generada por el panel. Mantener cualquier archivo de contraseñas fuera de la raíz pública.
3. Comprobar con una sesión anónima que tanto la página como `catalog.json` y `data/0.json` devuelven 401 o 403. Verificar el caso autorizado y que no se expongan índices, copias previas ni cachés públicas. Un HTTP 500 indica una configuración pendiente, no una prueba satisfactoria de acceso.
4. Con autorización para distribuir internamente, transferir por el canal cifrado del hosting, preferentemente FTPS o SFTP si está disponible, solo el contenido de la carpeta generada a la subcarpeta `/innovacion/` del sitio. Usar transferencia binaria para no cambiar los hashes. Incluir la configuración combinada y evitar dejar archivos de ediciones anteriores accesibles.
5. Repetir las comprobaciones de acceso y navegación en el entorno autorizado. El destino previsto es `https://sieteideas.com/innovacion/`. Todos los usuarios que accedan a esta carpeta podrán leer el JSON completo, incluidos los documentos. Si existen audiencias diferentes hay que separar las proyecciones y protegerlas por separado.

### Comprobación final

- [ ] En una ventana privada nueva, sin ingresar credenciales, comprobá que `/innovacion/`, `/innovacion/catalog.json` y `/innovacion/data/0.json` pidan identificación o denieguen el acceso. Si algún JSON se puede leer sin contraseña, bloqueá el acceso de inmediato.
- [ ] Con un usuario autorizado, comprobá que abra el resumen del mercado y que puedas leer un informe en Biblioteca.
- [ ] Si aparece un error de integridad, verificá que `catalog.json` y la carpeta `data/` provengan de la misma salida y que FileZilla los haya transferido en modo binario.

