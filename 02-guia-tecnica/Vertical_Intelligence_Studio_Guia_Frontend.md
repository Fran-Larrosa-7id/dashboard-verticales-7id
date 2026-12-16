# Vertical Intelligence Studio
## Guía de contexto e integración para Frontend

**Propuesta de diseño para revisar · 15/12/2026 · 7iDeas**  
**Base:** Vertical Intelligence 1.0.0; piloto VI-002 Salud.  
**Estado:** propuesta de frontend de solo lectura. No constituye un contrato técnico aprobado ni una modificación del agente.

## 1. Objetivo y alcance

Vertical Intelligence es un producto de inteligencia de mercados. Actualmente funciona dentro de Codex y genera investigaciones documentales, análisis comerciales y paquetes de entrega versionados. El problema que Studio resuelve es la experiencia de consumo: hoy hay múltiples informes, exploradores y carpetas. Queremos una única interfaz para entender **qué sabemos, qué podemos hacer, qué no sabemos y dónde está el respaldo**.

El usuario no debería tener que conocer los IDs del catálogo, abrir varios HTML, navegar carpetas o reconstruir manualmente las conclusiones. Debe poder entrar, seleccionar una vertical y recorrer su conocimiento. Los informes siguen existiendo como entregables originales y material de auditoría.

### Qué ya existe

| Componente | Responsabilidad |
|---|---|
| `$vertical-intelligence` | Entrada general, orquestación y selección del recorrido. |
| `$market-research` | Investigación documental, datos estructurados, evidencias y publicaciones. |
| `$commercial-intelligence` | Análisis comercial de una publicación y de un perfil empresarial confirmado, comparación CR-1, prospectos, validación y estrategia. |
| Evaluador independiente | Subagente temporal que revisa suficiencia documental. |
| Núcleo Python y contratos JSON | Persistencia, validación, consultas, cálculo, sellado, revisiones y exportación. |

Las tres Skills comparten repositorio, contratos y datos. **Studio no es otro agente.** No ejecuta investigaciones, no genera juicios comerciales, no modifica las puntuaciones ni sustituye las aprobaciones humanas.

### Arquitectura objetivo de la primera versión

```mermaid
flowchart TD
  A[Skills de investigación y análisis] --> B[Núcleo técnico existente]
  B --> C[Catálogo local y publicaciones selladas]
  C --> D[Adaptador de lectura / exportador de vista]
  D --> E[DTO versionado para UI]
  E --> F[Vertical Intelligence Studio]
  C --> G[ZIP e informes originales]
  F --> G
```

El adaptador y su DTO son una **propuesta nueva**. No asumir que hoy existe un servidor HTTP o un endpoint REST. El frontend puede empezar con una copia de los paquetes facilitados sin depender del entorno de Codex.

## 2. Qué consume el frontend concretamente

Para el prototipo y la primera integración usar dos paquetes de la misma vertical:

- `VI-002-Salud-Tandil-Entrega-Definitiva.zip`: base documental y entregables de la investigación.
- `VI-002-Salud-Iteracion-Comercial-05-Interna(1).zip`: revisión comercial final. Su SHA-256 es `7c3cac7391a380ab98acab5622154d07d7de151b0e274e981c6c9406a91b147a` y coincide con el acta de cierre interno.

El primer ZIP facilitado contiene metadatos históricos de candidata; el análisis final y el acta identifican como publicación aprobada la edición documental con el mismo ID. Para la implementación operativa se debe obtener la **publicación canónica sellada** desde el catálogo, con el verificador existente, no promover el ZIP de la candidata.

### Archivos reales del ZIP documental

Las rutas son relativas a la carpeta raíz del paquete, no una afirmación sobre la ubicación física de todas las revisiones en el catálogo.

