# LexiSoar: auditoría de orientación y decisiones 0.8

Fecha: 16/11/2026 (America/Lima). Base: código 0.7 y capturas existentes; dos amigos reportaron desorientación, sin registro de tareas/tiempos. No se inventa una línea base cuantitativa. Esta evaluación experta identifica hipótesis; no es un ensayo con usuarios ni una certificación de accesibilidad.

## Hallazgos y respuesta

| Hallazgo verificado | Impacto esperado | Respuesta 0.8 |
|---|---|---|
| Home: cuatro opciones equivalentes y pendientes bajo el catálogo | No saber dónde empezar | Siguiente acción por reglas, antes de la exploración |
| Stories ausente de navegación principal; móvil usa perfil para aprender | No encontrar áreas | Stories en escritorio; Home/Explore/Progress en móvil; cuenta separada |
| Títulos metafóricos en controles | Interpretar antes de actuar | Nombres de área y tareas literales; personalidad en contenido y acabado |
| Revisar destaca sobre continuar en Stories | Repetición accidental o interrupción | Continuar a la habilidad siguiente es principal |
| Practice no ofrece siguiente actividad | Callejón sin salida tras guardar | Siguiente tarea de la habilidad, selección alternativa y reintento |
| Vocabulary vacío comienza con entrenamiento deshabilitado | Bloqueo aparente | Elegir palabras primero; acceso directo al entrenamiento tras añadir |
| Navegación replaceState sin popstate | Atrás/Adelante no recorren la app | Destinos centralizados, historial real y restauración de ubicación |
| Home Resume/Review abrían secciones genéricas | Tener que buscar de nuevo | Abrir sesión, pestaña o tema exactos |

## Decisiones confirmadas por el usuario

Inicio guiado con exploración libre. Diversión mediante retos y progreso. Se conservan violeta, logo, claro/oscuro, inglés integral y las cuatro áreas independientes. No se añaden rachas, puntos, recompensas coleccionables, contenido ni nuevos servicios de IA.

Las sugerencias son deterministas: sesión pendiente más reciente entre Stories, Vocabulary y Grammar; después repaso de palabras y gramática; después habilidad menos practicada con desempate Reading/Listening/Speaking/Writing. Una cuenta sin evidencia comienza con una actividad corta de Reading existente. Se explica el motivo; no se presenta como diagnóstico, nivel ni recomendación de IA. Ante fallo de datos se ofrece reintentar y explorar, sin mostrar cero como si se hubiera comprobado.

Las ayudas se recuerdan por propietario y navegador, con clave de versión de UI. Se pueden reabrir; no contienen respuestas ni credenciales. Los datos de aprendizaje siguen usando sus APIs y almacenamiento actuales. Practice mantiene la respuesta sin enviar en memoria y exige confirmación antes de descartarla; no se anuncia como borrador persistido.

## Fundamento y límites

- [W3C: instrucciones por pasos](https://www.w3.org/WAI/WCAG2/supplemental/patterns/o4p07-step-instructions/): instrucciones específicas junto a la acción. Es orientación complementaria, no prueba de conformidad WCAG.
- [NN/g: reconocimiento en la interfaz](https://www.nngroup.com/articles/recognition-and-recall/): hacer visibles opciones y contexto; el esfuerzo de recuperación pertenece al ejercicio, no a encontrar controles.
- [NN/g: ayuda contextual](https://www.nngroup.com/articles/onboarding-tutorials/): asistencia al realizar la tarea, en lugar de exigir memorizar un tutorial.
- [NN/g: divulgación progresiva](https://www.nngroup.com/articles/progressive-disclosure/): mantener opciones avanzadas disponibles sin competir con la primera acción.
- [Ryan, Rigby y Przybylski (2006)](https://selfdeterminationtheory.org/SDT/documents/2006_RyanRigbyPrzybylski_MandE.pdf): autonomía y competencia percibida asociadas con disfrute en videojuegos. Su transferencia a LexiSoar es una hipótesis de diseño.
- [Sailer y Homner (2020)](https://link.springer.com/article/10.1007/s10648-019-09498-w): resultados agregados de gamificación varían por contexto; no justifican afirmar eficacia en esta aplicación.
- [W3C: navegación consistente](https://www.w3.org/WAI/WCAG22/Understanding/consistent-navigation.html) y [tamaño de objetivos](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum): revisión de orden, foco y acceso táctil. Los objetivos principales conservan al menos 44 px de alto; no se certifica automáticamente toda la interfaz.

## Validación pendiente

Aplicar el [guion](02-guion-de-pruebas.md) a la referencia 0.7 y a 0.8 con participantes nuevos. Conservar resultados por versión, dispositivo y tarea. Automatización verifica comportamiento; comprensión y disfrute requieren personas. Los reportes de los dos amigos son evidencia cualitativa inicial, no medidas de éxito. No contactar participantes automáticamente ni grabarlos sin consentimiento.

Verificación adicional de legibilidad: el gris secundario previo alcanzaba 4.20:1 sobre papel y 3.91:1 sobre la superficie suave. En 0.8 se oscurece a #696b7e para superar 4.5:1 en las tres superficies claras verificadas. No se modifica el violeta ni se deduce de ello conformidad completa con WCAG.
