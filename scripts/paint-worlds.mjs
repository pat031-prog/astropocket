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
// Zenith, sky, haze, horizon, shine, far, cliffs, hills, shade, black, trim, accent, flowers, sun.
const tones={
  nebula:[
    "100e3b 3431a0 a16ee9 ff95b4 fff6db 8053ba 40328f 242165 161344 090e2a 63ecff ef72ec ffaf71 ffd498",
    "4554b0 859af1 e5bcff ffe2d6 fffce1 ab82c2 6d5ca7 464680 353469 181c45 83ffff ff96cf ffbb68 fff3ac"],
  garden:[
    "071d34 135067 38988a c4d776 fffab2 407e73 216662 17474c 113136 081d29 6dc89c b2ef69 ffd468 fbf7ad",
    "1689aa 69d4c8 f0ecad fff3c4 fffbd6 7abb99 489785 25756a 194e47 12353c 7cce74 c9e950 ff8d6c fff397"],
  observatory:[
    "04182a 09405a 77788b e89562 fff1c5 846076 4c465b 233442 142232 090f20 53bbb6 c06e44 ffb157 ffd8a2",
    "527f96 8bbfc4 ffcc90 ffedb9 fff9de d6946a 9a5260 644158 353451 14213e 5ac7ba d77d40 ffc879 fff0a8"],
  bloom:[
    "222055 7347aa e973ab ffb378 fff3bc b65b99 774a89 404378 203660 15173b 55d6b5 ffa7bf ffd368 ffdc95",
    "349be9 79cffa ffbeba ffe3ad fffff0 e7899d b67191 5171a1 2a515e 18344c 5bc494 ff80ad ffda51 fff180"]
};
for(const [world,pair] of Object.entries(tones))pair.forEach((values,day)=>{
  const [top,mid,low,base,white,far,stone,hill,deep,ink,trim,accent,petal,sun]=color(values);
  const id=world+"-"+(day?"light":"dark");
  const city=world==="nebula",forest=world==="garden",peak=world==="observatory",club=world==="bloom";
  const sx=city?397:forest?153:peak?379:151, sy=city?77:forest?79:peak?91:93;
  reset(9023);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const t=y/Y;
    const sky=t<.44?mix(top,mid,t/.44):t<.83?mix(mid,low,(t-.44)/.39):mix(low,base,(t-.83)/.17);
    px(x,y,sky);
  }
  glow(sx,sy,130,sun,day?.5:.28);
  if(!day||city){
    for(let k=0;k<2200;k++){
      const x=int(0,W),y=Math.round(150-x*.34+int(-60,60)*rand());
      px(x,y,k%4?white:trim,rand()*.23);
    }
    for(let i=0;i<416;i++){
      const x=int(0,W-1),y=int(0,Y-32);
      px(x,y,i%3?white:trim,.28+.72*rand());
      if(i%37===0)star(x,y,int(1,2),white);
    }
  }
  const R=city?39:peak?27:forest?20:31;
  glow(sx,sy,R+16,white,.9);
  // Keep the planets on a square sprite so the horizon can stretch independently.
  const atmosphere=frame;
  frame=Buffer.alloc(W*H*4);
  oval(sx,sy,R,R,white);
  for(let y=-R+1;y<R;y++)for(let x=-R+1;x<R;x++){
    const d=(x*x+y*y)/(R-1)**2;if(d>=1)continue;
    const v=y+.25*x+Math.cos(x*.08)*1.7;
    let c=city?mix(sun,accent,Math.round(4*(.38+.23*Math.sin(v*.33)+.13*Math.sin(v*1.12)))/4):mix(white,sun,.35+y/R*.45);
    if(!day&&!club&&!city)c=mix(white,trim,.09+Math.sin(v)*.02);
    if(city)c=mix(c,stone,clamp((.63*x+.72*y)/R+.03)*.74);
    if(!city&&!day&&!club&&((x+R*.5)**2+(y-R*.1)**2<4**2||(x-R*.25)**2+(y+R*.35)**2<6**2))c=mix(c,far,.19);
    px(sx+x,sy+y,c);
  }
  if(city){
    for(let r=50;r<83;r++){
      if([60,62,69,70,71,76,77,78,79,80,81].includes(r))continue;
      for(let a=0;a<6.29;a+=.007){
        const x=r*Math.cos(a),y=r*.18*Math.sin(a);
        if(x*x+y*y<R*R&&y<0)continue;
        px(sx+.926*x+.377*y,sy-.377*x+.926*y,r>60?white:sun,r===52||r===75?1:.58);
      }
    }
    const planet=frame;
    frame=atmosphere;
    oval(131,75,12,12,white);oval(127,77,10,10,mix(mid,trim,.58));oval(123,79,6,6,mid);
    oval(161,52,3,3,trim);
    frame=planet;
  } else if(peak){
    for(let r=0;r<360;r++){
      const a=Math.PI*r/180;
      for(const d of [35,47,49])if(r%5===0||d!==35)px(sx+d*Math.cos(a),sy+d*Math.sin(a),sun,.42);
      if(r%30===0)star(sx+47*Math.cos(a),sy+47*Math.sin(a),1,white);
    }
  }
  save(id+"-planet");
  frame=atmosphere;
  function cloud(x,y,w,h){
    const cloud=day?white:mix(mid,low,.82),shade=day?mix(low,stone,.25):mix(top,mid,.78);
    const lumps=Array.from({length:16},()=>[int(-w,w),int(3,Math.round(w*.45)),int(2,h)]);
    for(let i=-w;i<w;i++){
      const depth=Math.floor(lumps.reduce((max,[u,r,z])=>Math.max(max,z*Math.sqrt(clamp(1-((i-u)/r)**2))),0)*(1-(i/w)**2));
      if(depth<2)continue;
      for(let k=0;k<depth;k++){
        const glow=depth-k<=2||k===0?.94:k>depth*.62?.69:k>depth*.33?.36:.15;
        px(x+i,y-k,mix(shade,cloud,glow),city?.4:.8);
      }
    }
    for(let k=0;k<9;k++)box(x+int(-w,w),y+int(1,6),int(3,24),1,cloud,.5);
  }
  cloud(53,97,88,28);cloud(497,123,111,33);cloud(209,139,80,22);cloud(75,147,98,28);
  if(!city){cloud(399,147,104,23);cloud(299,58,60,11);}
  for(let i=0;i<85;i++)box(int(0,W),int(121,Y),int(4,54),1,i%2?sun:low,.32);
  // Night lights and high cirrus. Keep the middle quiet behind the companion's face.
  if(!day){
    for(let x=0;x<W;x++){
      const wave=24+13*Math.cos(x*.017)+8*Math.sin(x*.042)+6*Math.sin(x*.06);
      const light=forest?trim:city?accent:peak?trim:petal;
      const reach=8+Math.floor(14*(1+Math.sin(x*.11))*.5);
      const strength=(.5+.2*Math.sin(x*.12)+.19*Math.sin(x*.032))*(forest?.62:.29);
      for(let j=-reach;j<10;j++) {
        const f=(j<0?1+j/reach:1-j/10);
        px(x,wave+j,mix(light,white,f*.32),strength*f*f);
      }
    }
    for(const pts of [[[32,59],[55,47],[85,53],[99,37],[126,30]],[[334,35],[360,16],[379,26],[421,22],[435,41]]]){
      for(let i=1;i<pts.length;i++)line(...pts[i-1],...pts[i],white,.18);
      for(const [i,[x,y]] of pts.entries()){
        glow(x,y,7,trim,.32);
        if(i===1||i===3)star(x,y,1,white);else px(x,y,white);
      }
    }
  }else{
    for(const [x,y,w] of [[88,61,47],[375,41,52],[420,60,23],[302,92,41]]){
      for(let j=0;j<8;j++)line(x-w+j*5,y-j,x+w-j*3,y-j-9,white,.05+j*.021);
    }
  }
  for(const [x,y,k] of [[195,91,1],[206,85,2],[222,89,1],[336,67,1],[342,61,1]]) {
    if(city)break;
    line(x-k*2,y-k,x,y,deep,.8);line(x,y,x+k*2,y-k,deep,.8);
  }
  // Mirrored light on water, then wind ripples in three scales.
  for(let y=Y;y<H;y++){
    const t=(y-Y)/(H-Y);
    for(let x=0;x<W;x++){
      const light=clamp(1-Math.abs(x-sx)/(40+rand()*55));
      px(x,y,mix(mix(mix(low,trim,.48),hill,t**.55),sun,light**2*(.94-t*.4)));
    }
    for(let i=0;i<54;i++){
      const x=int(0,W),sunlit=Math.abs(x-sx)<int(4,49);
      box(x,y,int(1,Math.round(5+12*t)),1,sunlit?white:i%2?trim:hill,rand()*(sunlit?.94:.55));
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
    for(let i=0;i<10;i++){
      const w=int(23,66),s=i%2?1:-1,drop=int(4,60),l=int(20,53);
      for(let j=0;j<w;j++){
        const p=j/w,d=Math.round(Math.sin(p*Math.PI)*10+rand()*3);
        const v=cy+Math.round(drop*p-l*Math.sin(Math.PI*p));
        box(cx+j*s,v,1,j%5===0?d*.38:d,i%3===0?hill:deep);
        if(j%2===0)px(cx+j*s,v,trim);
      }
    }
  }
  for(const side of [-1,1]){
    const flip=x=>side<0?x:W-1-x;
    for(let x=0;x<175;x++){
      const y=Math.round(218+(x/175)**1.95*58+Math.cos(x*.081)*3+rand()*3);
      box(flip(x),y,1,H-y,deep);
      if(forest||club)box(flip(x),y,1,int(4,15),hill);
      if(!city)for(let i=0;i<3;i++)line(flip(x),y+int(9,25),flip(x+int(-3,5)),y-int(0,10),i%2?hill:ink);
    }
    if(club)palm(flip(36),235,side<0?133:154,-side);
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
    for(const side of [0,1])for(let i=0;i<45;i++){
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