| Archivo | Estructura observada | Uso |
|---|---|---|
| `data/research.json` | `market_id`, `market_name`, `region`, `as_of`, `level`, `segments[]`, `sources[]`, `evidence[]`, `limitations[]` | Identidad, corte, segmentos, pruebas y fuentes. |
| `data/intelligence/organizations.json` | `market_id`, `records[]` | Directorio de organizaciones. |
| `data/intelligence/establishments.json` | `records[]` | Sedes, ubicación, tipo y operador. |
| `data/intelligence/people.json` | `records[]` | Personas y contexto profesional documentado. |
| `data/intelligence/relationships.json` | `records[]`, `custom_types[]` | Relaciones tipadas entre entidades. |
| `data/intelligence/domain.json` | `records[]` con `kind` | Procesos, tecnologías, indicadores, unidades y conceptos. |
| `data/intelligence/sector.json` | `entity_details[]`, `relationship_details[]`, `adoptions[]`, `offerings[]`, `problems[]`, `coverage[]`, etc. | Segmentación, adopción vs. oferta, contexto y cobertura. |
| `data/intelligence/metrics.json`, `calculations.json` | `records[]` | Indicadores, valores, unidades, cálculos y límites. |
| `analysis/registro-consolidado-vacios.json` | `groups[]` | Dato faltante, consecuencia y vía de resolución. |
| `drafts/<id>/edicion-sectorial.json` | ID de edición, revisión, contrato, corte, suficiencia, documentos | Identidad y metadatos de esa entrega. |
| `drafts/<id>/*.md`, `explorador.html`, manifiesto | Documentos originales | Biblioteca. No son la API ni deben ser parseados para derivar entidades. |

Ejemplo real reducido de una organización:

```json
{
  "id": "O-SISP",
  "name": "Sistema Integrado de Salud Pública de Tandil",
  "classification": "public_body",
  "geography": "Tandil",
  "verification_status": "verified",
  "source_ids": ["F-ORD", "F-TEL"]
}
```

Se han omitido campos y fuentes de este ejemplo para lectura. Una relación tiene `subject: {kind,id}`, `object: {kind,id}`, `type`, estado y fuentes. Un registro de evidencia tiene `id`, `source_id`, `claim`, `caveat`, `scope`, `period` y estado; la fuente contiene título, editor, URL y fecha de consulta.

### Archivo real del ZIP comercial

`edicion/analysis.json` es la proyección comercial para lectura del paquete. No confundir con el almacenamiento interno completo.

| Campo | Uso de UI |
|---|---|
| `analysis.inputs.publication` | Publicación documental exacta utilizada. |
| `analysis.inputs.profile` | Perfil empresarial confirmado y revisión exacta. |
| `analysis.opportunities[]` | Necesidad, hipótesis, segmento, opciones (incluye línea base), riesgos, competencia, referencias. |
| `analysis.prospects[]` | Organización vinculada a una oportunidad, necesidades, roles y próxima validación. |
| `evaluation.assessments` | Evaluación CR-1 indexada por ID de alternativa. |
| `evaluation.comparisons[]` | Comparación de opciones y estado (por ejemplo, inconcluyente). |
| `analysis.validation_sequence[]` | Secuencia cualitativa de pruebas, incertidumbre y efecto sobre decisión. |
| `analysis.validation_tasks[]` | Hipótesis, preguntas, evidencia esperada, aceptación, descarte, permiso y estado. |
| `analysis.human_results[]` | Resultados humanos registrados; vacío no significa refutación. |
| `analysis.strategy.courses[]`, `actions[]`, `recommendation` | Cursos posibles, condiciones, acciones, dependencias y recomendación condicionada. |
| `directory`, `citations` | Proyecciones para resolver nombres y respaldos. |
| `acts`, `active_act_ids`, `visibility` | Actos, alcance y audiencia. No sustituir el control del núcleo. |
| `edicion/manifest.json`, informes originales | Identidad, integridad y documentos. |

Ejemplo real reducido de evaluación de ING-SERV:

```json
{
  "opportunity_id": "OP-ING",
  "option_id": "ING-SERV",
  "axes": {
    "A": {"lower_bound": 8, "upper_bound": 88, "open_weight": 80, "score": null},
    "E": {"lower_bound": 48, "upper_bound": 48, "open_weight": 0, "score": 48},
    "V": {"lower_bound": 28, "upper_bound": 58, "open_weight": 30, "score": null}
  }
}
```

