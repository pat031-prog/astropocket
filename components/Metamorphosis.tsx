import React from "react";
import type {Companion} from "../services/personality";

// Rear appendages follow the same body pivot as the original character.
export default function Metamorphosis({design,level}:{design:Companion;level:number}){
  if(!level)return null;
  const second=level>=2,third=level>=3;
  return <svg className={"morph morph-"+design} aria-hidden="true" viewBox="0 0 160 160" fill="none" stroke="#30204e" strokeLinejoin="round" strokeLinecap="round" strokeWidth="2.5">
    {third&&<g className="royal-orbit" stroke="currentColor">
      <ellipse cx="80" cy="82" rx="100" ry="70" strokeDasharray="2 8" transform="rotate(-28 80 82)"/>
      {[0,1,2,3].map(i=><path key={i} transform={"rotate("+i*90+" 80 82)"} d="m80-8 3 9 9 3-9 3-3 9-3-9-9-3 9-3Z" fill="#fff5ab" strokeWidth="1.4"/>)}
    </g>}
    {[false,true].map(flip=><g key={String(flip)} transform={flip?"translate(160 0) scale(-1 1)":undefined}>
      <g className="morph-fin">
        {design==="classic"?<>
          <path d="M39 98 6 79l-12 17 36 25Z" fill="#9378ef"/>
          <path d="M32 95 9 85l-5 8 24 12" stroke="#89fff1" strokeWidth="4"/>
          <circle cx="4" cy="83" r="7" fill="#ffda85"/>
          {second&&<><path d="M13 83-6 51l24 14 13 23Z" fill="#91ecff"/><path d="M14 70 3 62" stroke="#fffbd5"/></>}
          {third&&<path d="m-6 71-16-24 14 3 8 15Z" fill="#ffd478"/>}
        </>:design==="mimo"?<>
          <path d="M34 110Q5 122-8 91q33-8 42 19" fill="#89f6af"/><path d="M2 96q9 3 21 11" stroke="#36755c"/>
          {second&&<path d="M19 105Q-6 82 10 48" stroke="#abf589" strokeWidth="5"/>}
          {second&&<g transform="translate(11 51)">{Array.from({length:5},(_,i)=><ellipse key={i} transform={"rotate("+i*72+")"} cy="-10" rx="8" ry="11" fill={third?"#ffa8da":"#fff3af"}/>)}<circle r="7" fill="#ffc24e"/></g>}
          {third&&<path d="M18 87Q-16 87-22 64q26-6 40 23Z" fill="#a4f7d1"/>}
        </>:design==="pocket"?<>
          <path d="M44 108 0 124 9 103-15 97 21 78 15 97 40 94Z" fill="#ffdf57"/><path d="m-3 96 13-6m-1 25 19-11" stroke="#fffadb" strokeWidth="3"/>
          {second&&<path d="M31 89 5 79l5-9-21-24 30 10 17 23Z" fill="#89ecff"/>}
          {third&&<path d="m4 64-23-16 4-9-5-16L5 45l-9 2Z" fill="#fff798"/>}
        </>:design==="orbit"?<>
          <path d="M46 100Q3 130-12 76L6 83 2 66Q37 80 46 100Z" fill="#ffe8b0"/>
          <path d="M0 86q18 10 27 11" stroke="#c57a51"/>
          {second&&<><path d="M33 84Q-3 73-7 27q16 16 22 16l-2-18q22 20 20 59Z" fill="#fff6d4"/><path d="m8 48 13 20" stroke="#df9951"/></>}
          {third&&<><path d="M-16 63Q1 44 17 63 1 81-16 63Z" fill="#ffc455"/><circle cx="1" cy="63" r="6" fill="#76eeea"/></>}
        </>:design==="bit"?<>
          <path d="M26 103 8 118-6 98 12 80Z" fill="#ab8aff"/><path d="m-6 98 18 1 14 4M12 80v19l-4 19" stroke="#7ffae8"/>
          {second&&<><path d="M27 55-4 80-10 46 10 31Z" fill="#92ffec"/><path d="M-8 47 8 53 10 33M8 53l-9 24" stroke="#8053b3"/></>}
          {third&&<><path d="m-17 75 9 11-10 10-9-11Z" fill="#ffa7dc"/><circle cx="20" cy="24" r="5" fill="#ffce87"/></>}
        </>:<>
          <path d="M36 113Q5 138-9 99 6 88 36 113Z" fill="#7ceefb"/><path d="M-3 103q14 2 21 9" stroke="#f7fdff"/>
          {second&&<><path d="M21 102Q-19 88-10 52q17 26 40 22Z" fill="#ff9ec7"/><path d="M-3 72q6 13 18 16" stroke="#fff9c3"/></>}
          {third&&<><path d="M8 66Q-15 43 9 24q-2 16 17 31" fill="#b3adff"/><circle cx="-8" cy="118" r="6" stroke="#fff" fill="#82edff99"/></>}
        </>}
      </g>
    </g>)}
  </svg>;
}
export function Jewel({level}:{level:number}){
  return <svg className="morph-gem" viewBox="0 0 56 28" aria-hidden="true" stroke="#352148" strokeWidth="2" strokeLinejoin="round">
    {level===3?<path d="m4 6 13 6L28 1l11 11L52 6l-5 14-19 6-19-6Z" fill="#ffcd70"/>:
      <path d="M3 5Q28 22 53 5l-5 9q-20 13-40 0Z" fill="#ffdd9c"/>}
    <path d="m28 6 9 10-9 10-9-10Z" fill="currentColor"/><path d="m24 15 4-5" stroke="#fffad4" strokeWidth="3"/>
  </svg>;
}
