import React from "react";
import type {AppTheme} from "../services/appearance";

// A small landing place with a common waterline. Local materials pick up the light of each shore.
function Pier(){
  return <>
    <path fill="#493451" d="M27 30h12v29H27zM155 30h12v28h-12zM10 32h171v13H10z"/>
    <path d="M5 29 26 8h136l25 21v9H5Z" fill="#834861" stroke="#422942" strokeWidth="2"/>
    {[0,1,2,3,4].map(i=><g key={i}>
      <path fill={i%2?"#ed9e7b":"#ffc695"} stroke="#854355" strokeWidth=".9"
        d={"M"+(25-i*4)+" "+(9+i*4.5)+"h"+(137+i*9)+"l5 4h-"+(146+i*9)+"Z"}/>
      <path d={"M"+(33-i*4)+" "+(11+i*4.5)+"h"+(i*3+9)+"m6 0h4"} stroke="#fff5cb" opacity=".71"/>
    </g>)}
    <path d="M6 33h180" stroke="#ffe7bc" strokeWidth="2"/>
    {[12,172].map(x=><g key={x} transform={"translate("+x+" 13)"}>
      <path d="M0 0h10v26H0Z" fill="#8d485e" stroke="#563453" strokeWidth="1.5"/>
      <path d="M0 6h10M0 9h10M2 12v12" stroke="#ffc2a0" strokeWidth="1.7"/>
      <ellipse cx="5" rx="5.6" ry="2" fill="#ffdeab" stroke="#64334e"/>
    </g>)}
    <path d="M20 50h26m104 1h28M26 55h16m112 0h11" stroke="#fff3d1" opacity=".82"/>
  </>;
}
function Garden(){
  return <>
    <path fill="#0c4549" d="M5 29Q21 10 70 6L61 19 88 5Q145 2 177 20T136 45Q52 51 7 35Z"/>
    <path fill="#50966b" stroke="#b4db86" strokeWidth="1.3" d="M6 29Q21 12 69 7L58 19 88 5Q148 5 177 20T138 39Q54 47 7 31Z"/>
    <path fill="#80b973" d="M8 28Q25 13 66 8L57 18ZM53 39l31-12 42 13ZM129 24l21-10 25 8Z"/>
    <path d="M60 21l-26 1m27 2L18 34m71-11-12 15m20-16 41 15m-8-14 44 5" fill="none" stroke="#b2d983" strokeWidth="1.5"/>
    <path d="M5 39h18m6 3h8m103 3h44M39 48h36m8 2h12" stroke="#c9ffdf"/>
    {[[28,28,1],[166,19,.65],[153,34,.4]].map(([x,y,k])=><g key={x} transform={"translate("+x+" "+y+") scale("+k+")"}>
      <path d="M0 0Q-13 0-14-8L-6-6Q-7-13 0-17L6-7 14-9Q14-1 0 0" fill="#ffe3cd" stroke="#813e63"/>
      <path d="M0-1Q-7-3 0-12Q7-5 0-1M-1 0Q-7-1-10-5Q-4-4-1 0" fill="#ff91a0"/>
      <circle cx="0" cy="-3" r="2.2" fill="#ffc052"/>
    </g>)}
  </>;
}
function Quarry(){
  return <>
    <path d="M10 36 24 21 65 10 96 14 127 6 171 17 184 35 157 45 65 48 18 44Z" fill="#473249" stroke="#2b2541" strokeWidth="2"/>
    <path d="M12 33 29 19 70 10 99 14 126 6 170 17 179 27 147 33 28 37Z" fill="#bb6f56"/>
    <path d="M12 34 38 23 70 10 27 18ZM171 16l-45-10-22 9 49 1-22 11ZM76 30 22 37l82-4Z" fill="#f4ad72"/>
    <path d="M32 37l18 7h17l12-11M121 34l-3 12 29-4 4-10M154 31l29 4-18-5" fill="#743e47"/>
    <path d="M20 47h38m8 2h9m43-1h48m-7-3h21" stroke="#ffd19b"/>
    <path d="M31 28V5h3v23m0-21 13 4-13 4" fill="#fcc984" stroke="#683e4d"/>
    <path d="M157 29l-4-10 5-8 4 9-1 8 5-7 5 1-4 7Z" stroke="#305653" fill="#72c7aa"/>
  </>;
}
function Jetty(){
  return <>
    <path d="M24 10H168L186 24 171 41H20L6 27Z" stroke="#171a3b" fill="#242442" strokeWidth="2"/>
    <path d="M25 10H167L185 24 165 34H24L7 26Z" fill="#615681" stroke="#a498be" strokeWidth="1.5"/>
    <path d="M26 14h138l10 9-15 6H28l-9-5Z" fill="#39375f" stroke="#9987aa"/>
    <path d="M13 27h31l6 5h94l7-5h30" stroke="#eab695" fill="none"/>
    <path d="M25 36h20m103 0h20" stroke="#63e5e3" strokeWidth="2" className="mooring-light"/>
    <path d="M52 36h86v6H52Z" fill="#373150"/>
    {[29,45,148,162].map(x=><path key={x} d={"M"+x+" 45h8m-5 3h2m-7 4h6"} stroke="#96fbf0" opacity=".68"/>)}
    <path d="M27 20v-6m137 6v-6M19 24h9m136 0h9" stroke="#ffc384" strokeWidth="2"/>
    {Array.from({length:10},(_,i)=><path key={i} d={"M"+(63+i*7)+" 37l-2 3"} stroke="#131d35" strokeWidth="2"/>)}
  </>;
}
export function Shore({world}:{world:AppTheme}){
  const Landing={nebula:Jetty,garden:Garden,bloom:Pier,observatory:Quarry}[world];
  return <span className="landing" aria-hidden="true">
    <svg viewBox="0 0 192 60" fill="none" strokeLinejoin="round"><Landing/></svg>
  </span>;
}
