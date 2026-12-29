import React, { useId } from "react";

export const NOVAS = [
  {
    id: "classic",
    name: "Nova",
    home: "Puerto orbital",
    planet: "Mercury",
    greeting: "Te capto hasta en otra galaxia.",
    trick: "¡Armé una constelación!",
    question: "¿Qué conversación me conviene encarar con más calma?",
    number: "09",
    note: "La señal original",
    color: "#deb5fa",
    reference: "ASTROPOCKET ORIGINAL",
    description: "Las antenas, el monitor y las tres luces de siempre. El primero en escuchar al cielo.",
  },
  {
    id: "mimo",
    name: "Mimo",
    home: "Pradera de píxeles",
    planet: "Venus",
    greeting: "¡Pip! Te guardé un píxel.",
    trick: "¡Un corazón de ocho bits!",
    question: "¿Cómo puedo cuidar mis vínculos sin olvidarme de lo que disfruto?",
    number: "02",
    note: "Homenaje a Tamagotchi",
    color: "#9ce2ce",
    reference: "MASCOTA LCD / 1996",
    description: "Un huevo de bolsillo, tres botones y una pequeña criatura pixelada que vive en la pantalla.",
  },
  {
    id: "pocket",
    name: "Volt",
    home: "Valle del trueno",
    planet: "Mars",
    greeting: "¿Salimos a explorar?",
    trick: "¡Batería estelar al máximo!",
    question: "¿En qué proyecto me conviene poner mi energía y dónde podría apurarme?",
    number: "03",
    note: "Homenaje a Pokémon",
    color: "#f3d470",
    reference: "CRIATURA DE BOLSILLO",
    description: "Una chinchilla eléctrica de orejas enormes. Guarda los rayos de las tormentas en la punta de la cola.",
  },
  {
    id: "orbit",
    name: "Seraf",
    home: "Templo del alba",
    planet: "Saturn",
    greeting: "Te vi venir. Con todos mis ojos.",
    trick: "Se alinearon mis seis alas.",
    question: "¿Qué límite o compromiso me convendría revisar a largo plazo?",
    number: "04",
    note: "No temas",
    color: "#e8cba1",
    reference: "VISIÓN CELESTE",
    description: "Seis alas, ruedas entrelazadas y muchos ojos abiertos. Una aparición inspirada en los ángeles bíblicos.",
  },
  {
    id: "bit",
    name: "Nulo",
    home: "Mar de materia",
    planet: "Neptune",
    greeting: "Te vi en otra dimensión. ¡Hola!",
    trick: "Ups. Desordené la gravedad.",
    question: "¿Dónde podría confundir un deseo con una certeza y cómo distinguirlos?",
    number: "05",
    note: "Algo cruzó la señal",
    color: "#b0f3bd",
    reference: "ANOMALÍA / SIN CLASIFICAR",
    description: "Una medusa de otro plano. Tiene un ojo imposible, satélites propios y muy buenas intenciones. Creemos.",
  },
  {
    id: "luma",
    name: "Luma",
    home: "Laguna lunar",
    planet: "Moon",
    greeting: "¿Flotamos un ratito?",
    trick: "¡Una marea de burbujas!",
    question: "¿Qué necesidad emocional podría estar pasando por alto y cómo la cuido?",
    number: "06",
    note: "Ajolote lunar",
    color: "#fdaec9",
    reference: "LAGUNA / MAR DE LA SERENIDAD",
    description: "Nació en una laguna de la Luna. Sus branquias se abren al escuchar y su cola mueve pequeñas mareas.",
  },
] as const;
export type NovaDesign = (typeof NOVAS)[number]["id"];
export function novaFor(id?: string) {
  return NOVAS.find(n => n.id === id) ?? NOVAS[0];
}
export function restoreNova(): NovaDesign {
  try {
    const saved = localStorage.getItem("astropocket.nova");
    return novaFor(saved).id;
  } catch { return "classic"; }
}
function mirror(side: number, axis = 78) {
  return side ? `translate(${axis * 2} 0) scale(-1 1)` : undefined;
}

