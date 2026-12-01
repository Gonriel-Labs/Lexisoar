# LexiSoar · English in motion

LexiSoar es una aplicación de práctica de inglés con edición local y beta web. La interfaz está en inglés. La [beta de LexiSoar](https://lexisoar.vercel.app) usa inicio de sesión con Google. Consulta la guía de despliegue para alternar entre acceso por invitación y registro abierto.

## Qué puedes practicar

- **Learning Levels** ofrece seis rutas elegibles de A1 a C2, con dos unidades por nivel. Cada unidad combina Reading, Listening, Speaking, Writing, Vocabulary y Grammar. Puedes cambiar de nivel y retomar el trabajo guardado.
- **Stories** reúne diez historias. Puedes pausar y continuar una historia, empezar un recorrido nuevo y recuperar los anteriores desde **Previous runs**.
- **Practice** ofrece 60 actividades con títulos específicos en doce formatos. **Vocabulary** y **Grammar** también se pueden usar de forma independiente.
- **Progress** muestra la actividad completada. Los niveles orientan la práctica y el contenido está pendiente de revisión pedagógica.
- **Settings** permite exportar el progreso en JSON y previsualizar su restauración. El JSON excluye las grabaciones y las credenciales.

## Ejecutar en local

Usa Node.js 24 y ejecuta desde la raíz del repositorio:

```powershell
npm ci
npm run build
npm start
```

Abre [LexiSoar local](http://127.0.0.1:4180). En Windows también puedes usar `Start LexiSoar.cmd` después de instalar las dependencias. Para desarrollo con recarga automática, ejecuta `npm run dev` y abre [Vite](http://127.0.0.1:5173).

```powershell
npm run build
npm test
npm run test:e2e
```

## Tutor opcional en la beta web

Guarda una respuesta de **Writing** o una transcripción de **Speaking**, autoriza el envío del texto y pulsa **Get feedback**. El tutor devuelve una fortaleza, un foco de mejora, un ejemplo y una acción para reintentar. Speaking analiza la transcripción. Si el tutor falla o alcanza su cuota, la respuesta guardada y la autoevaluación siguen disponibles.

El piloto usa Groq con la clave de LexiSoar en el servidor y requiere una invitación activa, incluso con el registro abierto. El usuario entra con Google y utiliza el tutor con la cuota del piloto. Para habilitarlo en un entorno propio, aplica la migración de cuota en Supabase y configura `GROQ_API_KEY` y `LEXISOAR_GROQ_ENABLED` exclusivamente en el servidor. Revisa `APP_ORIGIN` para ese entorno. Los límites configurados son 2 solicitudes por alumno al día, 60 globales por día UTC y 3 globales por minuto.

El progreso local se guarda en `.local`. La beta web usa Vercel y Supabase para autenticación y datos por cuenta. Las grabaciones autorizadas pueden guardarse en Storage privado. Protege el entorno del servidor y las copias locales.

## Documentación

- [Despliegue web](docs/despliegue-web.md)
- [Expediente académico e historial](docs/academico/00-indice-y-estado.md)
- [Cambios de la versión 0.9](docs/academico/17-incremento-0.9.md)
- [Auditoría y decisiones de usabilidad](docs/usabilidad/01-auditoria-y-decisiones.md)
