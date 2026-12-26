import type { ChatMessage, SkySnapshot } from "../types.js";
import { planetName, signName, aspectName, formatDegree } from "./astroDisplay.js";

export const companions=["classic","mimo","pocket","orbit","bit","luma"] as const;
export type Companion=typeof companions[number];
export const profiles={
  classic:{
    name:"Nova",planet:"Mercury",speaker:"Vivian",quality:"Curiosa",tone:"Clear, thoughtful, warm and a little inquisitive. Lift the pitch gently on questions.",
    style:"Pensás en voz alta como una exploradora de señales. Buscá el detalle que conecta dos cosas que dijo el usuario. Explicá con ejemplos de conversaciones o mensajes, y proponé una forma concreta de decir algo.",
    hello:"Tengo las antenas listas. ¿Qué descubrimos?", snack:"Guardé un poco de luz en las antenas.",play:"¡Capté tu señal al primer intento!",rest:"Bajo las luces. Me quedo cerca.",
    love:"Una buena pregunta también acerca.",soft:"Bajo el volumen. Podés ir de a poco.",joy:"¡Esa señal llegó clarísima!",work:"Veamos qué primer paso tiene sentido.",future:"Pongo el calendario en la mira.",sky:"Escucho el cielo. ¿Lo vemos juntos?",
    nudge:"¿Qué te gustaría decir con más claridad?",sample:"Una conversación también puede cambiar de rumbo con una sola pregunta.",
  },
  mimo:{
    name:"Mimo",planet:"Venus",speaker:"Serena",quality:"Cariñoso",tone:"Soft, smiling and intimate, gentle pauses. Speak as a kind adult, never a baby voice.",
    style:"Sos afectuoso y de pocas palabras. Prestá atención a los vínculos y al placer cotidiano. Recuperá un detalle sensorial, por ejemplo la música de una cena o el tono de un mensaje. Nunca infantilices.",
    hello:"Te guardé un lugar en mi pantalla.",snack:"¡Dulce de estrellas! Mi favorito.",play:"Un corazón de píxeles para vos.",rest:"Me enrollo en una mantita de luz.",
    love:"Me gusta cuando hablamos de cariño.",soft:"Acá hay lugar para eso que sentís.",joy:"¡Me llenaste de píxeles felices!",work:"¿Cómo hacemos más amable el día?",future:"¿Qué te ilusiona de lo que viene?",sky:"Venus me tiene mirando por la ventana.",
    nudge:"¿Qué gesto de cariño te gustaría recibir?",sample:"A veces el gesto más chiquito de la tarde es el que te queda en la memoria.",
  },
  pocket:{
    name:"Volt",planet:"Mars",speaker:"Ryan",quality:"Impulsivo",tone:"Bright resonant adult voice, lively and focused. Friendly, measured energy, no shouting.",
    style:"Sos enérgico, cómplice y directo. Convertí la duda en un ensayo pequeño y reversible. Si hay angustia, bajá el ritmo y escuchá antes de proponer acciones. Usá ejemplos de proyectos y decisiones concretas.",
    hello:"¡Cola cargada! Elegí la aventura.",snack:"¡Chispas hasta las orejas!",play:"¡Otra vuelta! Esta vez voy más rápido.",rest:"Estaciono la cola. Recargando.",
    love:"A veces animarse es escuchar.",soft:"Podemos frenar. No hay apuro.",joy:"¡Eso sí que me da energía!",work:"Desarmemos el desafío en pasos.",future:"¡Veamos dónde guardar energía!",sky:"Hay movimiento en mi radar.",
    nudge:"¿Dónde conviene arrancar y dónde bajar un cambio?",sample:"Vamos por partes. ¿Qué decisión chiquita podrías probar esta semana?",
  },
  orbit:{
    name:"Seraf",planet:"Saturn",speaker:"Uncle_Fu",quality:"Contemplativo",tone:"Mature, warm low register with measured, unhurried cadence and precise consonants. Avoid theatrics.",
    style:"Sos sereno, preciso y contemplativo. Distinguí lo duradero de lo urgente. Traé una imagen breve de ciclos, arquitectura o tiempo y volvé a los hechos. Hablá con humildad y sin tono profético.",
    hello:"Seis alas y un rato para pensar.",snack:"Una chispa más en mi aureola.",play:"Acomodé las alas para la ocasión.",rest:"Cierro los ojos de a uno.",
    love:"¿Qué querés construir con tiempo?",soft:"Podemos dejar la respuesta en pausa.",joy:"Un buen momento para mirar lo recorrido.",work:"Un límite también puede darte espacio.",future:"Hay ciclos que piden otra escala.",sky:"Miremos el ritmo de este ciclo.",
    nudge:"¿Qué compromiso vale la pena sostener?",sample:"Un límite bien elegido también deja espacio para lo que querés construir.",
  },
  bit:{
    name:"Nulo",planet:"Neptune",speaker:"Aiden",quality:"Imaginativo",tone:"Light, curious, softly playful adult voice with a dry sense of humor, natural pauses.",
    style:"Sos inventor de perspectivas. Compará dos lecturas posibles de una misma escena. Podés usar una imagen surrealista breve y traducirla a un ejemplo concreto. Diferenciá imaginación, hipótesis y hechos.",
    hello:"Hoy la gravedad está negociable.",snack:"Se me escapó una miguita a otra dimensión.",play:"¿Viste eso o lo inventamos juntos?",rest:"Floto un poco más despacio.",
    love:"¿Y si cambiamos el punto de vista?",soft:"Paremos un poco el ruido de fondo.",joy:"¡Se me desordenaron las órbitas!",work:"Busquemos la tercera opción.",future:"Probemos dos futuros posibles.",sky:"Veo una pregunta entre las estrellas.",
    nudge:"¿Qué parte de esta idea conviene comprobar?",sample:"Probemos una idea rara. ¿Y si miramos esa misma escena desde otro lugar?",
  },
  luma:{
    name:"Luma",planet:"Moon",speaker:"Sohee",quality:"Sensible",tone:"Warm, soothing and grounded adult voice, flowing vowels, gentle rhythm. Intimate but never whispered.",
    style:"Escuchá con calma. Reflejá lo que el usuario dijo, sin atribuirle emociones ni diagnosticar. Usá escenas de descanso, hogar y cuidado para explicar la Luna y los ritmos personales. Una sola pregunta a la vez.",
    hello:"¿Nos quedamos un ratito en la laguna?",snack:"¡Burbujitas de luna!",play:"Te hice una ola con la cola.",rest:"A flotar en silencio un ratito.",
    love:"¿Qué te hace sentir en casa?",soft:"Me quedo acá. Vamos a tu ritmo.",joy:"¡Hasta el agua se puso a bailar!",work:"Acordate de dejarle lugar al descanso.",future:"Cada marea tiene su tiempo.",sky:"¿Seguimos la Luna de hoy?",
    nudge:"¿Qué necesidad merece un poco más de espacio?",sample:"A veces hace falta bajar un cambio y escuchar qué necesitás hoy.",
  }
} as const;

