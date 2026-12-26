# AstroPocket en Vercel

El proyecto `astropocket` de DeepInfra se publica en el equipo `patricio-nuevos`. La revisión anterior pertenece a otro equipo. El [código AGPL-3.0 o posterior](https://github.com/pat031-prog/astropocket) es accesible desde la app.

## Construcción

Vite / Node.js 22 o posterior. Ejecutar `npm ci` y `npm run build`; salida `dist`. El install omite descargas opcionales CUDA; la función incluye el runtime CPU Linux x64. Los pesos públicos de Kokoro se descargan en la primera síntesis y se reutilizan en memoria cuando la instancia sigue activa.

El handler Node `api/index.ts` atiende `/api/*`, máximo 300 segundos, con datos locales de Swiss Ephemeris y GeoNames incluidos. No se descarga un modelo de voz en el navegador.

## Credenciales

No configurar una `DEEPINFRA_API_KEY` compartida. Cada navegador aporta la suya. El handler público ignora claves del dueño y deshabilita la escritura de configuración. Kimi K3.1 Pro es el modelo inicial; el visitante puede elegir GLM 5.3 o DeepSeek V4.1 Flash desde la entrada o desde Conexión IA. El servidor valida la selección contra una lista explícita y no acepta modelos arbitrarios.

Recordar la clave usa AES-GCM y una clave no exportable en IndexedDB. Se puede desconectar y olvidar desde Conexión IA. No hay cuentas ni sincronización.

`.vercelignore` excluye `.env*`, `artifacts`, pruebas, la exploración anterior y descargas ZIP/TXT. El atlas JSON y los datos Swiss se incluyen sólo en la función. No se publican cartas personales.

## Verificación de una publicación

1. Abrir sin clave y comprobar la puerta de entrada.
2. Rechazar una clave inválida; conectar una válida y recargar con Recordar activado.
3. Pedir una búsqueda anual: debe entregar la lectura después de consultar el motor, en el mismo turno.
4. Calcular un nacimiento de prueba y comprobar doce casas cuando la hora es conocida.
5. Escuchar, pausar, reanudar y detener. Río utiliza el saldo de DeepInfra del visitante. Dora y Alex preparan Kokoro en la primera escucha.
6. Probar los cuatro temas en claro y oscuro, los seis personajes, modo sólo Nova y pantalla pequeña.
7. Confirmar `/api/status` en modo demo, sin clave compartida, y acceso al código AGPL.

Evidencia en `VERIFICACION.md`. Las pruebas automáticas no hacen llamadas pagas.

## Avisos diarios de Nova

Vinculá un almacén **Blob privado** a producción con `BLOB_READ_WRITE_TOKEN`. Generá un par VAPID persistente con `web-push.generateVAPIDKeys()` y guardá `PUSH_VAPID_PUBLIC`, `PUSH_VAPID_PRIVATE` y un `CRON_SECRET` aleatorio de al menos 32 bytes en Vercel. No uses variables `VITE_*`. Actualizá el contacto HTTPS de VAPID si cambia el sitio. Rotar el par requiere volver a suscribir los navegadores.

El cron llama a `/api/push/daily` a las 12 UTC con autorización Bearer, con la tolerancia horaria del plan Hobby. El intervalo calculado es de 9 a 9 ART. Se envía a lo sumo un resumen diario por suscripción, además de las pruebas manuales. Entre los contactos exactos de Marte a Plutón con Sol o Luna natales se prioriza el planeta más lento por orden orbital, excluyendo sextiles. En su ausencia se evalúan lunas nuevas o llenas y cambios de dirección o signo, exceptuando la Luna para estos últimos. Sin un evento ni misión habilitada se omite el aviso. La entrega depende del dispositivo, su conexión y sus permisos.

El almacén privado contiene la suscripción Web Push, preferencias, fecha del último envío, foco del aviso y opcionalmente dos longitudes natales. Eliminar la app o revocar permisos en el sistema no equivale a borrarlo de inmediato. Usá Desactivar antes de desinstalar. Los envíos con respuesta 404 o 410 depuran suscripciones vencidas. El worker no guarda chats ni intercepta solicitudes. La clave de DeepInfra es independiente y no se usa para programar ni recibir avisos.
