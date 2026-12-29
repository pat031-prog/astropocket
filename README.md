# AstroPocket

[Abrir la demo de AstroPocket](https://astropocket-nu.vercel.app)

## Sólo Nova y Lecturas

Al entrar, tu compañero te espera en su paisaje. Tocá al personaje y elegí **Charlar**, **Jugar** o **Misión de hoy**. El doble toque abre la charla directamente. También podés volver al paisaje desde la cabecera, sin perder la conversación.

En **Lecturas** podés explorar el cielo de hoy, el Sol y la Luna natales, el regente del Ascendente en signos enteros y el ciclo lunar. El regente necesita una hora de nacimiento confirmada. Las lecturas se calculan sin gastar saldo de IA. Podés preparar una pregunta y editarla antes de enviarla. Las otras pestañas reúnen la misión, los vínculos y los avisos.

- **Misión** usa la carta activa y detecta temas por palabras clave en tus últimos ocho mensajes de la conversación actual. Podés elegir otro tema. Con tu carta se prioriza un aspecto de hasta 3° de orbe según la pregunta, la tradición, las casas disponibles, la fase y el compañero. La carta de ejemplo solo activa el cielo general. El primer salto fija la lectura hasta reiniciar la partida o cambiar de día.
- **Sólo Nova** muestra la evolución de cada compañero. Cada uno suma una victoria diaria y cambia de forma con 1, 3 y 7 días ganados. Tus insignias anteriores cuentan. La partida, las victorias y tu balance se guardan en el navegador. Retomar prepara un borrador editable. El balance viaja al chat cuando enviás ese texto.
- **Fechas para volver a mirar** destaca hasta tres contactos calculados en toda la ventana de búsqueda y agrupa pasadas sobre el mismo ángulo. Tocá una fecha para verla en Cielo. El listado cronológico sigue limitado a 100 eventos. Las preguntas de interpretación son propuestas simbólicas, sin certeza sobre hechos futuros.
- **Vínculos** permite compartir un pase por QR, código o enlace. El pase incluye el personaje, si la carta es de ejemplo y cinco posiciones redondeadas. Es información personal que podría permitir inferir la fecha de nacimiento. El enlace es legible por quien lo recibe y puede reenviarse. Cada participante guarda la copia que acepta. Quitarla de un equipo sólo quita esa copia.
- **Buscar fechas en común** muestra hasta tres días distintos de los próximos 30. El cálculo busca contactos del Sol, la Luna, Mercurio, Venus o Marte con esos mismos cinco puntos de tu carta y compara las longitudes obtenidas con el otro pase en tu navegador. Los dibujos de las misiones son originales y decorativos.
- **Avisos de Nova** permite activar el resumen push de la misión y los tránsitos de las próximas 24 horas. En iPhone con iOS 16.4 o posterior, agregá la página a Inicio desde Safari, abrí el ícono y elegí Lecturas → Avisos → Activar avisos. Para recibir contactos personales autorizá el uso de las longitudes del Sol y la Luna. Podés enviar una prueba o desactivar y borrar la suscripción en esa misma pantalla.
- **Mi agenda** permite elegir el instante, 15 minutos, una hora o un día antes. Los avisos locales aparecen con la consola abierta o al volver. Para usar el calendario externo descargá el archivo .ics e importalo. Comprobá su zona horaria y alerta. El calendario conserva una copia independiente.

[Comparativa de aplicaciones, decisiones de diseño y repositorios integrados](CLUB-ORBITAL.md)

Al entrar por primera vez, elegí tu modelo de DeepInfra e ingresá tu clave. La guía te acompaña para crear tu carta y empezar a conversar. Si venís de otro dominio, los datos locales no se transfieren automáticamente.

Consola personal de astrología con Nova / UNIT-09. Retoma la identidad de la v9.6: terminal violeta y cian, carta natal, instrumental del cielo y el robot original como compañero.

## Ejecutar en esta PC

Requiere Node.js 22 o posterior.

```powershell
npm install
npm run dev
```

Abrir http://127.0.0.1:4173/. También se puede usar `Iniciar AstroPocket.cmd`.

Para ejecutar el build sin el servidor de desarrollo:

```powershell
npm run build
npm start
```

El servidor escucha únicamente en esta PC. `PORT` permite cambiar el puerto de `npm start`.

## Conexión con DeepInfra

La demo pide la clave de **DeepInfra** y permite elegir el modelo antes de entrar. **Recordar en este navegador** conserva una copia cifrada con AES-GCM en un almacén IndexedDB separado, con una clave de cifrado no exportable. Recuerda también el modelo. La credencial activa viaja en la cabecera de cada consulta y no se incluye en el historial ni en el build. **Menú → Conexión de IA → Desconectar y olvidar** elimina el recuerdo. Es almacenamiento del mismo origen, no una cuenta ni una protección frente a código malicioso ejecutado en ese origen. Las claves antiguas de Anthropic quedan en una bóveda distinta y no se recuperan ni envían a DeepInfra.

Modelos elegidos del catálogo público el 22/12/2026, todos con llamadas a herramientas y streaming:

| Modelo | Uso propuesto | Entrada / salida por millón de tokens, US$ |
| --- | --- | --- |
| [Kimi K3.1 Pro](https://deepinfra.com/moonshotai/Kimi-K3.1-Pro) | Principal; lecturas con contexto | 1,90 / 9,50 |
| [GLM 5.3](https://deepinfra.com/zai-org/GLM-5.3) | Equilibrio entre análisis y costo | 0,563 / 2,50 |
| [DeepSeek V4.1 Flash 1214](https://deepinfra.com/deepseek-ai/DeepSeek-V4.1-Flash-1214) | Conversación y exploración económica | 0,098 / 0,294 |

Son tarifas de referencia, sujetas a cambios y promociones; los enlaces llevan a la tarifa actual. La selección es una recomendación de producto, no un benchmark de calidad astrológica. **Conexión IA** permite cambiar el modelo sin volver a pegar la clave y sin perder carta ni historial. No hay cambios automáticos a un modelo más caro.

En esta PC se puede configurar `DEEPINFRA_API_KEY` y un `DEEPINFRA_MODEL` de esa lista en `.env.local`, usando `.env.example` como guía. La conexión local es opcional. En Vercel esa opción no existe y la API exige la clave del visitante, aunque el entorno tenga una clave del dueño. El servidor no persiste las claves de IA de los visitantes. El proveedor oficial `@ai-sdk/deepinfra` conecta directamente con DeepInfra.

Las posiciones y las búsquedas manuales funcionan sin IA. La conversación envía los mensajes recientes, el nombre del perfil y las posiciones natales a DeepInfra. Usa el saldo de esa cuenta. La app no requiere una API de Astro-Seek.

## Usar la consola

- **Paisajes de Nova**. Los cuatro mundos siguen la hora del dispositivo. La luz cambia gradualmente de 05 a 08 y de 17 a 20, sin consultar tu ubicación. La consola mantiene el modo claro u oscuro que elegiste. El modo tranquilo reduce las animaciones.
- **Tocá el paisaje** para ver una reacción de tu compañero. Tocá la Luna para leer su fase, signo y luz aproximada, ver qué tránsito inspira la escena y preparar una pregunta. La luz lunar se estima con la diferencia de longitudes de la Luna y el Sol de Swiss Ephemeris. El dibujo mantiene una orientación fija. Los horarios de las próximas fases se calculan por separado. Aunque el visor esté en otra fecha, el paisaje sigue mostrando el cielo actual.
- **Efectos del cielo**. Con tu carta se prioriza un tránsito a un punto natal dentro de 3° de orbe, primero el del planeta del compañero y después el más cercano. Con la carta de ejemplo o sin contactos personales cercanos, se usan aspectos entre los planetas del cielo actual. Los trígonos y sextiles inspiran auroras, las cuadraturas y oposiciones dejan estrellas fugaces y las conjunciones dibujan anillos. Son recursos visuales del juego.
- **Preguntarle a tu compañero**. El acceso junto a la bienvenida muestra la posición de su planeta en la fecha del visor. Al tocarlo se prepara una pregunta editable. Se envía únicamente al pulsar Enviar.
- Las capas PNG originales de `public/worlds` se regeneran con `node scripts/paint-worlds.mjs` desde la raíz del proyecto. No hace falta instalar un editor gráfico.

- **Lectura helenística** trabaja con casas de signo entero, regencias tradicionales y secta diurna o nocturna. En Carta → Claves podés consultar los lotes de Fortuna y Espíritu cuando hay hora conocida y la secta está definida. Si tu carta guardada es anterior a esta versión, revisá y recalculá el nacimiento para obtener la secta.
- **Cielo** muestra las próximas fases principales de la Luna. La búsqueda de tránsitos distingue contactos que se acercan o se separan, cambios de signo y estaciones.
- **Chat, Carta y Cielo** se abren de a uno. Al volver al chat se conservan el borrador y la lectura. Si elegiste una fecha, la vas a ver arriba del chat junto a **Volver a hoy**.
- **Menú** reúne la lente interpretativa, los temas, el sonido, la voz y la conexión. Desde el chat también podés buscar mensajes, volver a la última pregunta, abrir la guía ilustrada o exportar la charla.
- **Menú → Marcadas** recupera las lecturas que guardaste con la estrella en esta conversación. Si hay contactos calculados, la marca destaca el último que pasó o el primero que viene. Al tocar **Contarle qué pasó** o **Preparar la charla** se agrega un borrador editable. Sólo se consulta al modelo cuando lo enviás.

- **Carta** permite conservar las posiciones heredadas o calcular una carta con fecha, hora y ciudad de nacimiento. Incluye búsqueda local de ciudades, cambios históricos de zona horaria, Placidus/signos enteros/casas iguales, rueda ampliada y tabla de posiciones. Si no se conoce la hora, no se generan Ascendente ni casas.
- **Nuevo chat** archiva la conversación anterior en este navegador. **Retomar chat** permite recuperarla mientras el chat nuevo sigue vacío.
- En **Cielo**, escribí fecha y hora en UTC−03 fijo (ART) y pulsá **IR**. **Ahora** vuelve al cielo actual. Mapa, posiciones, aspectos y filtro de orbe.
- **Cielo → Fechas** permite buscar contactos exactos en intervalos de hasta un año. Tocar un resultado selecciona su fecha y prepara el análisis con Nova. El chat puede consultar estos mismos cálculos con herramientas.
- En **Jugar**, elegí Estrellas, Comer o Siesta. Tocá las tres estrellas para completar el juego. El primer cuidado del día suma una jornada por compañero, sin penalizar los días de ausencia. Se guarda en este navegador con el cambio de día a las 00 h de Buenos Aires.
- **Cielo de hoy** muestra la posición del planeta de cada compañero aunque estés explorando otra fecha. Prioriza el contacto con menor orbe hasta 3° si hay una carta propia. Al tocarlo deja una pregunta en el borrador. La reacción a los temas de la conversación usa palabras y símbolos de los mensajes enviados.
- **Menú → Guía ilustrada** permite comparar los cinco aspectos mayores con ejemplos. Si se identifica un contacto calculado o una fase lunar en una lectura, el dibujo se puede abrir desde ese mensaje. Las ocho reacciones del chat se exportan en texto como emojis.
- **Tu Nova** se elige en la entrada o en Menú → Elegir Nova. Hay seis compañeros. Nova sintoniza constelaciones, Mimo vive en un LCD, Volt almacena electricidad, Seraf despliega seis alas, Nulo altera la gravedad y Luma es un ajolote lunar. El navegador recuerda la selección y la firma de cada nueva lectura. Todos comparten carta y conversación.
- **Gestos**. Tocá al personaje para saludar. Mantenelo pulsado medio segundo o elegí **Dar estrella** para ver su reacción. Con el foco en el personaje también podés usar la tecla **S**. En la consola, arrastralo y soltalo para verlo volver a su estación. Estos gestos son locales y no gastan saldo.
- **Radar del taller**. Si están disponibles las efemérides del visor, cada personaje destaca un astro y su posición en esa fecha. **Llevar al chat** prepara una pregunta editable cuando el campo está libre. Solo se consulta a DeepInfra al enviarla.
- **Temas**. Elegí Nebulosa, Jardín LCD, Observatorio o Club Floral desde la entrada o en Menú → Temas. Club Floral combina celeste, vainilla, rosa y verde con botones en relieve y flores en los seis paisajes. El navegador recuerda el tema y el personaje por separado.
- **En el celular:** los temas se eligen tocando la tarjeta completa. El taller conserva visibles sus acciones y permite desplazar el contenido. La consola respeta las áreas seguras de la pantalla y adapta su altura al teclado; los campos usan texto de al menos 16 px.
- **Llevar mi carta:** desde Carta, un enlace personal permite precargar el mismo nacimiento en otro dispositivo y recalcularlo allí. Contiene fecha, hora y lugar, sin clave ni conversaciones. Los datos viajan en el fragmento del enlace y no en la petición HTTP. Compartilo sólo con quien quieras que vea ese nacimiento. No sincroniza cambios posteriores.
- **Lectura:** tres tamaños, modo tranquilo para pausar movimiento continuo, compositor que crece al escribir y posición estable mientras llega la respuesta. «Ir al final» permite avanzar voluntariamente. El borrador también se guarda localmente. Los datos técnicos quedan desplegables.
- **Nova como personaje:** mirada hacia el cursor, saludo al tocar, arrastre con recuperación, escucha, escaneo, habla, reconocimiento y sueño por inactividad. Sonido voluntario, apagado al abrir. Respeta movimiento reducido.
- **Escuchar lectura** permite pausar, reanudar y detener. En Menú → Voz y letra, Voz del personaje usa un timbre de [Qwen3 TTS en DeepInfra](https://deepinfra.com/Qwen/Qwen3-TTS/api) según quién firmó el mensaje. Río solicita una voz rioplatense a [Qwen3 TTS VoiceDesign](https://deepinfra.com/Qwen/Qwen3-TTS-VoiceDesign/api). Al reproducir o probar cualquiera de esas voces se envía el texto a DeepInfra y se usa el saldo de tu clave. Dora y Alex usan Kokoro en el servidor de AstroPocket. La primera síntesis con Kokoro descarga pesos públicos.

Carta, historial, fecha y último intervalo quedan en el almacenamiento de este navegador. No hay cuenta ni sincronización entre dispositivos. Las lecturas guardan su fecha e intervalo consultados.

El presupuesto de generación contempla razonamiento y texto. Una frase previa a las herramientas no cuenta como lectura completada: se comprueba el cierre real, y si falta se intenta una única finalización sin nuevas herramientas usando los resultados obtenidos. Las interrupciones voluntarias no disparan ese intento. Las pruebas de regresión no hacen llamadas pagas.

## Cálculos y límites

Se usa Swiss Ephemeris 2.10.03 mediante @kuntay/swisseph 0.2.2, con archivos locales .se1 derivados de DE441. El motor verifica SHA-256 de los archivos y rechaza la caída silenciosa a Moshier. Las posiciones de la interfaz y las herramientas de Nova usan este mismo motor. Astronomy Engine permanece sólo para pruebas de comparación y código histórico.

Se compararon 60 posiciones —Júpiter a Plutón, primer día de cada mes de 2026 a las 12:00 UT— con las tablas DE431 publicadas por Astro-Seek. La diferencia máxima respecto de sus cifras de cuatro decimales fue 0,2083 segundos de arco. La referencia y los casos están en tests/astro-seek-reference.json. Esto no certifica todos los cuerpos, épocas, casas o configuraciones.

Una instalación nueva empieza con una carta de ejemplo del 01/01/2000 a las 12:00 en Buenos Aires, identificada como muestra. Las cartas ya guardadas en el navegador se conservan. «Calcular mi carta» obtiene planetas, Ascendente, Medio Cielo, nodo y casas del instante y ubicación indicados. En Ajustes se puede elegir nodo medio (inicial en el nuevo formulario, como la configuración estándar de Astro-Seek) o verdadero. Las cartas anteriores sin esa preferencia conservan el verdadero. La hora local se convierte mediante una zona IANA; se rechazan horas ambiguas o inexistentes por cambios de horario. La fecha, hora y ciudad quedan locales. Nova recibe posiciones y contexto de casas y nodo, sin esas coordenadas ni datos de nacimiento.

Los tránsitos incluyen diez planetas; no incluyen nodo, Quirón ni Lilith en tránsito. Las lentes interpretativas no convierten el zodíaco a sideral ni calculan dashas o una carta dracónica. La interpretación sigue siendo simbólica y conserva el estilo de Nova. Los datos calculados no garantizan acontecimientos de vida.

El buscador muestrea cada seis horas y refina cruces; contactos extremadamente próximos a una estación requieren contraste adicional. La hora mostrada no implica certificación profesional.

GeoNames cities15000 se descargó el 17/10/2026: 34.166 lugares con coordenadas y zona IANA, consultados únicamente en el servidor local. Ver FUENTES-Y-LICENCIAS.md para procedencia y licencias.

## Verificar

```powershell
npm test
npm run build
```

Las pruebas cubren el cruce 360°/0°, nombres de signos, un equinoccio publicado por USNO, pasos retrógrados, intervalos, cancelación, fechas inválidas, aislamiento de claves, cambio de modelo y herramientas con respuestas simuladas del proveedor. No hacen llamadas pagas a DeepInfra.

La investigación estética y de comportamiento está en `IDENTIDAD-Y-REFERENCIAS.md`. El ensayo independiente del personaje sigue en `/referencias/nova-lab.html`.

## Dirección de arte de Solo Nova

Los cuatro paisajes tienen una paleta por franja horaria y comparten la misma línea de agua. Para regenerar el arte determinista de `public/worlds` ejecutá `node scripts/paint-worlds.mjs`. El apoyo del personaje se dibuja en `components/Shore.tsx`. El cielo usa la hora del dispositivo y los datos de la lectura. Los efectos son interpretaciones visuales. Tocá la Luna para consultar la fase y el aspecto que usa la escena.

Al tocar el paisaje, primero se orientan los ojos y después se mueve el cuerpo. Las reacciones de cada compañero se animan en `styles/livingSky.css` sin desplazar el botón que recibe el toque. El modo de movimiento reducido conserva la ilustración estática.

Las referencias de diseño fueron [Pixel Sky Generator](https://github.com/mberkesnmz/Pixel-Sky-Generator) para el tramado del cielo, [PixelPlanets](https://github.com/Deep-Fold/PixelPlanets) para el sombreado planetario y [VPet](https://github.com/LorisYounger/VPet/blob/main/README_en.md) para organizar los gestos por estado. Las ilustraciones y secuencias son propias de AstroPocket.

## Vercel y código fuente

`vercel.json` define el build Vite y una función Node compartida para `/api/*`, con efemérides y ciudades incluidas. `.vercelignore` excluye claves, pruebas, capturas y archivos privados de trabajo. La demo no incluye una clave del dueño: cada visitante conecta DeepInfra. Ver `DEPLOY-VERCEL.md`.

AstroPocket se publica bajo **GNU AGPL v3 o posterior**, por decisión del titular del proyecto. El código correspondiente está en [github.com/pat031-prog/astropocket](https://github.com/pat031-prog/astropocket) y se ofrece desde la app. `LICENSE`, `THIRD-PARTY-NOTICES.md` y `FUENTES-Y-LICENCIAS.md` documentan las condiciones y créditos de las dependencias.