A = atractivo; E = encaje con la empresa; V = viabilidad. **No promediar los tres ejes, no inventar un ranking ni convertirlos en % de éxito.** Un intervalo ancho revela peso de criterios pendientes. El orden de validación se extrae de `validation_sequence`, no de ordenar los puntajes.

## 3. Integración técnica recomendada

### Fase inicial: prototipo y front local

- Usar Angular si es el stack que el equipo ya domina, o el framework habitual. El prototipo HTML es una referencia de UX, no una imposición tecnológica.
- Preparar un fixture real de VI-002 a partir de los JSON. La interfaz debe funcionar sin agente, red, servidor de IA ni base de datos adicional.
- Servir la app y el fixture mediante el servidor local de desarrollo. Un HTML abierto por `file://` no debe depender de `fetch` de archivos vecinos: puede fallar por las restricciones del navegador. El boceto autónomo incorpora sus datos en el propio HTML.
- Crear una capa de acceso a datos (por ejemplo, `MarketRepository` y `CommercialRepository`) que oculte la forma de almacenamiento al componente visual.

### Siguiente fase: conectar el catálogo existente

Responsabilidad compartida con quien mantiene el núcleo Python:

1. Descubrir publicaciones y análisis utilizando el catálogo y las operaciones de consulta/verificación existentes. No buscar «el último ZIP» por fecha de modificación ni asumir las rutas internas de `research/.commercial/`.
2. Resolver publicación, revisión, perfil y audiencia exactos. El análisis puede estar anclado a una edición anterior; nunca mezclarlo silenciosamente con una edición documental más nueva.
3. Verificar los manifiestos y generar una proyección de solo lectura. Validar esquema y versión. Proteger rutas, referencias, archivos internos y audiencia.
4. Indexar por ID tipado y edición; resolver relaciones y referencias de manera consistente. Las vistas pueden calcular conteos descriptivos, no puntuaciones ni inferencias comerciales.
5. Exponer la proyección como JSON estático versionado o mediante una API local de lectura cuando el caso lo requiera. Si hay que compartir con múltiples usuarios, recién entonces diseñar autenticación/autorización y servidor.
6. Conservar el ZIP y los informes por revisión. El adaptador debe entregar el localizador de cada documento únicamente si el archivo existe y el usuario tiene acceso.

**Ejemplo de DTO propuesto (no es un contrato actualmente existente):**

```ts
interface StudioContext {
  schemaVersion: "studio-1";
  marketId: string; 
  publication: {
    editionId: string;
    revisionId: string;
    cutoff: string;
    level: number;
    sufficiency: "partial" | "sufficient" | string;
  };
  commercial?: {
    analysisId: string;
    revisionId: string;
    documentaryEditionId: string;
    profileId: string;
    profileRevisionId: string;
    visibility: "internal" | "external";
  };
}
```

Las colecciones (organizaciones, sedes, personas, vínculos, evidencia, opciones, prospectos, etc.) conservan IDs y referencias. Definir sus DTO después de revisar los esquemas reales del repositorio, no a partir de nombres inventados del boceto.

Métodos lógicos recomendados para el adaptador:

| Método propuesto | Resultado |
|---|---|
| `listMarkets()` | Catálogo de mercados y estado de sus publicaciones/análisis. |
| `getContext(marketId, editionId?, analysisRevisionId?)` | Contexto exacto seleccionable y compatibilidad. |
| `getResearch(context)` | Datos documentales ya verificados. |
| `getCommercial(context)` | Proyección comercial de esa revisión; ausencia explícita si todavía no existe. |
| `getRecord(context, kind, id)` | Ficha con referencias resueltas; error de referencia explícito. |
| `listDocuments(context)` | Entregables y localizadores disponibles. |

No hay obligación de implementar HTTP para el MVP. Si el catálogo es local, un exportador que genere snapshots JSON en una carpeta de lectura puede ser suficiente. No usar una base SQL nueva como fuente de verdad sin una decisión posterior.

## 4. Experiencia y pantallas

