import React, { memo, useId } from "react";
import type { NovaDesign } from "./NovaShell";
import type { NovaMood } from "../services/novaBehavior";

const palettes = {
  classic: ["#120f38","#49368e","#f093ba","#241e55","#161636","#82e0ff"],
  mimo: ["#245b6b","#83d6ac","#ffed9d","#41796a","#1c4551","#ffde7a"],
  pocket: ["#502467","#cf5970","#ffcf66","#823952","#3e2448","#fff18d"],
  orbit: ["#563f79","#f49288","#fff3b1","#99505b","#602e50","#fff3b4"],
  bit: ["#0c113e","#303096","#35c8be","#292063","#130d42","#93f6ce"],
  luma: ["#11235b","#536ab6","#ffaed4","#35396e","#1f214c","#99f7ff"],
};

function Flower({x,y,r=1,color}:{x:number;y:number;r?:number;color:string}) {
  return <g transform={`translate(${x} ${y}) scale(${r})`}>
    {[0,60,120,180,240,300].map(a=><ellipse key={a} cy="-7" rx="4.6" ry="7" fill={color} transform={`rotate(${a})`}/>)}
    <circle r="4.8" fill="#ffb640" stroke="#84472a" strokeWidth="1"/>
  </g>;
}

function NovaScene({design,mood}:{design:NovaDesign;mood:NovaMood}) {
  const id=useId().replace(/:/g,"");
  const [night,mid,light,far,near,glint]=palettes[design];
  const url=(key:string)=>`url(#${id}-${key})`;
  const lcd=design==="mimo", sea=design==="luma"||design==="bit";
  return <span className={`nova-scene scene-${design}`} data-response={mood} aria-hidden="true">
    <svg viewBox="0 0 480 320" preserveAspectRatio="xMidYMid slice" fill="none">
      <defs>
        <linearGradient id={id+"-sky"} x2="0" y2="1">
          <stop stopColor={night}/><stop offset=".57" stopColor={mid}/><stop offset=".85" stopColor={light}/><stop offset="1" stopColor={far}/>
        </linearGradient>
        <linearGradient id={id+"-water"} x2="0" y2="1">
          <stop stopColor={glint}/><stop offset=".22" stopColor={mid}/><stop offset="1" stopColor={near}/>
        </linearGradient>
        <linearGradient id={id+"-rock"} x2=".3" y2="1">
          <stop stopColor={far}/><stop offset="1" stopColor={near}/>
        </linearGradient>
        <radialGradient id={id+"-glow"}>
          <stop stopColor={glint} stopOpacity=".52"/><stop offset="1" stopColor={glint} stopOpacity="0"/>
        </radialGradient>
        <path id={id+"-spark"} d="M0-9 2-2 8 0 2 2 0 9-2 2-8 0-2-2Z" fill="currentColor"/>
        <path id={id+"-cloud"} d="M0 0q3-10 18-10 1-17 25-14 5-13 20-13 21-2 26 16 15-3 19 13 19-3 24 8Z"/>
        <path id={id+"-pine"} d="M0-55-12-24-7-26-18-9-11-12-21 1H-3V10H3V1H21L11-12 18-9 7-26 12-24Z"/>
        <pattern id={id+"-pixels"} width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 5V0H5" stroke="#163f46" strokeWidth=".7" opacity=".5"/>
        </pattern>
      </defs>
      <path d="M0 0H480V320H0Z" fill={url("sky")}/>
      <circle cx="235" cy="176" r="178" fill={url("glow")}/>
      <g className="scene-stars" fill="#fff4ce">
        {Array.from({length:82},(_,i)=><circle key={i} cx={(i*173+4)%481} cy={(i*i*31+5*i+7)%201} r={i%9===0?1.75:.86} opacity={.4+(i%4)/6}/>)}
        {[[56,70],[103,111],[146,32],[298,25],[417,156],[361,89],[444,32],[90,178]].map(([x,y],i)=>
          <use key={i} href={"#"+id+"-spark"} transform={`translate(${x} ${y}) scale(${i%2===0?.92:.54})`} color={i%2===0?"#fff2d8":glint}/>)}
      </g>
      {design==="classic" && <>
        <path d="M-20 201 57 65 138 86l36-49 121 8 51 59 70 54 75-81" stroke="#bda5ff" opacity=".36"/>
        <g transform="translate(371 84) rotate(-21)">
          <circle r="80" fill={url("glow")}/>
          <circle r="38" fill="#ffce96" />
          <path d="M-38 2Q-10 12 37-6A38 38 0 0 1-38 2" fill="#d6759f"/>
          <path d="M-35 14Q-20 31 32 16M-31-20Q-6-9 33-16" stroke="#ffe5b6" strokeWidth="4" opacity=".65"/>
          <path d="M-38-7C-123 4-9 28 57 10Q96 0 38-7" stroke="#fdeac6" strokeWidth="5"/>
          <path d="M-38-11C-145 5-5 34 68 11Q102-3 38-10" stroke="#efc9e9" strokeWidth="1.5"/>
        </g>
        <g transform="translate(95 100)" className="scene-moon"><circle r="23" fill="#b2eaff"/><path d="M-15-17A23 23 0 1 0 22 5Q-13 23-15-17" fill="#7b87dc"/><circle cx="6" cy="-10" r="6" fill="#8dcdeb"/></g>
        <path d="M-40 264Q148 163 530 239" stroke="#fff2cf" strokeWidth="4"/>
        <path d="M-40 265Q148 164 530 240V320H0" fill="#867edc"/>
        <path d="M-30 283Q230 173 532 254V320H0" fill={url("rock")}/>
        <g stroke={glint} strokeWidth="1" opacity=".37">
          <path d="M0 290Q240 193 480 262M0 310Q220 199 480 277M0 340Q230 215 480 303"/>
          {[0,1,2,3,4,5,6].map(i=><path key={i} d={`M${100+i*48} 220l${i*64-192} 118`}/>)}
        </g>
        {[0,1].map(i=><g key={i} transform={i?"translate(480 17) scale(-1 1)":undefined}>
          <path d="M0 255h38v-24h17v-29h12v-28h7v28h12v50h32v35H0Z" fill={near}/>
          <path d="M69 174v-26" stroke={near} strokeWidth="3"/><circle cx="69" cy="146" r="3" fill="#ff9190"/>
          <path d="M60 211h19m-19 8h19m-19 8h19M3 262h38m-38 8h38" stroke={glint} strokeDasharray="3 3" strokeWidth="3"/>
        </g>)}
      </>}
      {lcd && <g shapeRendering="crispEdges">
        <path fill="#ffe69e" d="M357 52h38v8h9v9h8v32h-8v9h-9v8h-38v-8h-9v-9h-8V69h8v-9h9Z"/>
        <g fill="#e2f5c7" className="scene-clouds">
          <path d="M-18 99h32V85h14V73h40v9h12v11h31v8h14v8H-18Zm315 22h48v-8h12v-11h34v9h11v11h54v8H297Z"/>
          <path d="M138 40h12v-8h25v8h23v6h-60Z"/>
        </g>
        <path d="M0 166h31v-14h52v14h27v14h24v11h213v-16h20v-17h28v-15h34v13h20v21h31v143H0" fill={far}/>
        <path d="M0 200h59v9h56v9h64v9h165v-9h68v-20h68v122H0Z" fill="#8cc263"/>
        <path d="M0 253h58v6h109v7h157v-7h92v-6h64v67H0Z" fill="#428961"/>
        <path d="M0 275h105v8h196v-8h179v45H0Z" fill={near}/>
        {[56,102,395,442].map((x,i)=><g key={x} transform={`translate(${x} ${i%2?246:258}) scale(${i%2?.84:1.2})`}>
          <path d="M-5 0v-60H5V0Z" fill="#713f39"/>
          <path d="M-30-39v-26h9v-14h10v-11h20v11h12v14h9v26h-9v10h-42v-10Z" fill={near}/>
          <path d="M-23-48v-17h8v-11h11v-8H6v16h-9v12h-10v8Z" fill="#91cb75"/>
          <path d="M7-56h9v9H7Z" fill="#ff9880"/>
        </g>)}
        {Array.from({length:14},(_,i)=><path key={i} d={`M${i*37} ${287+(i%3)*7}h7v-6h7v6h7v7h-7v7h-7v-7h-7Z`} fill={i%2?"#f8ce72":"#ffadc7"}/>)}
        <rect width="480" height="320" fill={url("pixels")}/>
      </g>}
      {design==="pocket" && <>
        <circle cx="113" cy="121" r="52" fill="#ffda93"/>
        <path d="M25 139h173m-124 12h81m-98 10h86" stroke="#ef9276" strokeWidth="4"/>
        <g className="scene-clouds" fill="#ffc18e" opacity=".77">
          <use href={"#"+id+"-cloud"} transform="translate(-22 94) scale(.88 .53)"/>
          <use href={"#"+id+"-cloud"} transform="translate(289 88) scale(1.75 .94)"/>
        </g>
        <path className="scene-bolt" d="m392 88-31 47h18l-22 50 51-65h-22l25-32" fill="#fff5b2"/>
        <path d="M0 205 109 135l98 94 168-49 79-65 41 34v161H0" fill={far}/>
        <path d="M320 211 454 115l-19 35 8 1-62 59ZM23 191l86-56-27 27 10-2-18 22" fill="#f38d66"/>
        <path d="M0 175 86 216l65 10 62 22 75-6 69-30 82-21 41-23v152H0" fill={url("rock")}/>
        {[0,28,54,76,110,354,379,411,440,475].map((x,i)=><use key={x} href={"#"+id+"-pine"} transform={`translate(${x} ${254+i%3*11}) scale(${.81+(i%4)*.36})`} fill={near}/>)}
        <path d="M0 250Q261 290 480 242V320H0Z" fill="#271939" />
        {Array.from({length:25},(_,i)=><path key={i} d={`M${i*21} ${274+i*i%27}l4-7 1 7 8-11-4 11Z`} fill={i%3?"#b95654":"#ffad56"}/>)}
      </>}

      {design==="orbit" && <>
        <g stroke="#fff0c2" opacity=".64">
          <circle cx="240" cy="165" r="132" strokeWidth="2"/>
          <circle cx="240" cy="165" r="140" strokeDasharray="1 7" strokeWidth="5"/>
          {Array.from({length:32},(_,i)=><path key={i} transform={`rotate(${i*11.25} 240 165)`} d={i%4?"M240 14v18":"M240 -4v36"} />)}
        </g>
        <g className="scene-clouds" fill="#ffe5ad">
          <use href={"#"+id+"-cloud"} transform="translate(-32 210) scale(1.9 1.4)"/>
          <use href={"#"+id+"-cloud"} transform="translate(281 185) scale(1.8 1.4)"/>
        </g>
        {[0,1].map(i=><g key={i} transform={i?"translate(480 0) scale(-1 1)":undefined}>
          <path d="M0 262V0h152c-41 12-67 30-77 71H38v191" fill={near}/>
          <path d="M0 0h134Q70 21 69 73M10 0v259" stroke="#f7b78a" strokeWidth="3"/>
          <path d="M33 73h43v11h-5v164h11v18H24v-18h14V84h-5Z" fill={url("rock")}/>
          <path d="M67 85v161m-6 0V85m-7 0v161M31 77h48m-53 177h54" stroke="#fabc87" strokeWidth="3"/>
          <path d="M99 4v85l-7 15 7 14 7-14-7-15m0 29v18" stroke={glint}/>
          <use href={"#"+id+"-spark"} transform="translate(99 137)" color="#fff6d7"/>
        </g>)}
        <path d="M0 255H480V320H0Z" fill={near}/>
        {[0,1,2,3].map(i=><path key={i} d={`M${120-i*27} ${255+i*17}h${240+i*54}v13H${120-i*27}Z`} fill={far} stroke="#ffbf88" />)}
      </>}
      {sea && <>
        {design==="luma" ? <>
          <g transform="translate(362 79)">
            <circle r="79" fill={url("glow")}/>
            <circle r="39" fill="#fff3da"/>
            <path d="M-26-29a39 39 0 1 0 64 36Q-18 26-26-29Z" fill="#e3cfee"/>
            <g fill="#c79cda" opacity=".55"><circle cx="-24" cy="12" r="6"/><circle cx="-11" cy="23" r="4"/><circle cx="18" cy="-12" r="8"/></g>
          </g>
          <path d="M0 141 38 122l40 50 36-20 61 51 164-9 63-47 35 13 43-41v115H0" fill={far}/>
          <path d="M0 156Q110 215 239 219t241-46v67H0" fill={near}/>
        </> : <>
          <g fill={glint} opacity=".23" className="scene-clouds">
            <path d="M-5 0q110 157 248 60T491 29V0Q384-22 260 32T-5 0"/>
            <path d="M-5 30q152 170 287 46t212-1v74Q400 20 301 120T-5 30"/>
          </g>
          {[0,1].map(i=><g key={i} transform={i?"translate(466 24) scale(-.83 .83)":undefined}>
            <ellipse cx="94" cy="126" rx="45" ry="72" stroke="#a580d9" strokeWidth="3" transform="rotate(22 94 126)"/>
            <path d="m89 73 23 47-23 47-23-47Z" fill="#bcacee" stroke="#e6fcff"/>
            <path d="m89 73v94l23-47Z" fill="#56439a"/><path d="m66 120 23 47 23-47-23 9Z" fill="#6be4ce" opacity=".72"/>
            <circle cx="49" cy="151" r="7" fill="#eea7e1"/>
          </g>)}
        </>}
        <path d="M0 218H480V320H0Z" fill={url("water")}/>
        <g className="scene-ripples" strokeLinecap="round">
          {Array.from({length:39},(_,i)=><path key={i} d={`M${(i*187)%480} ${221+(i*i*7)%95}h${8+i%6*7}`} stroke={i%3?glint:"#fff4cf"} opacity={i%3?.45:.82} strokeWidth={i%4===0?3:1.5}/>)}
        </g>
        {[0,1].map(i=><g key={i} transform={i?"translate(480 8) scale(-1 1)":undefined}>
          <path d="M0 190Q27 196 31 246L5 141Q60 190 55 255q14-54 51-63l-39 69q19-22 50-19l-36 36 81 28H0Z" fill={near}/>
          <path d="M-5 250q68 36 97 34l90 36H-5Z" fill={night}/>
          <path d="M17 260q60 5 92 34M33 249q0-31-10-55m53 48 14-26" stroke={glint} opacity=".6" strokeWidth="2"/>
          {[40,78,136].map((x,j)=><g key={x} transform={`translate(${x} ${245+j*29})`}><ellipse rx="22" ry="6" fill="#4aa7a7"/><Flower x={1} y={-6} r={.75} color={i?"#fff2ca":"#ffc3e1"}/></g>)}
        </g>)}
      </>}
      <g className="scene-floor">
        <ellipse cx="240" cy="265" rx="111" ry="17" fill={near} opacity=".84" stroke={glint} strokeWidth="2"/>
        <ellipse cx="240" cy="265" rx="102" ry="13" stroke={glint} strokeDasharray="6 5" opacity=".75"/>
        <ellipse cx="240" cy="262" rx="83" ry="12" fill={url("glow")}/>
      </g>
      <g className="scene-bloom">
        <path d="M0 260Q112 275 174 320H0Zm480 0Q363 277 308 320h172" fill="#25815d"/>
        {[12,48,87,134,357,396,433,468].map((x,i)=><Flower key={x} x={x} y={i<4?270+i*13:316-(i-4)*13} r={i%3?1.35:1.8} color={["#ffb1c0","#fff6df","#ffd759"][i%3]}/>)}
      </g>
      <g className="scene-wish" stroke="#ffefad" strokeWidth="2" strokeLinecap="round">
        <path d="m327 66 48-28m-296 114 72-42m189 71 49-28" strokeDasharray="42 128" />
      </g>
      <path d="M12 29V12h17m422 0h17v17M12 291v17h17m422 0h17v-17" stroke="#ffffdb" strokeWidth="2" opacity=".72"/>
    </svg>
  </span>;
}

export default memo(NovaScene);
