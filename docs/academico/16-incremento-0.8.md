# LexiSoar 0.8 · Orientación, retos y continuidad

Fecha: 16/11/2026 (America/Lima). Incremento local preparado para revisión, sin push ni despliegue automático. Se conserva el hito documental del 1/12 y la entrega académica provisional del 4/12/2026. La eficacia pedagógica, usabilidad y diversión no se declaran demostradas por código o automatización.

## Problema y decisiones

Dos personas reportaron no comprender cómo orientarse o avanzar. La inspección de código y capturas encontró opciones equivalentes en Home, navegación móvil escondida en perfil, inconsistencias de nombres, enlaces que abrían secciones genéricas y ausencia de una siguiente tarea clara en Practice. No hay medidas previas de éxito/tiempo; no se inventan.

El usuario eligió un inicio guiado con exploración libre, y diversión mediante retos y progreso. Se conservan violeta, logo, inglés integral, temas y las cuatro áreas independientes. [Auditoría, referencias y límites](../usabilidad/01-auditoria-y-decisiones.md). [Guion de validación humana](../usabilidad/02-guion-de-pruebas.md). Referencia reproducible anterior: commit `c34e885`; se conserva en Git sin alterar retrospectivamente su evidencia.

## Entregables implementados

- Home prioriza el recorrido pendiente actualizado más recientemente entre historias, palabras y gramática, después repasos disponibles y después una habilidad menos practicada. Una cuenta nueva recibe una tarea corta de Reading existente. Se indica el motivo, sin atribuir diagnóstico o IA. Las cuatro áreas siguen visibles.
- Navegación principal con Stories en escritorio. Móvil/tablet: Home, Explore y Progress, separados de la cuenta. Explore presenta las cuatro áreas con descripciones literales. Durante talleres se conserva la salida explícita.
- Destinos centralizados de sección, pestaña, tema, actividad y sesión; URL e historial real con Atrás/Adelante. Los accesos Resume abren el recorrido exacto y las pestañas de repaso no requieren buscarlas otra vez. Se conservan enlaces antiguos.
- Ayudas junto a cada formato, descartables por propietario/dispositivo y recuperables; instrucciones literales, pasos de voz e indicaciones para completar controles deshabilitados. La selección de tamaño de Vocabulary pasa a detalles. Se ajusta únicamente el gris de texto secundario en modo claro; una comprobación de contraste contra papel, blanco y superficie suave exige al menos 4.5:1. El violeta y el tema oscuro se conservan.
- Vocabulary sin selección indica elegir palabras primero; el catálogo permite pasar a entrenar lo seleccionado. Grammar muestra cómo elegir tema y qué hacer cuando aún no hay repaso.
- Stories hace principal continuar a la siguiente habilidad y secundario reintentar. Practice ofrece siguiente tarea de la habilidad, otra habilidad o terminar, conservando respuestas e IDs.
- Antes de cambiar de destino, las sesiones persistentes guardan/pausan mediante sus APIs; Practice y edición de palabras solicitan confirmación si hay trabajo no enviado. No se presenta la memoria del formulario de Practice como persistencia.

## Interfaces, datos y compatibilidad

`Destination` representa página y referencias opcionales a actividad, sesión, tema y pestaña. El proveedor de navegación comparte un guard de salida con prioridad para captura/guardado del ejercicio activo. El historial conserva posición; al cambiar de pantalla se orientan título/foco. Las URLs antiguas study/practice/view/topic siguen válidas; session/tab agregan destinos precisos para Vocabulary/Grammar.

No se crean endpoints, migraciones, tablas, analítica externa ni proveedores de IA. Se reutilizan catálogo, eventos, sesiones y resúmenes existentes, siempre bajo la identidad ya verificada. No se modifican criterios de corrección, FSRS, evidencias, datos antiguos ni autenticación. Las ayudas usan claves locales por propietario y versión de UI; no incluyen respuestas ni credenciales.

## Trazabilidad

| Requisito | Evidencia técnica | Aceptación humana |
|---|---|---|
| OR-01 empezar sin explorar todo | Reglas de sugerencia y ruta Reading de cuenta nueva | Localizar inicio en 30 s |
| OR-02 orientarse en todas las áreas | Navegación, enlaces y móvil/tablet | Identificar dónde ir sin ayuda |
| OR-03 avanzar tras responder | Acción siguiente y destino explícito | Continuar sin instrucciones del facilitador |
| OR-04 retomar y salir | URL de sesión, reload, guardado/confirmación y Back | Recuperar el trabajo correcto |
| OR-05 primeras palabras y tema | Estado vacío accionable y entrenamiento libre | Añadir palabras y practicar un tema |
| OR-06 conservar independencia y datos | Regresiones del catálogo, FSRS, progreso y cuentas | Usar cualquier área sin historias ni GPT |

## Verificación

Resultados automáticos del 16/11/2026: 110 pruebas Vitest, 70 pruebas Playwright entre escritorio y móvil, y 6 regresiones Node aprobadas (186 casos distintos). `npm run build` aprobó TypeScript, compatibilidad nativa ESM de Node y compilación Vite. Tras ajustar el contraste se repitieron los recorridos de inicio y login en ambos dispositivos; estas repeticiones no aumentan el total de casos. Las pruebas cubren reglas, enlaces, primera tarea sin IA, elección libre, destinos de repaso, atrás/adelante, recarga, confirmación de trabajo no enviado, estados vacíos, interrupciones y regresiones de todas las áreas. Micrófono/GPT/Storage de pruebas usan fixtures o servicios simulados; no se presentan como uso real en producción. Las capturas locales se encuentran en `output/verification/v08-home-desktop.png` y `output/verification/v08-home-mobile.png`. Vite mantiene un aviso de tamaño del bundle principal, sin impedir la compilación.

Los resultados con participantes están pendientes. El guion define tareas neutrales, éxito sin ayuda, primer clic, tiempo para empezar, desvíos, bloqueos y facilidad 1–7. Meta inicial del proyecto: 4/5 completan cada tarea crítica sin ayuda, ninguna persona atrapada y 4/5 identifican el inicio en 30 s; no equivale a una garantía estadística. La línea base y la repetición se registrarán por versión y dispositivo, sin fabricar fechas o resultados.

## Publicación y reversión

El usuario realiza commit/push. Después se comprueba el dominio desplegado con invitado y se realiza la observación humana. No hace falta cambiar Google, Supabase ni variables por este incremento. Para revertir, desplegar el commit anterior: no hay migración ni datos de aprendizaje que deshacer. Las preferencias locales de ayuda 0.8 son inocuas para 0.7.

Pendientes externos: prueba humana, recorrido en producción de este incremento, accesibilidad formal y autorización GPT remota existente. La revisión editorial del contenido se mantiene pendiente; no se añadieron nuevos ejercicios.
