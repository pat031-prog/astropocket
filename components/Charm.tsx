import React from "react";

const charms={
  orbit:<><path d="M4 4l6 1 8-2 3 8-3 8-9 2-6-8Z" fill="currentColor" fillOpacity=".1"/><path d="M12 5q1 6 6 6-5 1-6 7-1-6-6-7 5 0 6-6Z" fill="currentColor"/><circle cx="4" cy="4" r="2"/><circle cx="18" cy="19" r="2"/></>,
  bell:<><path d="M5 10a7 7 0 0 1 14 0q0 4 2 6v1H3v-1q2-2 2-6Z" fill="currentColor" fillOpacity=".15"/><path d="M9 20q3 4 6 0M12 1v2M8 9q0-2 2-3"/></>,
  qr:<><path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h3v3h-3zm7 0v4m0 3h-4m-3 0v-1"/><path d="M6 6h1v1H6zm11 0h1v1h-1zM6 17h1v1H6z"/></>,
  link:<><path d="m9 15 6-6m-4-2 3-3a4.5 4.5 0 1 1 6 6l-3 3m-4 4-3 3a4.5 4.5 0 0 1-6-6l3-3"/></>,
  sun:<><circle cx="12" cy="12" r="5" fill="currentColor" fillOpacity=".35"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></>,
  planet:<><circle cx="12" cy="12" r="7.3" fill="currentColor" fillOpacity=".17"/><path d="M4.8 12C-5 21 22 14 22 7q0-2-4-1"/><path d="m17 1 .7 2.3L20 4l-2.3.7L17 7l-.7-2.3L14 4l2.3-.7Z" fill="currentColor" strokeWidth=".6"/></>,
  pet:<><path d="M7 7 5 3m12 4 2-4"/><rect x="2" y="7" width="20" height="14" rx="5" fill="currentColor" fillOpacity=".14"/><path d="M8 12v3m8-3v3m-6 2q2 2 4 0"/></>,
  expand:<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>,
  collapse:<path d="M4 9h5V4m6 0v5h5m0 6h-5v5M9 20v-5H4"/>,
  return:<path d="M8 4 3 9l5 5M4 9h10a5 5 0 1 1 0 10H9"/>,
  download:<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>,
  plus:<path d="M12 4v16M4 12h16"/>,
  play:<path d="M7 4 20 12 7 20Z" fill="currentColor"/>,
  pause:<path d="M8 5v14m8-14v14" strokeWidth="4"/>,
  stop:<rect x="5" y="5" width="14" height="14" rx="3" fill="currentColor"/>,
  send:<path d="m3 3 19 9-19 9 3-9Zm4 9h14" fill="currentColor" fillOpacity=".19"/>,
  voice:<path d="M3 10v4m4-8v12m5-15v18m5-14v10m4-8v6" strokeWidth="2.2"/>,
  heart:<><path d="M12 21 3.6 13C-2 6 7 0 12 7 17 0 26 6 20.4 13Z" fill="currentColor" fillOpacity=".32"/><path d="M5.5 9q0-2 2-2" stroke="#fff"/></>,
  star:<path d="m12 2 3.1 6.4 7 1-5.1 5 1.2 7L12 18l-6.2 3.4 1.2-7-5.1-5 7-1Z" fill="currentColor" fillOpacity=".28"/>,
  playtime:<><circle cx="12" cy="12" r="9.4" fill="currentColor" fillOpacity=".17"/><path d="M5 6q5 9 15 9M9 21Q9 6 17 4M3 12q11 2 12 8"/></>,
  rest:<><path d="M20 15A9 9 0 1 1 9 3q-3 12 11 12Z" fill="currentColor" fillOpacity=".23"/><path d="M17 3v7m-3-4h6"/></>,
  feed:<><path d="M12 8c-8-5-11 3-7 10q3 5 7 2 5 3 7-2c4-7 1-15-7-10Z" fill="currentColor" fillOpacity=".22"/><path d="M12 9q-1-7-5-7m5 4q0-5 7-5-1 5-7 5ZM7 13l1-2"/></>,
  check:<path d="m4 13 5 5L20 6" strokeWidth="2.6"/>,
  spark:<path d="M12 1q1 10 11 11-10 1-11 11Q11 13 1 12 11 11 12 1Z" fill="currentColor" fillOpacity=".5"/>,
  bolt:<path d="M14 2 4 14h7l-1 8 10-12h-7Z" fill="currentColor" fillOpacity=".4"/>,
  leaf:<path d="M6 18Q-1 6 21 3q0 20-15 15Zm-3 3 12-12"/>,
  bubble:<><circle cx="9" cy="14" r="7" fill="currentColor" fillOpacity=".2"/><circle cx="18" cy="6" r="3"/><path d="M5 13q0-2 3-3"/></>,
  question:<><path d="M6 8a6 5 0 1 1 9 4q-3 1-3 4"/><circle cx="12" cy="20" r="1" fill="currentColor"/></>,
  copy:<><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M4 16Q2 16 2 13V5q0-3 3-3h9q2 0 2 2"/></>,
  search:<><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></>,
  up:<path d="M12 21V4m-7 7 7-7 7 7"/>,
  down:<path d="M12 3v17m-7-7 7 7 7-7"/>,
  right:<path d="M3 12h17m-6-6 6 6-6 6"/>,
  flower:<><path d="M12 6C14-2 22 3 17 9c9-2 6 9-1 7 3 7-7 8-7 1-8 3-9-7-2-7C1 2 10 0 12 6Z" fill="currentColor" fillOpacity=".4"/><circle cx="12" cy="12" r="3"/></>,
  drawing:<><rect x="2" y="4" width="20" height="16" rx="4"/><circle cx="8" cy="9" r="1.6"/><path d="m3 17 5-4 3 2 5-6 5 6"/></>,
  eye:<><path d="M2 12Q12-2 22 12 12 26 2 12Z"/><circle cx="12" cy="12" r="3.6" fill="currentColor" fillOpacity=".42"/></>,
};
export type Mark=keyof typeof charms;
export function Charm({name,size=19}:{name:Mark;size?:number}){
  return <svg width={size} height={size} viewBox="0 0 24 24" className={"charm mark-"+name}
    fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{charms[name]}</svg>;
}
