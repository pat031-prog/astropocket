import { Resvg } from "@resvg/resvg-js";
import {writeFileSync} from "node:fs";
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
 <defs>
 <radialGradient id="night" cy=".7" r=".8"><stop stop-color="#804898"/><stop offset=".68" stop-color="#2b2757"/><stop offset="1" stop-color="#120f2b"/></radialGradient>
 <linearGradient id="pearl" x2=".4" y2="1"><stop stop-color="#fffbea"/><stop offset=".6" stop-color="#9cfbff"/><stop offset="1" stop-color="#9981fc"/></linearGradient>
 </defs>
 <path fill="url(#night)" d="M0 0h512v512H0z"/>
 <g fill="none" stroke="#957fee" opacity=".5"><circle cx="256" cy="256" r="204" stroke-width="4"/><circle cx="256" cy="256" r="190" stroke-width="8" stroke-dasharray="3 22"/></g>
 <g stroke="#171432" stroke-width="12" stroke-linejoin="round">
 <path d="M256 172v-62" stroke="#f8f2ff"/>
 <path fill="#ffcb64" d="m256 45 17 40 42 15-42 17-17 41-16-41-42-17 42-15Z"/>
 <path d="M151 308q-117 43-47 76l51-15m205-55q117 29 48 69l-57-14" fill="#b6baff"/>
 <path d="M111 293C90 92 420 82 401 293Q397 397 256 405 114 396 111 293Z" fill="url(#pearl)"/>
 <rect x="145" y="208" width="222" height="142" rx="70" fill="#28214d"/>
 </g>
 <path stroke="#fff9e4" stroke-width="14" stroke-linecap="round" fill="none" d="M148 210q28-40 83-43"/>
 <g fill="#92ffef"><rect x="193" y="246" width="27" height="52" rx="13"/><rect x="292" y="246" width="27" height="52" rx="13"/></g>
 <path fill="none" stroke="#ffffdc" stroke-width="9" stroke-linecap="round" d="M241 296q15 18 30 0"/>
 <path stroke="#ff8aaf" stroke-width="14" stroke-linecap="round" d="M184 308h20m104 0h20"/>
 <path fill="#ffe297" d="m399 104 10 26 24 8-24 8-10 26-9-26-25-8 25-8zm-303 47 6 18 19 6-19 6-6 18-6-18-19-6 19-6z"/>
</svg>`;
for(const width of [180,192,512])writeFileSync("public/nova-"+width+".png",new Resvg(svg,{fitTo:{mode:"width",value:width}}).render().asPng());