function PetEyes({x, y, gap}: {x: number; y: number; gap: number}) {
  return <g className="pet-gaze">
    {[-gap,gap].map(dx => <g key={dx} transform={`translate(${x+dx} ${y})`}>
      <g className="pet-blink" stroke="none">
        <ellipse rx="7" ry="8.5" fill="#412841"/>
        <circle cx="-2" cy="-3" r="2.6" fill="white"/>
        <circle cx="2" cy="3" r="1.4" fill="#d194d6"/>
      </g>
      <path className="pet-smile" d="M-7 2q7-12 14 0" stroke="#4e2944" strokeWidth="3.8" />
    </g>)}
  </g>;
}
export default function NovaShell({
  design = "classic",
}: {
  design?: NovaDesign;
}) {
  const id = useId().replace(/:/g, "");
  const shell = `url(#${id}-shell)`;
  if (design !== "classic") {
    return (
      <span className={`nova-art art-${design}`} aria-hidden="true">
        <svg viewBox="0 0 160 160" fill="none" className="nova-illustration">
          <defs>
            <linearGradient id={`${id}-shell`} x1="20" y1="15" x2="130" y2="150" gradientUnits="userSpaceOnUse">
              <stop stopColor={design === "mimo" ? "#efb9db" : design === "pocket" ? "#fff1a1" : design === "orbit" ? "#fff2cd" : design === "luma" ? "#fff2ef" : "#c8f9c5"} />
              <stop offset=".53" stopColor={design === "mimo" ? "#efaaca" : design === "pocket" ? "#ffda6e" : design === "orbit" ? "#f6ce8f" : design === "luma" ? "#ffaccb" : "#87c9bf"} />
              <stop offset="1" stopColor={design === "mimo" ? "#a89bd5" : design === "pocket" ? "#e4a745" : design === "orbit" ? "#b68b69" : design === "luma" ? "#ec88bb" : "#6799bc"} />
            </linearGradient>
            <radialGradient id={`${id}-eye`}>
              <stop stopColor="#efffe7" /><stop offset=".55" stopColor="#9cf1c7" /><stop offset="1" stopColor="#649eb8" />
            </radialGradient>
          </defs>
          {design === "mimo" && <>
            <ellipse cx="80" cy="145" rx="42" ry="6" fill="#3a2d5130" />
            <path d="M73 20C66 9 72 2 80 4c9 2 10 12 4 17" stroke="#e5c89f" strokeWidth="5" />
            <path d="M80 16c-29 0-57 39-57 76 0 36 23 51 57 51s57-15 57-51c0-37-28-76-57-76Z" fill={`url(#${id}-shell)`} stroke="#59406c" strokeWidth="3" />
            <path d="M25 89c2 54 92 61 109 8-2 57-110 65-109-8Z" fill="#734675" opacity=".28"/>
            <path d="M43 43c-9 10-14 24-15 37" stroke="#fff3f3" strokeOpacity=".6" strokeWidth="4" strokeLinecap="round" />
            <path d="m44 37 4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1Z" fill="#fff4ab" stroke="#9c7296" strokeWidth="1" />
            <path d="m119 96 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" fill="#d8fff2" />
            <rect x="43" y="51" width="74" height="58" rx="10" fill="#66566f" stroke="#f6d5ef" strokeWidth="2" />
            <rect x="49" y="57" width="62" height="46" rx="4" fill="#b7c69c" stroke="#465d58" strokeWidth="2" />
            <path d="M52 60h56M52 64h56M52 68h56M52 72h56M52 76h56M52 80h56M52 84h56M52 88h56M52 92h56M52 96h56" stroke="#8caa8533" />
            <g fill="#344f46" shapeRendering="crispEdges" className="lcd-pet">
              <path d="M70 71h5v-5h10v5h5v5h5v15h-5v5H70v-5h-5V76h5Z" />
              <path className="lcd-arm" d="M59 81h6v5h-6zm36 0h6v5h-6z" />
              <path className="lcd-foot" d="M70 96h5v5h-5zm15 0h5v5h-5z" />
              <g fill="#d3e4b4">
                <g className="pet-gaze"><path className="pet-blink" d="M71 78h4v7h-4zm14 0h4v7h-4z" /></g>
                <path className="pet-smile" d="M69 80h2v-3h4v3h2v2h-8zm14 0h2v-3h4v3h2v2h-8z" />
                <path className="pet-mouth" d="M78 87h5v3h-5z" />
              </g>
            </g>
            <path className="lcd-love" fill="#385545" d="M94 64h4v3h2v-3h4v3h2v4h-2v2h-2v2h-2v2h-2v-2h-2v-2h-2v-2h-2v-4h2Z" />
            <g className="lcd-buttons" fill="#ffe6a4" stroke="#715b7f" strokeWidth="2"><circle cx="57" cy="123" r="6" /><circle cx="80" cy="128" r="6" /><circle cx="103" cy="123" r="6" /></g>
            <path d="M65 35h30" stroke="#a06797" strokeWidth="2" strokeLinecap="round" />
          </>}
          {design === "pocket" && <g stroke="#754056" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
            <g className="volt-tail">
              <path d="M99 120c27 14 55-5 42-28-8-16-24-3-15 4 5 4 9-3 9-3" strokeWidth="15"/>
              <path d="M99 120c27 14 55-5 42-28-8-16-24-3-15 4 5 4 9-3 9-3" stroke="#ee8a45" strokeWidth="10"/>
              <path d="m136 70 5 11 12 1-9 8 2 11-10-5-11 5 2-11-8-8 12-1Z" fill="#ffed82" />
            </g>
            <path d="M47 96c-13 21-10 36-8 41 1 8 21 8 28 3h15c6 7 29 5 29-2 3-9-1-31-12-44" fill={shell} />
            <ellipse cx="75" cy="120" rx="21" ry="19" fill="#fff0ca" stroke="none" />
            {[0,1].map(i => <g key={i} transform={mirror(i)}>
              <g className="volt-ear">
                <path d="M63 50C64 27 42 5 23 14 3 24 7 58 35 68Z" fill={shell} />
                <path d="M47 53C45 27 19 18 20 40q1 11 15 19Z" fill="#d37063" stroke="none" />
                <path d="M37 51 32 37l7 5-2-8" stroke="#ffcc7d" strokeWidth="3"/>
              </g>
            </g>)}
            <path d="M29 78C29 52 48 39 72 39l-4-11 15 9 10-6-2 10c23 4 36 18 36 38l8 5-9 4c-3 16-23 24-48 24S31 103 28 89l-9-6Z" fill={shell} />
            <g stroke="none">
              <path d="M34 90q38 31 89 1c-7 26-80 28-89-1" fill="#c27749" opacity=".37"/>
              <path d="M39 56q6-11 23-13-12 3-23 13" fill="#fff5b8"/>
              <path d="M41 134q10 6 25 2c-2 9-26 9-25-2m43 3q17 4 25-4c1 12-21 12-25 4" fill="#d18a47"/>
              <circle cx="97" cy="49" r="2" fill="#fff8c5"/><circle cx="102" cy="52" r="1.3" fill="#fff8c5"/>
            </g>
            <path d="M39 88q11-16 27-1l12-4 11 4q17-14 28 1c-10 26-68 25-78 0" fill="#fff2c7" stroke="none"/>
            <path d="m80 45-9 13h7l-2 9 11-13h-8Z" fill="#fff9d3" stroke="none" />
            {[0,1].map(i => <g key={i} transform={mirror(i)}>
              <path className="volt-paw" d="M43 107q-1 18 13 17c9-1 5-9 1-13" fill="#fbc660" />
              <path className="volt-charge" d="M34 86l9 2-3 4 8 1" stroke="#e07746" strokeWidth="3"/>
            </g>)}
            <PetEyes x={78} y={77} gap={23} />
            <path d="M75 85h6l-3 3Z" fill="#522d49" />
            <path className="pet-mouth" d="M70 91q4 5 8 0 4 5 8 0" />
            <path className="volt-arcs" d="M23 76 6 65l8 17-10-2m124-15 14-14-4 13 12-5" stroke="#fff090" strokeWidth="4"/>
          </g>}
          {design === "orbit" && <>
            {[0,1].map(i => <g key={i} transform={mirror(i)} fill={shell} stroke="#a77e5c" strokeWidth="1.6" strokeLinejoin="round">
              <g className="seraph-wing">
                <path d="M69 72Q29 57 9 14 5 54 48 79L9 60Q18 88 58 87Z" />
                <path d="M30 54 63 77M24 72l34 12" stroke="#fff1cf" strokeWidth="2" />
              </g>
              <g className="seraph-wing mid">
                <path d="M61 85Q29 82 4 49q1 36 39 45L11 86q16 18 48 9Z"/>
                <path d="M23 76 57 90" stroke="#fff1cf" strokeWidth="2"/>
              </g>
              <g className="seraph-wing low">
                <path d="M64 90Q38 99 5 88q12 24 47 16l-26 12q20 8 43-16Z"/>
                <path d="M24 99 57 97" stroke="#fff1cf" strokeWidth="2"/>
              </g>
            </g>)}
            <ellipse cx="80" cy="33" rx="26" ry="8" stroke="#f8dda4" strokeWidth="2.5" className="seraph-halo" />
            <g className="seraph-wheel wheel-a" stroke="#e6c083" strokeWidth="3"><ellipse cx="80" cy="84" rx="55" ry="23" transform="rotate(-32 80 84)" /><ellipse cx="80" cy="84" rx="52" ry="20" transform="rotate(36 80 84)" /></g>
            <circle cx="80" cy="84" r="31" fill={shell} stroke="#a87d5c" strokeWidth="2" />
            <path d="M51 84q7 29 40 23a30 30 0 0 1-40-23" fill="#9f6246" opacity=".5"/>
            <circle cx="80" cy="84" r="26" stroke="#fff1c7" strokeDasharray="1 4" strokeWidth="4" />
            <g className="pet-blink">
              <path d="M53 84s12-17 27-17 27 17 27 17-12 17-27 17-27-17-27-17Z" fill="#fff9e4" stroke="#ad8a62" strokeWidth="2" />
              <g className="pet-gaze"><circle cx="80" cy="84" r="13" fill="#799b93"/><circle className="pet-pupil" cx="80" cy="84" r="8" fill="#283936"/><circle cx="83" cy="80" r="3" fill="#fff8da"/></g>
            </g>
            <path className="pet-smile" d="M60 88q20-26 40 0" stroke="#704f39" strokeWidth="5" strokeLinecap="round"/>
            <g className="seraph-wheel wheel-b" fill="#fff2cf" stroke="#b48b60" strokeWidth="1.5">
              {[[37,68],[54,109],[109,61],[127,98],[80,32],[80,134]].map(([x,y],i)=><g key={i} className="seraph-witness"><path d={`M${x-8} ${y}q8-10 16 0-8 10-16 0Z`} /><circle cx={x} cy={y} r="3" fill="#546b5f" stroke="none" /></g>)}
            </g>
            <path d="m80 116 0 32m-4-7 4 7 4-7" stroke="#d6b479" strokeWidth="1.5" />
          </>}
          {design === "bit" && <>
            <g className="anomaly-satellites" stroke="#cc9bf5" strokeWidth="1.5"><ellipse cx="80" cy="83" rx="68" ry="22" transform="rotate(-22 80 83)" /><circle cx="20" cy="105" r="7" fill="#edb5d5" /><circle cx="144" cy="66" r="5" fill="#aee2fa" /><path d="m129 24 4 8 8 4-8 4-4 8-4-8-8-4 8-4Z" fill="#ded0fe" /></g>
            <g className="anomaly-tendrils" stroke={shell} strokeWidth="7" strokeLinecap="round"><path d="M55 105c-13 26 18 22 5 39" /><path d="M75 107c-5 23 16 23 5 42" /><path d="M97 104c21 14-6 25 12 35" /></g>
            <path d="M31 94c0-43 21-71 50-71 32 0 51 35 51 71 0 11-11 8-18 6-5 20-17 12-22 6-13 15-21 5-27 0-19 13-23-7-34-12Z" fill={shell} fillOpacity=".92" stroke="#b8e7c7" strokeWidth="2" />
            <path d="M35 75c4-23 25-45 48-48 21 1 40 19 43 41-11-21-26-25-43-26-21 0-37 11-48 33" fill="#eefca3" opacity=".21"/>
            <path d="M43 61c6-16 16-25 27-28" stroke="#e1ffdf" strokeWidth="3" strokeLinecap="round" />
            <g className="pet-blink">
              <path d="M47 75s13-21 32-21 34 21 34 21-15 23-34 23-32-23-32-23Z" fill="#eee6fc" stroke="#637da8" strokeWidth="2" />
              <g className="pet-gaze"><circle cx="80" cy="75" r="18" fill={`url(#${id}-eye)`} /><circle className="pet-pupil" cx="80" cy="75" r="10" fill="#333256" /><circle cx="85" cy="70" r="4" fill="#f6ffe8" /></g>
            </g>
            <path className="pet-smile" d="M60 81q20-26 40 0" stroke="#333256" strokeWidth="6" strokeLinecap="round"/>
            <path d="m55 111 2 4m50-5-2 4" stroke="#eaffd9" strokeWidth="2" />
            <g fill="#e5c5ff" className="anomaly-stars"><circle cx="20" cy="49" r="2" /><circle cx="139" cy="120" r="2" /><path d="m36 23 3 3-3 3-3-3Z" /></g>
          </>}
          {design === "luma" && <g stroke="#804365" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <g className="luma-tail">
              <path d="M90 123c27 22 43-12 57-15 7 9-5 41-36 37-13-1-19-9-21-22Z" fill="#b6a2f6" />
              <path d="M95 126q30 22 47-8" stroke="#ffeaf2" />
            </g>
            <path d="M50 96Q33 145 78 145t31-49Z" fill={shell} />
            <ellipse cx="79" cy="128" rx="20" ry="13" fill="#ffede9" stroke="none"/>
            {[0,1].map(i => <g key={i} transform={mirror(i,80)}>
              <ellipse cx="57" cy="140" rx="12" ry="7" fill={shell} />
              <path className="luma-paw" d="M56 106q-22 13-11 20 7 4 15-9" fill="#f5b3ce" />
              <g className="luma-gills" fill="#f78ab0">
                <path d="M49 53C43 22 25 5 20 17q-3 7 4 16-13-4-8 8 5 9 24 20" />
                <path d="M40 63C9 36 1 48 9 59q-8 0-4 7 7 11 31 8" />
                <path d="M39 73c-29-1-35 14-25 14q-4 12 12 6l15-11" />
                <path d="M42 54 27 29m8 37L13 57m18 24-10 4" stroke="#ffc7d6" strokeWidth="3" />
              </g>
            </g>)}
            <path d="M27 79Q27 30 80 30t53 49c0 23-25 32-53 32S27 102 27 79Z" fill={shell} />
            <path d="M29 80q10 29 58 23 27-1 43-16c-12 31-94 29-101-7" fill="#bd547e" opacity=".31" stroke="none"/>
            <path d="M83 38a10 10 0 1 0 7 14q-13 1-7-14Z" fill="#fff4ae" stroke="#c68591" strokeWidth="1.5" />
            <path d="M43 60q4-9 16-13" stroke="white" strokeWidth="4" />
            <ellipse cx="47" cy="87" rx="9" ry="4" fill="#f586aa" stroke="none" />
            <ellipse cx="113" cy="87" rx="9" ry="4" fill="#f586aa" stroke="none" />
            <PetEyes x={80} y={75} gap={26} />
            <path className="pet-mouth" d="M72 86q8 9 16 0" stroke="#773955" strokeWidth="3"/>
            <g className="luma-bubbles" stroke="#9defff" fill="#8fdcec55">
              <circle cx="121" cy="24" r="6"/><circle cx="58" cy="19" r="4"/><circle cx="142" cy="29" r="3"/>
            </g>
          </g>}
        </svg>
      </span>
    );
  }
  return (
    <>
      <span className="nova-antenna left" />
      <span className="nova-antenna right" />
      <span className="nova-orbital-ring" />
      <span aria-hidden="true" className="nova-mitt left"/>
      <span aria-hidden="true" className="nova-mitt right"/>
      <span className="nova-shell">
        <span className="nova-screen">
          <span className="nova-eyes">
            <i />
            <i />
          </span>
          <span className="nova-cheek left" />
          <span className="nova-cheek right" />
          <span className="nova-mouth" />
          <span className="nova-scan" />
        </span>
        <span className="nova-leds">
          <i />
          <i />
          <i />
        </span>
      </span>
      <span className="nova-feet">
        <i />
        <i />
      </span>
    </>
  );
}
