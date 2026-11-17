# LexiSoar 0.9 · Respaldos combinables, carga diferida y solicitud GPT

Fecha: 16/11/2026 (America/Lima). Código local, sin commit, push ni despliegue. La aceptación humana y comprobación publicada siguen pendientes.

## GPT: solicitud recibida; acceso no concedido todavía

La solicitud se completó en el formulario oficial con los datos reales autorizados por el usuario. Se seleccionó inicio de sesión y uso del plan para solicitudes de IA. El sitio confirmó la recepción el 16/11/2026; no mostró un identificador de solicitud. No se guardaron datos personales del formulario en el repositorio. La confirmación de recepción no es aprobación ni fija un plazo utilizable.

LexiSoar conserva Google como identidad del alumno y solicita ChatGPT como conexión opcional. Se mantiene bloqueada la integración web hasta recibir acceso y requisitos oficiales. No se copian tokens locales, no se activa una API de pago y no se cambia la conexión local. Tras la respuesta oficial habrá que concretar credenciales, callback, cifrado persistente, renovación, desconexión, modelos, límites y pruebas reales.

Fuentes: [formulario](https://openai.com/form/sign-in-with-chatgpt-interest/), [acceso/client ID](https://developers.openai.com/siwc/request-client-id), [uso del plan](https://developers.openai.com/siwc/token-sharing-open-source). El formulario enviado mediante la skill/plugin computer-use es una actuación externa real; el tutor en pruebas continúa simulado.

## Respaldos: revisión antes de combinar

Settings permite seleccionar un respaldo JSON v2 (máximo 3 MB), revisar cantidades y detalles, descargar el estado actual, confirmar o cancelar. La importación ya no exige una cuenta vacía. Las grabaciones, credenciales y evaluaciones verificadas no se restauran desde el archivo.

- `POST /api/backup/preview`: recibe el respaldo; valida en SQLite temporal y devuelve hash del archivo, revisión opaca del estado actual y resumen. No modifica el espacio del alumno.
- `POST /api/backup/import`: recibe `{backup, hash, revision}`; vuelve a validar y exige que coincidan archivo y revisión. Una modificación concurrente produce 409 y requiere otra vista previa. También se conserva el compare-and-swap PostgreSQL existente.
- Los IDs nuevos se incorporan; los equivalentes se cuentan como duplicados; ante contenido distinto se conserva el actual y se informa. La comparación ignora marcas derivadas de importación/corrección, sin convertir resultados importados en evidencia verificada.
- Stories se combina como unidad: recorrido, respuestas y feedback. Un conflicto omite la unidad completa. Se comprueban referencias y propietarios; una identidad reservada por otra cuenta local se rechaza sin cambios.
- Vocabulary y Grammar conservan palabras, selección y tarjetas actuales. Se añaden sesiones nuevas compatibles y se omiten dependencias de elementos conflictivos. No se recalcula FSRS de tarjetas existentes a partir de revisiones importadas.
- La unión se confirma atómicamente. Repetir un archivo, incluso después de importar otros, no duplica elementos. No hay migración remota ni nuevas tablas.
- Los archivos seleccionados para preview/import no se guardan en la caché local de peticiones pendientes. Permanecen en memoria durante la confirmación.

Las cantidades son registros de distintos tipos (sesiones, respuestas, palabras, tarjetas), no número de ejercicios. Las evaluaciones importadas se omiten y se explican en el resumen.

## Carga inicial

El catálogo completo de capítulos se solicita al entrar en Stories, no al abrir Home. Stories, ChapterPlayer, Practice y Progress pasan a importación dinámica, junto con Vocabulary y Grammar ya separados. Un estado accesible anuncia la carga; un fallo ofrece recargar o volver a Home. Se mantienen las familias y estilos de fuentes locales, usando solo sus subconjuntos latinos. No se precargan todas las secciones ni se hacen llamadas IA.

Línea base medida antes de estos cambios: entrada de 558.814 bytes, 177.641 bytes gzip. Resultado final de compilación: 81.572 bytes gzip (54,1 % menos). `scripts/check-loading.mjs` suma entrada e imports estáticos del manifest, excluye dinámicos y exige al menos 30 % de reducción. El detalle se genera en `output/verification/v09-bundle.json`.

Las mediciones de navegador usan un contexto nuevo y servidor local sin limitación de red; `v09-loading-desktop.json` y `v09-loading-mobile.json` registran recursos y tiempos. No existe una medición previa comparable de latencia ni datos de producción, por lo que no se atribuye una mejora porcentual de tiempo de apertura.

## Verificación y límites

Resultados automáticos: 119 pruebas Vitest, 80 recorridos Playwright (escritorio y móvil), seis regresiones Node y build con TypeScript/ESM aprobados: 205 casos distintos. Tras habilitar el selector de archivo mediante teclado se repitieron los diez casos de respaldo/carga; las repeticiones no incrementan ese total. Casos nuevos: cancelación, archivo inválido/grande, preview sin escritura, combinación con progreso, duplicados entre archivos, conflictos y dependencias, identidad de otra cuenta, metadatos de exportación real, revisión desactualizada, preservación de FSRS y fallo de descarga diferida.

Se repiten las regresiones de las cuatro áreas, progreso y login en escritorio/móvil, temas, recuperación y ESM. Transporte Supabase, GPT y micrófono automatizados son simulados. No se modificó ningún dato real de producción ni se ejecutaron migraciones. El servidor personal 4180 no se inició ni detuvo.

Para revertir código, usar la versión anterior. No hay que revertir esquema. Los datos importados ya confirmados son una unión persistente; exportar antes de importar permite conservar evidencia del estado previo y no existe un botón de deshacer importaciones.