La UI debe ser orientada a preguntas empresariales, no a los archivos del repositorio.

| Pantalla | Pregunta que responde | Interacción principal |
|---|---|---|
| Inicio | ¿Qué entendemos de este mercado y qué merece atención? | Selector de mercado/revisión, resumen, decisión pendiente, acceso a investigación/comercial. |
| Panorama | ¿Cómo se organiza el mercado? | Segmentos, indicadores, establecimientos y límites. |
| Directorio | ¿Qué sabemos de una organización concreta? | Búsqueda, filtros y ficha con personas, sedes, sistemas, vínculos y evidencias. |
| Tecnología y procesos | ¿Qué existe, qué se usa y qué no se sabe? | Separar oferta del proveedor, adopción y vigencia. |
| Indicadores | ¿Qué dato cuantitativo podemos utilizar? | Unidad, período, alcance y fuente junto al valor. |
| Oportunidades | ¿Qué podría ofrecer 7iDeas y por qué? | Fichas, modelos, situación actual, comparación CR-1, barreras y competencia. |
| Prospectos | ¿Con qué actores conviene contrastar una hipótesis? | Organización ↔ oportunidad; distinguir rol documentado de inferido. |
| Validación y estrategia | ¿Qué debemos comprobar o decidir después? | Preguntas, aceptación/descarte, permisos, responsables propuestos y dependencias. |
| Grafo | ¿Qué relaciones explican el ecosistema? | Nodo central, vecinos explorables, vínculos tipados y respaldo. |
| Evidencias | ¿De dónde sale esa afirmación? | Evidencia → fuente, alcance, caveat, estado y fecha. |
| Biblioteca | ¿Dónde están los entregables originales? | Vista previa/descarga, revisiones y manifiestos. |

### Flujos prioritarios

**Dirección:** Abrir Salud → leer recomendación → abrir oportunidad de débitos → ver qué falta para avanzar → entrar al plan de validación y decidir si autoriza su ejecución por el canal establecido.

**Comercial:** Buscar Nueva Clínica Chacabuco → abrir ficha → comprobar organización, sede, vínculos y fuentes → abrir prospecto asociado a la oportunidad → consultar hipótesis y prueba pendiente.

**Investigación:** Explorar tecnología → distinguir oferta/adopción documentada/vigencia desconocida → abrir evidencia → consultar fuente y sus limitaciones.

### Identidad y UX

- Diseño empresarial de escritorio, adaptable a móvil, navegación lateral, barra de búsqueda global y panel de ficha que conserva el contexto.
- Paleta propuesta: carbón, blanco, gris claro y rojo 7iDeas; amarillo/ámbar para incertidumbre, verde solo para estados comprobados. El diseño final se acordará con el equipo.
- Gráficos útiles: distribución con denominadores visibles, intervalos CR-1, grafo filtrado por tipo de vínculo; evitar gráficos puramente decorativos.
- Una acción principal clara por pantalla. Datos no disponibles se muestran como tales: no asignar cero, no inventar un valor, no ocultar la limitación.
- Los usuarios no deben memorizar IDs; mantenerlos disponibles como metadato técnico para auditoría.

## 5. Datos reales del piloto de referencia

| Conocimiento documental | Análisis comercial |
|---|---|
| 89 organizaciones; 155 registros de establecimientos; 83 personas; 213 relaciones | 9 oportunidades; 18 alternativas evaluadas con CR-1 (además de 9 líneas base) |
| 327 fuentes; 408 evidencias; 241 registros de métricas; 47 procesos | 27 fichas prospecto-oportunidad corresponden a 18 organizaciones |
| Nivel 1, suficiencia parcial, corte 11/12/2026 | 45 tareas previstas, 17 acciones, 7 cursos, 0 resultados humanos |

La recomendación del piloto es validar primero débitos/conciliación de un convenio. No se aprobó vender, contactar ni invertir. La alternativa de agenda, integración diagnóstica y laboratorio queda condicionada a la prueba correspondiente. Las ocho comparaciones CR-1 disponibles quedaron inconcluyentes.

## 6. Seguridad, integridad y evolución