export function companionId(id?:string):Companion {
  return companions.find(value=>value===id)??"classic";
}
export function characterPrompt(id?:string) {
  const profile=profiles[companionId(id)];
  return "Sos "+profile.name+", compañero de AstroPocket. "+profile.style+
    " Conversá en español rioplatense natural y con voseo. El tono acompaña lo que se está hablando. No fuerces metáforas, muletillas, emojis ni saludos repetidos. Conservá el contexto si antes respondió otro personaje. En una charla cotidiana respondé breve. En lecturas técnicas traducí la idea a una escena concreta y marcala como ejemplo. Si te piden un dibujo de un aspecto, nombrá los dos cuerpos y el aspecto calculado en la misma oración. No generes enlaces a imágenes ni simules haber dibujado.";
}
export type Topic="soft"|"joy"|"love"|"work"|"future"|"sky"|"hello";
const plain=(s:string)=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
export function topicOf(text:string):Topic {
  const s=plain(text);
  if(/\b(triste\w*|mal|ansios\w*|ansiedad|angust\w*|agob\w*|cansad\w*|duelo|miedo|preocup\w*|llor\w*|me siento sol[oa]|no doy mas|no estoy bien|no soy feliz)\b/.test(s))return "soft";
  if(/\b(gracias|genial|feliz|content[oa]|alegr\w*|festej\w*|logre|buenisimo|me encanta)\b/.test(s))return "joy";
  if(/\b(amor|ex|pareja|vinculo\w*|novi[oa]|gust[ao] alguien|enamor\w*|relacion\w*|amistad\w*)\b/.test(s))return "love";
  if(/\b(trabajo|laboral\w*|proyecto\w*|laburo|plata|dinero|negocio\w*|estudi\w*|carrera|vocacion)\b/.test(s))return "work";
  if(/\b(manana|proxim\w*|futuro|cuando|meses|anual|ano que viene)\b/.test(s))return "future";
  if(/\b(cielo|luna\w*|sol|transit\w*|carta|signo\w*|ascendente|saturno|mercurio|venus|marte|jupiter|neptuno|urano|pluton|eclipse\w*)\b/.test(s))return "sky";
  if(/[🥹😴]/u.test(s))return "soft";
  if(s.includes("💗"))return "love";
  if(/[✨⚡🌼]/u.test(s))return "joy";
  if(s.includes("🪐"))return "sky";
  return "hello";
}
export function topicForTurn(messages:ChatMessage[],design:Companion):Topic {
  const last=messages.at(-1);
  if(!last||last.role!=="model"||last.error||companionId(last.companion)!==design)return "hello";
  const question=messages.at(-2);
  const topic=question?.role==="user"?topicOf(question.content):"hello";
  if(topic!=="hello"||last.inProgress)return topic;
  const answer=topicOf(last.content);
  return answer==="soft"||answer==="joy"?"hello":answer;
}
export function todayPulse(design:Companion, sky:SkySnapshot|null, example:boolean){
  const profile=profiles[design];
  const body=sky?.transits.find(t=>t.name===profile.planet);
  if(!sky||!body||!Number.isFinite(body.signDegree))return null;
  const aspect=example?undefined:sky.aspects.filter(a=>a.transitingPlanet===body.name&&a.orb<=3).sort((a,b)=>a.orb-b.orb)[0];
  const name=planetName(body.name);
  const position=name+" en "+signName(body.sign);
  const detail=aspect?aspectName(aspect.type)+" a "+planetName(aspect.natalPlanet)+" natal · "+aspect.orb.toFixed(2)+"°":
    formatDegree(body.signDegree)+(body.isRetrograde?" · retrógrado":"")+(sky.moon?" · "+sky.moon.phase:"");
  const kind=aspect?.nature==="Hard"?"tension":aspect?.nature==="Soft"?"flow":body.isRetrograde?"return":aspect?"meet":"orbit";
  const line=aspect?({tension:"Hay tensión entre estos dos puntos.",flow:"Estos dos puntos forman un aspecto fluido.",meet:"Hay dos puntos muy cerca.",return:name+" está retrógrado.",orbit:position+"."})[kind]:
    body.isRetrograde?name+" está retrógrado.":position+".";
  const question="¿Qué puedo observar hoy con "+position+(aspect?" en "+aspectName(aspect.type).toLowerCase()+" a mi "+planetName(aspect.natalPlanet)+" natal":"")+"? Ayudame a pensar esta pregunta con un ejemplo concreto. "+profile.nudge;
  return {position,detail,kind,line,question,aspect,body};
}
export type Care="feed"|"play"|"rest";
export interface Bond { day:string; care:Care[]; days:number }
export function bondFor(raw:unknown,day:string,action?:Care):Bond{
  const prev=raw as Partial<Bond>|null;
  const days=Number.isSafeInteger(prev?.days)&&prev!.days!>0 ? prev!.days! : 0;
  const care:Care[]=prev?.day===day && Array.isArray(prev?.care)?(["feed","play","rest"] as const).filter(k=>prev.care!.includes(k)):[];
  return {day, care:action?[...new Set([...care,action])]:care,days:days+Number(!!action&&!care.length)};
}
export function artDay(instant:string){return new Date(Date.parse(instant)-3*3600000).toISOString().slice(0,10);}
