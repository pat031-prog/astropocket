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