- Aplicación inicial interna y de solo lectura; no distribuir el prototipo con datos comerciales de 7iDeas a terceros.
- No escribir en publicaciones, sellos o manifiestos ni editar perfil o análisis desde el UI.
- No exponer contenido interno por defecto a un usuario externo. Ante futura distribución, usar el mecanismo de proyección y autorización existente. Ocultar componentes en HTML no es control de acceso: no incluir los datos restringidos en el payload.
- Tratar URLs, HTML, Markdown y textos de fuentes como datos no confiables; sanitizar, escapar y restringir rutas/URLs. Los documentos conservan sus vínculos y no se ejecuta contenido arbitrario.
- Revisiones inmutables, selección explícita, estados incompatibles visibles, fallos de esquema/integridad bloqueantes.
- Habilitar la edición de validaciones, autorización de acciones o ejecución de Skills solo en una iteración posterior, usando los contratos y mecanismos del núcleo. No gestionar permisos como simples toggles del frontend.

## 7. Entrega y criterios de aceptación del MVP

| Etapa | Entrega |
|---|---|
| 1. Diseño | Aprobar navegación, jerarquía, ficha de organización y ficha de oportunidad. |
| 2. Front con fixture | Demostrar recorrido completo en VI-002 sin Codex activo, sin deformar resultados. |
| 3. Adaptador local | Consumir catálogo verificado, cargar selección exacta de publicaciones, análisis y perfiles. |
| 4. Prueba funcional | Segundo mercado/publicación (cuando esté disponible), estados sin análisis o con revisión incompatible, permisos, integridad, UI desktop/móvil. |

Para aceptar el MVP:

- Seleccionar un mercado y distinguir documental, comercial y validación humana sin recorrer carpetas.
- Buscar «Lamansys» o «Chacabuco» y acceder a la ficha real y sus fuentes; regresar sin perder el filtro.
- Desde la oportunidad OP-ING, llegar a las alternativas y reproducir los tres intervalos CR-1 exactos y la incertidumbre.
- Desde una afirmación, llegar a evidencia, fuente, período y alcance; ninguna referencia ausente se muestra como verificada.
- Navegar una organización a su grafo y a los prospectos relacionados; no confundir sedes con organizaciones ni prospectos con ventas.
- Mostrar 0 resultados humanos, 45 tareas pendientes y ausencia de permisos de actuación sin inventar progreso.
- Apertura de originales, control de identidad, esquema desconocido o manifiesto inválido: error explícito.
- Agregar una nueva publicación mediante el mecanismo de exportación/adapter sin modificar componentes de pantalla; no hardcodear VI-002 en el producto final.
- Validación de navegador (desktop y móvil), teclado, foco, contraste, estados vacíos, errores, performance y rutas. Comparar conteos e IDs con fuentes.

**Fuera de alcance del MVP:** CRM, pipeline de ventas, chat con IA, sistema de usuarios cloud, nueva base de datos de conocimiento, generación directa de investigaciones, escritura comercial y publicación a GitHub.

## 8. Qué entregar al desarrollador ahora

1. Este documento.
2. `Vertical_Intelligence_Studio_Prototipo.html` (abrir en el navegador; datos embebidos; navegación, búsqueda, fichas, gráficos y copias Markdown).
3. Los dos ZIP reales y el acta de cierre interno que ya tiene el proyecto.
4. Acceso de lectura al repositorio original o a una copia de distribución, cuando lo autorice el responsable, para revisar schemas, verificadores y catálogo; no necesita publicar en GitHub para comenzar el boceto.

**Nota del prototipo:** contiene la proyección de los documentos suministrados, no consulta el catálogo activo, no selecciona otros mercados ni revisiones en vivo y no provee una API. No es una implementación de producción. Se comprobó la ejecución de los generadores de las 11 vistas, 1.979 registros, 27 fichas de alternativas incluidas las líneas base y los grafos de las 89 organizaciones mediante JavaScript; no se pudo ejecutar una prueba visual del navegador porque el binario Chromium no está instalado en el entorno de elaboración.
