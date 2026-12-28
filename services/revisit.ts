import type { ChatMessage } from "../types";

const day = (time:number) => new Date(time).toLocaleDateString("es-AR", {timeZone:"Etc/GMT+3"});

// The bookmark lives in the chat. Reuse the computed dates, without another forecast or request.
export function revisit(message:ChatMessage, now:number) {
  const contacts=(message.timeline ?? []).flatMap(item=>item.dates.map(date=>({
    time:Date.parse(date), title:item.title,
  }))).filter(item=>Number.isFinite(item.time)).sort((a,b)=>a.time-b.time);
  const past=contacts.filter(item=>item.time<=now).at(-1);
  const contact=past ?? contacts[0];
  const readingDay=day(message.timestamp);
  const text=message.content.replace(/[#*_]/g,"").replace(/\s+/g," ").trim();
  const sentence=text.match(/^.{10,85}?[.!?](?!\d)/u)?.[0];
  const excerpt=sentence ?? (text.length<=85 ? text : text.slice(0,85).replace(/\s+\S*$/u,"")+"…");
  const focus=contact
    ? contact.title+" · "+day(contact.time)
    : "Lectura del "+readingDay;
  const next=contact && !past;
  return {
    focus,
    label:next?"Preparar la charla":"Contarle qué pasó",
    draft:"Volvamos a la lectura del "+readingDay+". "+
      (contact ? "Hablamos de "+contact.title+" ("+day(contact.time)+"). "
        : "Me quedó «"+excerpt+"». ")+
      (next ? "¿Qué puedo observar en estos días sin dar nada por hecho? "
        : "Veamos qué coincidió y qué fue distinto. Lo que pasó fue… "),
  };
}
