# Club orbital · Diseño y referencias

## Qué vale la pena tomar de cada app

La comparación se basa en la documentación pública y las fichas enlazadas. No se probaron suscripciones pagas. Las conclusiones de diseño son propuestas para AstroPocket.

| Producto | Punto fuerte observado | Decisión en AstroPocket |
| --- | --- | --- |
| [Co–Star](https://www.costarastrology.com/faq) y [su ficha de producto](https://apps.apple.com/us/app/co-star-personalized-astrology/id1264782561) | El vínculo con otra persona permite volver a una comparación y descubrir novedades de su día. | Un pase que se acepta de forma explícita permite elegir un contacto, ver un tránsito en común y preparar una pregunta. No hay perfiles públicos. |
| [The Pattern](https://www.thepattern.com/app-features) | Conecta ciclos personales y relaciones con preguntas en lenguaje cotidiano. | Al tocar un aspecto se muestra una pregunta concreta. Por ejemplo, una oposición invita a intercambiar perspectivas. Se ve el orbe que originó esa propuesta. |
| [CHANI](https://www.chani.com/app) y [su práctica diaria](https://www.chani.com/astro-education/how-to-work-with-astrology-on-a-daily-basis) | Las alertas señalan momentos específicos, y los ritmos de la Luna dan contexto a una práctica diaria. | El usuario elige el evento y con qué anticipación quiere enterarse. El mismo instante se puede abrir en el visor de la consola. |

## El recorrido del jugador

El mapa cambia a medianoche de Argentina. El jugador mueve al guía por un tablero de islas y rocas, recoge tres cristales y llega al portal. El algoritmo busca en anchura sobre la posición y los cristales obtenidos para garantizar que haya solución. El botón Pista recalcula la ruta óptima desde la posición actual. La elección del compañero, el tema y el tránsito modifican el tablero. El segundo desafío usa el ángulo del aspecto con la carta y, en ausencia de un contacto personal, el elemento del signo tropical. Los datos se calculan con Swiss Ephemeris. La acción final depende del tema y el tipo de aspecto. El usuario puede registrar si le sirvió y retomar la charla con un borrador. La interpretación es simbólica. El tablero es una ilustración lúdica.

En una visita más larga el usuario puede seguir la pregunta en el chat, ver el cielo de otro día, explorar una carta compartida o elegir una alarma. Ese cambio de fecha no altera la misión de hoy. Si se vuelve después de varios días, las insignias siguen disponibles.

## Qué se calcula y dónde

- **Pase.** El navegador redondea las longitudes eclípticas tropicales del Sol, Luna, Mercurio, Venus y Marte a décimas de grado. El fragmento del enlace contiene esos cinco valores, el compañero y un indicador de carta de ejemplo. El formato es reversible. No es una clave de acceso ni un sistema de verificación de identidad.
- **Sinastría parcial.** Se comparan 25 pares en el navegador. Se usan conjunción, sextil, cuadratura, trígono y oposición con un orbe máximo de 4°. El resultado depende del redondeo, en particular cerca del límite. Se omiten casas, ángulos y porcentajes de compatibilidad.
- **Hoy en común.** Se busca un cuerpo en tránsito con contactos de hasta 2° en ambos pases. Para fechas futuras se piden al motor de AstroPocket los cruces exactos de cinco cuerpos respecto de la carta propia. A esas longitudes se buscan contactos de hasta 2° sobre el otro pase, sin enviar el pase ajeno al motor. Se muestran hasta tres días diferentes. Una búsqueda en sentido inverso puede dar horarios distintos. Las lecturas son simbólicas.
- **Privacidad.** Las posiciones podrían permitir inferir la fecha de nacimiento. El alias, los vínculos, las insignias y los avisos se guardan en este navegador. Los enlaces pueden reenviarse y las copias recibidas no se revocan a distancia. La pregunta sugerida se puede editar. Si se envía, el texto y el contexto de la carta propia siguen el flujo habitual del chat con DeepInfra.
- **Recordatorios.** Se usan hora argentina en la interfaz y UTC en el archivo. El navegador revisa los avisos al volver a la pestaña. El calendario del dispositivo puede importar el evento y su alarma. Los avisos manuales a una hora exacta dependen de ese calendario. El parte diario con la app cerrada usa Web Push, previa suscripción desde Club → Avisos. [Apple documenta las condiciones de Web Push en iOS](https://developer.apple.com/documentation/usernotifications/sending-web-push-notifications-in-web-apps-and-browsers).

## Software abierto integrado

| Repositorio | Uso y motivación |
| --- | --- |
| [nimiq/qr-creator](https://github.com/nimiq/qr-creator) | Genera el QR del pase en un lienzo local, sin pasar el enlace por un generador remoto. |
| [kewisch/ical.js](https://github.com/kewisch/ical.js) | Construye y permite volver a leer el calendario, la fecha UTC y la alarma. Las pruebas comprueban el resultado de las cuatro anticipaciones. |
| [catdad/canvas-confetti](https://github.com/catdad/canvas-confetti) | Dibuja una emisión breve sobre el escenario con la paleta del tema sólo al completar la misión. |

Los tres módulos se descargan al usarlos por primera vez. Las versiones exactas están en [package-lock.json](package-lock.json) y los avisos de licencia en [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
