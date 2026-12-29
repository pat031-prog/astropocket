// Original AstroPocket landscapes. Render with node scripts/paint-worlds.mjs.
// Pixel coordinates are intentional. No network, canvas runtime or source images.
import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync, crc32 } from "node:zlib";
const out = new URL("../public/worlds/",import.meta.url);
mkdirSync(out,{recursive:true});
const W=544,H=272,Y=180;
let frame, seed;
function reset(n) { seed=n; frame=Buffer.alloc(W*H*4); }
function rand() { seed=(Math.imul(1664525,seed)+1013904223)>>>0; return seed/4294967296; }
const int = (lo,hi)=>lo+Math.floor(rand()*(hi-lo+1));
const clamp=(t)=>Math.min(1,Math.max(0,t));
const mix=(a,b,t)=>a.map((c,i)=>Math.round(c+(b[i]-c)*clamp(t)));
const color=s=>s.trim().split(/ +/).map(c=>c.match(/../g).map(v=>parseInt(v,16)));
function px(x,y,c,a=1){
  x=Math.round(x); y=Math.round(y);
  if(x<0||y<0||x>=W||y>=H)return;
  const i=(x+W*y)*4;
  if(a<1&&frame[i+3])c=mix([frame[i],frame[i+1],frame[i+2]],c,a);
  frame[i]=c[0]; frame[i+1]=c[1]; frame[i+2]=c[2]; frame[i+3]=255;
}
function box(x,y,w,h,c,a){for(let i=0;i<h;i++)for(let j=0;j<w;j++)px(x+j,y+i,c,a);}
function oval(x,y,w,h,c,a){
  for(let j=-h;j<=h;j++){
    const r=Math.round(w*Math.sqrt(1-j*j/h/h));
    box(x-r,y+j,2*r+1,1,c,a);
  }
}
function line(x,y,u,v,c,a){
  const n=Math.max(1,Math.ceil(Math.abs(u-x)),Math.ceil(Math.abs(v-y)));
  for(let i=0;i<=n;i++)px(x+(u-x)*i/n,y+(v-y)*i/n,c,a);
}
function glow(x,y,r,c,p) {
  for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
    const d=(i*i+j*j)/r/r;
    if(d<1)px(i+x,j+y,c,p*(1-Math.sqrt(d))**2);
  }
}
function star(x,y,r,c){
  box(x-r,y,r*2+1,1,c);box(x,y-r-1,1,r*2+3,c);
  if(r>2) box(x-1,y-1,3,3,c);
}
function save(id) {
  function size(v){const b=Buffer.alloc(4);b.writeUInt32BE(v);return b;}
  function chunk(t,data){
    const buf=Buffer.concat([Buffer.from(t),data]);
    return Buffer.concat([size(data.length),buf,size(crc32(buf))]);
  }
  const bytes=Buffer.alloc(H*(W*4+1));
  for(let i=0;i<H;i++)frame.copy(bytes,i*(W*4+1)+1,i*W*4,(i+1)*W*4);
  writeFileSync(new URL(id+".png",out),Buffer.concat([
    Buffer.from([137,80,78,71,13,10,26,10]),
    chunk("IHDR",Buffer.concat([size(W),size(H),Buffer.from([8,6,0,0,0])])),
    chunk("IDAT",deflateSync(bytes,{level:9})),chunk("IEND",Buffer.alloc(0))
  ]));
}
// Midtones carry the atmosphere. Reserve the lightest three values for glints and windows.
const tones={
  nebula:[
    "101433 32316b 955b94 f3a38d fff0cf 774f85 4e416e 302d5c 201e41 11132e 6bcbd2 e77c89 fbb465 ffc78e",
    "485694 859bd5 e9c4d8 ffdec0 fff8dd b484a3 78729d 535785 353c69 222346 7bd7dc ef8d89 f6b669 ffd292"],
  garden:[
    "071a2a 164351 438580 bbd992 fff7c5 30706c 295e5d 184747 123135 071f2b 72bb91 cae08a f3b861 fce49f",
    "428ca5 95d3c8 dce7ae fce5a6 fffae0 8ab79d 518e80 336e67 1d4d4c 133039 8cbc73 d1de82 fb8569 fff2bb"],
  observatory:[
    "0e1931 224158 8c7582 f1a16c fff0d1 936676 64465b 393449 252535 11192e 74a59d c26346 f3955a ffdca0",
    "466c90 8cb8c6 f2be98 fff0be fff7db d99071 a55951 66455b 363550 222038 6db6b8 d96949 f2ad55 ffe88e"],
  bloom:[
    "272048 68477b c97591 ffa77b fff6de 92547e 69446c 433865 2b2852 151e3c 62c1ba ea809f ffbc64 ffdc92",
    "428cc2 95d7ed ffc9b2 fff2c5 fffff2 e79a98 b27289 655e86 35546d 183654 5ebdbe ff7e9b ffb94c fff5b4"]
};
const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const stepTone=(x,y,f,n)=>Math.floor(clamp(f)*n+(bayer[(x&3)+(y&3)*4]+.5)/16)/n;
for(const [world,pair] of Object.entries(tones))pair.forEach((values,day)=>{
  const [top,mid,low,base,white,far,stone,hill,deep,ink,trim,accent,petal,sun]=color(values);
  const id=world+"-"+(day?"light":"dark");
  const city=world==="nebula",forest=world==="garden",peak=world==="observatory",club=world==="bloom";
  const sx=city?395:forest?151:peak?377:151, sy=city?75:forest?83:peak?91:92;
  reset(9023);
  for(let y=0;y<Y;y++)for(let x=0;x<W;x++){
    const t=(y+8*Math.sin(x/90)+4*Math.sin(x/57))/Y;
    const sky=t<.48?mix(top,mid,stepTone(x,y,t/.48,34)):t<.87?mix(mid,low,stepTone(x,y,(t-.48)/.39,36)):mix(low,base,stepTone(x,y,(t-.87)/.13,18));
    px(x,y,sky);
  }
  // Keep the halo registered with the disc even when the landscape crops to portrait.
  glow(sx,sy,153,sun,day?.21:.1);
  if(!day||city){
    // A broken band of dust, aligned with the planes of the capital's rings.
    for(let k=0;k<1220;k++){
      const x=int(0,W),y=Math.round(133-x*.275+int(-43,43)*rand());
      px(x,y,k%4?white:trim,rand()*(day?.14:.28));
    }
    for(let i=0;i<(day?47:190);i++){
      const x=int(0,W-1),y=int(0,Y-32);
      px(x,y,i%3?white:trim,.18+.65*rand());
      if(i%43===0){glow(x,y,6,white,.31);star(x,y,1,white);}
    }
  }
  const R=city?45:peak?23:forest?19:27;
  const atmosphere=frame;
  frame=Buffer.alloc(W*H*4);
  // Orthographic sphere. Bands follow latitude and the rings cast a thin shadow.
  for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){
    const d=(x*x+y*y)/R**2;if(d>1)continue;
    const z=Math.sqrt(1-d),u=(x*.944-y*.33)/R,v=(x*.33+y*.944)/R;
    const lat=v*.978-z*.208;
    const swirl=Math.sin(14*u+Math.cos(lat*16))*.36+Math.sin(21*lat+5*u)*.61;
    const band=Math.sin(lat*31+swirl)*.16+Math.sin(lat*63+swirl)*.12+Math.sin(lat*8)*.22;
    const lit=clamp(.51*z-.63*x/R-.55*y/R+.16);
    let c=city?mix(accent,sun,stepTone(x,y,.49+band,7)):mix(sun,white,1-(y/R+1)*.34);
    if(city){
      c=mix(mix(mid,far,.48),c,stepTone(x,y,lit,9));
      if(v>.17&&v<.23&&u>.04)c=mix(c,hill,.33);
      if(d>.939)c=mix(c,white,lit*.76+.1);
    }
    px(sx+x,sy+y,c);
  }
  if(city){
    for(let y=-45;y<=45;y++)for(let x=-91;x<=91;x++){
      const u=.944*x-.33*y,v=.33*x+.944*y;
      const r=Math.hypot(u,v/.211);
      if(r<53||r>87||(r>66&&r<70)||(r>77&&r<81))continue;
      if(x*x+y*y<=R*R&&v<0)continue;
      const shade=clamp(.48+.32*Math.sin(r*2.6)-u/188);
      px(sx+x,sy+y,mix(mix(far,accent,.54),white,shade),.78);
      const i=((sx+x)+(sy+y)*W)*4;
      if(x*x+y*y>R*R)frame[i+3]=r>81?95:205;
    }
  }
  save(id+"-planet");
  frame=atmosphere;
  // Bright edges break up into short horizontal brush strokes in the lee.
  function bank(cx,baseY,width,height,depth){
    const formations=Array.from({length:22},()=>[int(-width,width),int(6,Math.floor(width*.47)),rand()*.67+.33]);
    const wash=day?mix(white,low,.21):mix(mid,low,.65);
    const dark=mix(mid,stone,day?.17:.43);
    for(let i=-width;i<width;i++){
      const envelope=1-(i/width)**2;
      const h=formations.reduce((m,[u,w,l])=>Math.max(m,l*Math.sqrt(clamp(1-((i-u)/w)**2))),0);
      const x=cx+i,b=baseY+Math.round(i*.014+1.1*Math.sin(x*.07));
      const count=Math.floor(h*envelope*height+Math.sin(x*.33)*.95+rand());
      for(let j=0;j<count;j++){
        const f=j/count;
        const lobe=.46+.19*Math.sin(x*.075)+.1*Math.cos(x*.31);
        const edge=count-j;
        let col=f<lobe?mix(dark,wash,.25):f<.76?mix(dark,wash,.48):wash;
        if(j===0)col=mix(wash,base,.38);
        if(edge<3)col=mix(wash,day?white:petal,edge===1?.63:.26);
        px(x,b-j,col,depth*(.55+f*.43));
      }
    }
    for(let j=0;j<16;j++)box(cx+int(-width,width),baseY+int(0,9),int(3,39),1,wash,rand()*.52);
  }
  if(city){
    bank(29,96,80,30,.65);bank(485,114,112,30,.7);
    bank(130,142,92,26,.58);bank(330,137,100,17,.42);
  }else if(forest){
    bank(51,116,122,34,.72);bank(457,109,91,48,.75);bank(211,139,96,16,.42);
  }else if(peak){
    bank(104,85,118,23,.65);bank(417,120,120,17,.69);bank(510,91,66,12,.62);
  }else{
    bank(45,85,100,42,.9);bank(433,108,114,53,.96);bank(324,131,130,29,.76);bank(149,127,108,15,.67);
  }
  // Echo the actual painted sky and fragment the reflections into short strokes.
  for(let y=Y;y<H;y++){
    const t=(y-Y)/(H-Y);
    const offset=Math.sin(y*.4)*3+Math.sin(y*.17)*7;
    for(let x=0;x<W;x++){
      const dist=Math.abs(x-sx+offset);
      const light=clamp(1-dist/(26+36*t+Math.sin(y*3.1)*11));
      const sample=4*(x+W*(Y-1-Math.floor(t*118)));
      const reflected=[frame[sample],frame[sample+1],frame[sample+2]];
      const sea=mix(mix(low,trim,.31),hill,stepTone(x,y,t**.58,18));
      px(x,y,mix(mix(sea,reflected,.31),sun,light**2*(day?.85:.32)));
    }
    for(let i=0;i<18;i++){
      const x=int(0,W),sunlit=Math.abs(x-sx)<int(2,32);
      box(x,y,int(1,Math.round(5+16*t)),1,sunlit?white:i%2?trim:hill,rand()*(sunlit?.73:.28));
    }
  }
  save(id+"-sky");
  reset(4315);
  function mountains(scale,c,side,off){
    let delta=0;
    for(let x=0;x<W;x++){
      delta=delta*.89+rand()*2-1;
      const f=x+off;
      const h=(.46+.21*Math.cos(f*.039)+.13*Math.sin(f*.097)+.045*Math.sin(f*.22)+.22*Math.cos(f*.011))*scale;
      const height=Math.round(Math.max(4,h+delta));
      const slope= Math.sin(f*.039)-.6*Math.cos(f*.097);
      const edge=height*(.38+.22*slope);
      for(let y=0;y<height;y++){
        const tint=clamp((y/height)*.12+(slope>.5&&y>edge?.34:0)+(slope>1.2&&y>edge?.28:0));
        px(x,Y-1-y,peak&&height>scale*.73&&y>height*.8+rand()*3?mix(side,sun,.44):mix(c,side,tint));
      }
    }
  }
  mountains(peak?92:55,far,base,81);mountains(peak?74:38,stone,far,12);mountains(25,hill,stone,196);
  function pine(x,y,h,c,shine){
    box(x,y-h,1,h,deep);
    for(let j=1;j<h*.9;j++){
      const d=Math.round(j*.2*(.5+(j%9)/12)+rand());
      box(x-d,y-h+j,1+d*2,1,c);
      if(rand()>.18)box(x-d,y-h+j,int(1,1+Math.floor(d/2)),1,shine);
    }
  }
  function mast(x,y,h){
    line(x,y,x,y-h,ink);box(x-1,y-h*.66,3,Math.round(h*.3),deep);px(x,y-h,petal);px(x,y-h+3,white);
  }
  function tower(x,y,w,h,c){
    const b=y-h;
    box(x,b,w,h,c);box(x,b,2,h,stone);box(x+1,b-4,w*.65,4,c);box(x,b,w,1,accent);
    if(h>40)mast(x+3,b,19);
    for(let i=3;i<w-1;i+=3)for(let j=4;j<h-2;j+=5)if(rand()<.44)box(x+i,b+j,1,2,rand()<.54?sun:trim);
    if(w>10)box(x+w-4,b+4,1,h*.54,trim);
  }
  if(city){
    for(let i=0;i<78;i++){
      const x=int(0,W);tower(x,Y,int(4,12),int(5,25),i<45?hill:deep);
    }
    for(const x of [30,56,92,117,162,372,408,426,468,500]){
      const h=int(25,60);tower(x,Y,int(10,23),h,deep);
      box(x+1,Y,int(2,8),int(3,9),deep);
      for(let i=0;i<15;i++)box(x+int(-7,7),Y+int(0,30),int(1,6),1,i%2?trim:accent);
    }
    for(const x of [99,445]){
      tower(x,Y,10,79,ink);tower(x+8,Y,6,63,deep);mast(x+4,102,28);
      for(let i=0;i<3;i++)box(x-3,113+i*3,16,1,i===0?white:trim);
    }
    line(0,164,202,170,deep);line(345,170,W,155,deep);
  }
  if(forest)for(let x=0;x<W;x+=int(2,5))pine(x,Y,int(8,32),deep,hill);
  if(peak||forest){
    for(const x of [123,424]){
      const y=Y-18;
      oval(x,Y-3,53,9,deep);
      box(x-28,y,56,19,ink);box(x-26,y+2,52,12,stone);
      for(let i=-21;i<25;i+=8)box(x+i,y+5,3,6,sun);
      if(peak){
        const r=x===123?30:19;
        oval(x,y,r,r,deep);oval(x,y,r-2,r-2,accent);
        for(let i=-r;i<=r;i++)for(let j=-r;j<=0;j++)if(i*i+j*j<(r-1)**2){
          const f=i/Math.sqrt(r*r+1-j*j);
          px(x+i,y+j,f<-.84?petal:f<-.53?accent:f<-.43?sun:f<-.19?accent:f<.17?stone:f<.25?accent:hill);
        }
        line(x,y-6,x+28,y-40,ink);line(x+1,y-6,x+29,y-40,sun);line(x+2,y-6,x+30,y-40,deep);
        box(x+25,y-42,8,4,petal);box(x-32,y,64,4,ink);box(x-29,y+1,58,1,sun);
        box(x-25,y+4,50,14,deep);for(let i=-21;i<25;i+=7)box(x+i,y+6,3,9,petal);
      }else{
        for(let j=0;j<18;j++)box(x-34+j,y-j,68-2*j,1,j%4===1?petal:accent);
        box(x-12,y-24,4,10,deep);box(x-34,y,68,2,deep);
        pine(x-32,Y,49,ink,hill);pine(x+22,Y,38,deep,stone);
      }
    }
  }
  if(club){
    for(const x of [358,380,408,436,449,469]){
      const h=int(22,48);
      box(x,Y-h,22,h,accent);box(x+2,Y-h,15,h,white);
      for(let j=4;j<h;j+=6){box(x,Y-h+j,22,2,stone);box(x+1,Y-h+j,16,1,trim);}
      box(x-2,Y-h-2,24,3,petal);box(x+5,Y-h-7,12,5,white);
    }
    for(let i=0;i<18;i++)oval(int(339,540),176,int(5,12),int(6,15),hill);
    for(const x of [121,164,380]){
      const y=Y+int(4,22);
      box(x-7,y,15,2,deep);line(x,y,x,y-17,ink);
      for(let j=1;j<15;j++)box(x+1,y-17+j,Math.ceil(j*.54),1,j>11?accent:white);
    }
  }
  // Each place has a landmark, with features along the inner shoreline for portrait framing.
  if(city){
    for(const [x,y] of [[151,121],[397,132]]){
      for(let i=0;i<54;i++){
        const w=Math.round(2+9*Math.pow(i/54,2));
        box(x-w,y+i,w*2,1,deep);px(x-w,y+i,trim);
        if(i%6===0)box(x-w,y+i,w*2,1,stone);
      }
      box(x-1,y-31,3,36,deep);box(x,y-30,1,28,trim);
      star(x,y-32,2,petal);
      for(const [h,w] of [[4,10],[0,19],[-3,16],[-6,11]]){
        oval(x,y+h,w,4,ink); oval(x,y+h-1,w-1,3,h===0?trim:stone);
        box(x-w+2,y+h,2*w-3,1,h===0?white:accent);
      }
      for(let i=-17;i<=17;i+=4)box(x+i,y,1,2,ink);
      for(let i=0;i<11;i++)box(x+int(-11,8),Y+int(2,33),int(1,7),1,i%3===0?white:trim);
    }
    for(let x=0;x<208;x++){
      const y=Math.round(155+8*Math.sin(x*.021));
      box(x,y,1,3,ink);px(x,y,accent);if(x%23===0)box(x,y+3,2,Y-y-2,deep);
    }
  } else if(forest){
    for(const [x,y] of [[180,183],[384,191]]){
      oval(x,y,24,4,hill);oval(x,y-2,23,4,trim);
      box(x-3,y-34,7,33,ink);box(x-1,y-27,2,19,stone);
      for(const dir of [-1,1])line(x,y-19,x+dir*14,y-31,ink);
      for(let j=0;j<38;j++){
        const u=x+int(-18,18),v=y-34+int(-13,3)+Math.round(Math.abs(u-x)*.43);
        oval(u,v,8,7,deep);oval(u,v-3,7,6,hill);oval(u-1,v-5,6,4,stone);
        box(u-1,v-9,4,1,trim);
      }
      for(let i=0;i<16;i++)star(x+int(-17,17),y-int(23,48),i%6?0:1,sun);
      line(x+6,y-24,x+6,y-15,ink);box(x+4,y-14,5,6,petal);box(x+5,y-13,3,4,white);
      box(x+3,y-15,7,1,ink);box(x+4,y-8,5,1,ink);
    }
    for(let j=0;j<76;j++){
      const x=j%2?int(45,190):int(352,499),y=int(194,243);
      oval(x,y,int(2,7),1,hill);box(x-2,y-1,4,1,trim);
      if(j%6===0){oval(x,y-3,2,1,petal);px(x,y-4,white);}
    }
  } else if(peak){
    for(const [x,y] of [[170,159],[390,171]]){
      box(x-5,y-35,11,Y-y+34,deep);box(x-3,y-33,4,34,stone);
      for(let j=0;j<3;j++)box(x-6,y-17+j*8,13,2,accent);
      for(let i=-9;i<=9;i++)box(x+i,y-29,1,8,Math.abs(i)>7?ink:i%4?petal:accent);
      for(let j=0;j<10;j++)box(x-10+j,y-30-j,21-2*j,1,j<2?ink:accent);
      box(x,y-47,1,10,ink);star(x,y-47,2,sun);
      oval(x,Y-2,17,3,deep);
    }
    // Viaduct across the copper bay.
    for(let x=0;x<203;x++){
      const d=((x%38)-19)/18,arch=Math.round(23-19*Math.sqrt(clamp(1-d*d)));
      const y=164+Math.round(x*.03);
      box(x,y,1,arch,deep);px(x,y+arch,accent);px(x,y,petal);
    }
  } else {
    const x=164,y=145;
    for(let j=0;j<36;j++)box(x-2,y+j,5,1,j%5?hill:trim);
    line(x-18,Y,x,y,hill);line(x+18,Y,x,y,hill);
    for(let ring of [23,26])for(let a=0;a<6.29;a+=.025)px(x+ring*Math.cos(a),y+ring*Math.sin(a),ring>23?white:stone);
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6,u=Math.round(x+25*Math.cos(a)),v=Math.round(y+25*Math.sin(a));
      line(x,y,u,v,white);oval(u,v,3,3,hill);oval(u,v-1,3,2,[trim,accent,petal][j%3]);px(u-1,v-2,white);
    }
    oval(x,y,5,5,accent);star(x,y,2,white);
    for(let j=0;j<38;j++)box(x+int(-26,24),Y+int(1,25),int(1,7),1,j%2?accent:sun);
  }
  // Haze separates distant silhouettes from the sharper foreground. Geometry
  // stays registered in both palettes, even when the light changes mid-session.
  for(let x=0;x<W;x++){
    for(let y=0;y<Y;y++){
      const i=4*(x+y*W);
      if(!frame[i+3])continue;
      const f=clamp(1-Math.abs(x-272)/143);
      const tint=day?mix(low,white,.2):mix(mid,low,.45);
      px(x,y,tint,.085+f*.32+clamp((y-164)/16)*.11);
    }
  }
  const shore=frame;
  frame=Buffer.from(shore);
  for(let y=1;y<56;y++){
    const j=Y+y,depth=y/56;
    for(let x=0;x<W;){
      const run=int(1,Math.floor(3+18*depth));
      const source=Math.max(0,Math.min(W-1,x+int(-3,3)+Math.round(Math.sin(y*.89)*depth*17)));
      const i=(source+(Y-1-Math.floor(y*1.38))*W)*4;
      if(shore[i+3]&&rand()>.15+depth*.38){
        const c=mix([shore[i],shore[i+1],shore[i+2]],stone,.28);
        const alpha=(1-depth)**1.46*(day?123:167)*(.57+rand()*.43);
        for(let k=x;k<Math.min(W,x+run);k++){
          if(shore[(k+j*W)*4+3])continue;
          px(k,j,c);
          frame[(k+j*W)*4+3]=alpha;
        }
      }
      x+=run;
    }
  }
  save(id+"-shore");
  reset(92);
  function flower(x,y,r,petals){
    for(let j=0;j<7;j++)oval(Math.round(x+Math.sin(j*.897)*r*1.6),Math.round(y+Math.cos(j*.897)*r*1.6),r,r,petals);
    oval(x,y,r,r,sun);px(x-1,y-1,white);
  }
  function palm(x,y,h,dir){
    for(let j=0;j<h;j++){
      const u=x+dir*Math.floor((j/h)**2*36);
      box(u-4,y-j,9,1,ink);box(u-3,y-j,3,1,j%6===0?hill:stone);
    }
    const cx=x+dir*36,cy=y-h;
    // Pairs of angled leaflets on an arched rib, with small gaps at the tips.
    for(const s of [-1,1])for(let i=0;i<5;i++){
      const w=[47,57,41,32,18][i]+int(-3,3), drop=[-18,10,23,46,55][i], arc=[27,24,12,18,6][i];
      const shade=[deep,ink,hill,deep,ink][i];
      for(let j=0;j<w;j++){
        const p=j/w,u=cx+j*s,v=cy+Math.round(drop*p-arc*Math.sin(Math.PI*p));
        const len=Math.floor((1-Math.abs(p-.59))*15*(1-p*.55))+int(-2,1);
        if(j%5!==0||j<6)line(u,v,u+s*len*.48,v+len,shade);
        if(j%4===1)line(u,v,u+s*len*.46,v+len*.81,mix(trim,shade,.65));
        px(u,v,i===1?trim:hill);
      }
    }
    oval(cx,cy,7,6,ink);oval(cx-4,cy+6,4,5,stone);oval(cx+3,cy+4,4,5,deep);
  }
  for(const side of [-1,1]){
    const flip=x=>side<0?x:W-1-x;
    for(let x=0;x<175;x++){
      const y=Math.round(218+(x/175)**1.95*58+Math.cos(x*.081)*3+rand()*3);
      box(flip(x),y,1,H-y,deep);
      if(forest||club)box(flip(x),y,1,int(4,15),hill);
      if(!city)for(let i=0;i<3;i++)line(flip(x),y+int(9,25),flip(x+int(-3,5)),y-int(0,10),i%2?hill:ink);
    }
    if(club)palm(flip(21),235,side<0?126:152,-side);
    if(forest){
      for(const x of [18,51,80,109,135])pine(flip(x),225+x*.15,Math.round(161-x*.9+int(-17,12)),ink,deep);
      for(let i=0;i<160;i++){
        const x=int(0,124),y=int(-8,Math.round(96-.61*x));
        oval(flip(x),y,int(6,18),int(4,10),rand()<.24?hill:deep);
      }
    }
    if(city||peak){
      for(const x of [4,38,68])tower(flip(x)-12,230,int(24,39),int(55,108),ink);
      for(let i=0;i<92;i++){
        const y=84+(1-Math.cos(i/92*Math.PI))*34+Math.sin(i/92*Math.PI)*28;
        px(flip(i),y,ink);px(flip(i),y+4,ink);
        if(i%11===0)box(flip(i),y+5,2,3,sun);
      }
      for(let j=0;j<2;j++){
        const k=j*8;
        line(flip(0),212+k,flip(162),244+k,ink);
        line(flip(0),213+k,flip(162),245+k,deep);
      }
      for(let j=8;j<159;j+=19)box(flip(j),211+j*.2,4,35,ink);
      if(peak){
        box(flip(93)-4,76,9,150,ink);box(flip(93)-2,76,2,150,accent);
        oval(flip(93),70,9,10,deep);oval(flip(93),70,6,8,petal);star(flip(93),70,3,white);
      }
    }
    // Reeds, tiny field lights and wires frame the bottom corners in portrait.
    if(forest||club){
      for(let n=0;n<33;n++){
        const x=int(45,162),y=Math.round(239+(x-77)*.29)+int(-8,7);
        for(let i=0;i<5;i++){
          const bend=int(-16,16),len=int(11,37);
          for(let k=0;k<len;k++){
            const dx=x+Math.round(bend*(k/len)**1.8);
            box(flip(dx),y-k,k/len<.74?3:1,1,i%2?ink:deep);
            if(i===2&&k>len*.5)px(flip(dx)+side,y-k,stone);
          }
        }
      }
    }else{
      for(let i=0;i<158;i++){
        const y=Math.floor(171+i*.53+18*Math.sin(i*.0199));
        px(flip(i),y,deep);
        if(i%19===5){line(flip(i),y,flip(i),y+5,ink);box(flip(i)-1,y+5,3,3,petal);px(flip(i),y+6,white);}
      }
    }
    for(let i=0;i<155;i++){
      const x=int(0,193),y=Math.floor(222+(x/185)**2*57)+int(-4,33);
      if(city)box(flip(x),y,int(6,22),int(5,17),i%4?ink:deep);
      else{
        oval(flip(x),y,int(2,9),int(1,6),[deep,hill,ink,trim][int(0,3)]);
        if((club||forest)&&i%7===0)flower(flip(x),y-int(2,10),club?int(2,5):int(1,2),i%3?accent:white);
      }
    }
  }
  if(forest||club){
    for(const side of [0,1])for(let i=0;i<23;i++){
      const u=int(65,193),x=side?W-1-u:u,y=int(242,271)+Math.round((u-130)*.31);
      const radius=club?int(2,5):int(1,3);
      line(x,y,x+3,y+14,ink);oval(x+3,y+5,3,1,trim);
      flower(x,y,radius,i%3?accent:white);
    }
  }else{
    for(const x of [146,366]){
      box(x,253,31,19,deep);box(x,253,31,2,stone);box(x+3,254,25,1,trim);
      box(x+6,249,18,4,ink);box(x+8,249,14,1,petal);
      for(let i=0;i<3;i++)box(x+3+i*8,258,4,3,i%2?trim:accent);
      if(peak)star(x+14,242,4,sun);
    }
  }
  save(id+"-front");
});
