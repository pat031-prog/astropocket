import React from "react";
import type {Companion} from "../services/personality";
export function Island({rock,lit,variant}:{rock:boolean;lit:boolean;variant:number}){
  return <svg className="islet" viewBox="0 0 84 80" aria-hidden="true" strokeLinejoin="round">
    <ellipse cx="42" cy="67" rx="28" ry="5" fill="#11082b" opacity=".44"/>
    <g stroke="#201c43" strokeWidth="2.3">
      <path d="M6 37 11 56 27 64 38 72 47 64 61 62 73 54 78 37" fill="#423865"/>
      <path d="m13 49 6 10 12 5-4-12m26 0-6 13 9-3 6-9" fill="#695295" strokeWidth="1"/>
      <path d="m5 29 14-11 43-2 16 12v14L66 52l-48 2L6 45Z" fill={lit?"#328297":"#373b6a"}/>
      <path d="M5 29 18 14 62 13 78 28 78 36 64 46 18 47 5 38Z" fill={lit?"#acefef":"#676693"} stroke={lit?"#fffdda":"#b5bce4"}/>
      <path d="m11 30 10-11 38-1 13 12-1 4-10 7-40 1-10-6Z" fill={lit?"#78c7d4":"#53517f"} stroke={lit?"#51a4b8":"#8684ac"} strokeWidth="1.2"/>
    </g>
    <path d="M22 15h21m18 0 11 11M14 45l7 4h16" fill="none" stroke="#fffad7" opacity=".8" strokeWidth="2" strokeLinecap="round"/>
    <path d="M25 29h4m-2-2v4m27 1h4m-2-2v4" stroke={lit?"#dafefc":"#948bba"} strokeWidth="1.6"/>
    {rock&&<g stroke="#252041" strokeWidth="2">
      <path d="M12 33 23 16 35 18 46 3 58 7 70 33 58 40H22Z" fill="#695880"/>
      <path d="m29 35 17-32 9 19-5 12Z" fill="#9a81a4"/>
      <path d="m12 33 11-17 5 12-4 8M45 5l12 4 7 15" stroke="#c6a7c5" fill="none"/>
      {variant%2===0?<path d="M55 34 58 24 65 18 67 29 61 36Z" fill="#e994a2"/>:<path d="M22 34 20 22 30 27 31 36Z" fill="#eeaf88"/>}
    </g>}
  </svg>;
}
export function Gem(){
  return <svg className="light-gem" viewBox="0 0 48 54" aria-hidden="true" strokeLinejoin="round">
    <path d="M24 2 42 23 24 51 6 23Z" fill="#ff963f" stroke="#522547" strokeWidth="4"/>
    <path d="M24 2 42 23 24 51 6 23Z" fill="#ffdd62" stroke="#fff2bf" strokeWidth="2"/>
    <path d="M6 23h36L24 51Z" fill="#ffa044"/><path d="M24 4 32 23 24 49 16 23Z" fill="#fff48a"/>
    <path d="M24 4 16 23H7Z" fill="#fffadf"/><path d="m25 11 2 10 7 2-8 2-2 11-2-11-7-2 7-2Z" fill="white"/>
  </svg>;
}
export function Gate({open}:{open:boolean}){
  return <svg className="light-gate" viewBox="0 0 64 72" data-open={open} aria-hidden="true" strokeLinejoin="round">
    <path d="M9 63V30C9 8 32 5 32 5s23 3 23 25v33Z" fill={open?"#92eff2":"#352c5b"} stroke="#241639" strokeWidth="8"/>
    <path d="M9 63V30C9 8 32 5 32 5s23 3 23 25v33" stroke={open?"#fff7b8":"#d2badb"} fill="none" strokeWidth="5"/>
    <path d="M5 63h54v5H5zM4 30h11v5H4zm44 0h11v5H48z" stroke="#432650" fill="#f1bb79" strokeWidth="2"/>
    <path d="M32 1 40 10 32 20 24 10Z" fill={open?"#fff":"#ae83ba"} stroke="#422252" strokeWidth="2"/>
    {open?<path d="m32 22 4 16 11 5-11 4-4 14-4-14-11-4 11-5Z" fill="white"/>:<g stroke="#ffdf94" fill="none" strokeWidth="4"><rect x="23" y="39" width="18" height="14" rx="3"/><path d="M26 38v-4a6 6 0 0 1 12 0v5"/></g>}
  </svg>;
}
export function Rune({element}:{element:number}){
  return <svg width="46" height="46" viewBox="0 0 48 48" aria-hidden="true" stroke="#282044" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="24" cy="24" r="22" fill="#282044" stroke="#a89bbf"/>
    <circle cx="24" cy="24" r="19" stroke="#69577f" strokeDasharray="1 5" fill="none"/>
    {[
      <g><path d="M22 41Q5 35 17 17l2 7q7-7 3-17 13 9 12 18l4-5q4 17-10 21Z" fill="#ff8868"/><path d="M25 40q-8-4 1-16-1 5 5 7 1 7-6 9Z" fill="#ffe88f" stroke="none"/></g>,
      <g><path d="m6 35 12-20 5 7 7-12 12 25Z" fill="#86daba"/><path d="m23 22 7-12 7 15-6-4-3 4Z" fill="#fff2cd"/><path d="m16 34 7-12" fill="none"/></g>,
      <g stroke="#bfeaff" strokeWidth="3" fill="none"><path d="M11 20h11a5 5 0 1 0-5-5M9 26h23a5 5 0 1 0-5-5M15 32h10q7 0 4 5"/></g>,
      <g><path d="M24 6q16 19 12 26c-5 13-24 9-24-3q0-7 12-23Z" fill="#83b6ff"/><path d="M22 17q-7 10-4 13" stroke="white" strokeWidth="3" fill="none"/></g>
    ][element]}
  </svg>;
}
const charms:Record<Companion,string>={
  classic:"M-10 0H10M0-10V10M-5-5 5 5M5-5-5 5",mimo:"M0 8Q-18-3-7-8Q-2-10 0-5 7-14 10-5 12 0 0 8Z",
  pocket:"M1-10H9L2-2H9L-5 11-2 2H-9Z",orbit:"M-11 0Q0-14 11 0 0 14-11 0ZM-3 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0",
  bit:"M0-11 4-3 11 0 4 4 0 11-3 4-11 0-3-3Z",luma:"M3-10Q-4 3 10 4C-1 17-18-4 3-10Z"
};
export function Crest({design}:{design:Companion}){
  return <svg className="crest" viewBox="0 0 240 240" fill="none" stroke="currentColor" aria-hidden="true">
    <circle cx="120" cy="120" r="112" strokeDasharray="1 5" strokeWidth="4"/>
    <circle cx="120" cy="120" r="103" strokeWidth="1.5"/>
    <circle cx="120" cy="120" r="82" strokeDasharray="14 3"/>
    <g>{Array.from({length:12},(_,i)=><g key={i} transform={"rotate("+i*30+" 120 120) translate(120 26)"}>
      <path d={i%2===0?charms[design]:"M0-5 4 0 0 5-4 0Z"} fill="currentColor" fillOpacity=".35" strokeWidth="2" strokeLinecap="round"/>
    </g>)}</g>
  </svg>;
}
