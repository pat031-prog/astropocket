export function spokenText(markdown: string) {
  return markdown.replace(/```[\s\S]*?```/g," ").replace(/!\[([^\]]*)\]\([^)]*\)/g,"$1").replace(/\[([^\]]+)\]\([^)]*\)/g,"$1")
    .replace(/https?:\/\/\S+/g,"").replace(/^\s{0,3}(?:#{1,6}|>|[-*+] |\d+\. )/gm,"")
    .replace(/[*_~`]/g,"").replace(/(\d)°/g,"$1 grados").replace(/(\d)′/g,"$1 minutos")
    .replace(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/g,(match,d,m,y)=>{
      const month=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"][Number(m)-1];
      return month?Number(d)+" de "+month+" de "+y:match;
    }).replace(/(\d)\.(\d)/g,"$1,$2")
    .replace(/[☌☍△⚹□℞]/g,c=>({"☌":" conjunción ","☍":" oposición ","△":" trígono ","⚹":" sextil ","□":" cuadratura ","℞":" retrógrado "}[c]||""))
    .replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu," ")
    .replace(/([^.!?…\s])\n+/g,"$1. ").replace(/\s+/g," ").trim();
}
export function speechChunks(text: string, limit=350) {
  const chunks:string[]=[];
  let current="";
  for(const sentence of text.split(/(?<=[.!?…])\s+/)) {
    for(const word of sentence.split(/\s+/)) {
      if(word.length>limit) {
        if(current)chunks.push(current);
        current="";
        for(let i=0;i<word.length;i+=limit) chunks.push(word.slice(i,i+limit));
        continue;
      }
      if(current.length+word.length+1>limit&&current) {chunks.push(current);current="";}
      current+=(current?" ":"")+word;
    }
    if(current.length>limit*.65) {chunks.push(current);current="";}
  }
  if(current)chunks.push(current);
  return chunks;
}
