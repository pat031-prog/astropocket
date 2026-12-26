import ICAL from "ical.js";
import type {Marked} from "./club";

export function asCalendar(alert:Marked,root:string,created=Date.now()){
  const calendar=new ICAL.Component("vcalendar");
  const event=new ICAL.Component("vevent");
  const alarm=new ICAL.Component("valarm");
  const start=Date.parse(alert.date);
  const title=(alert.example?"Ejemplo · ":"")+alert.title;
  const home=new URL(root).origin+"/#avisos";
  const time=(ms:number)=>ICAL.Time.fromJSDate(new Date(ms),true);
  calendar.addPropertyWithValue("version","2.0");
  calendar.addPropertyWithValue("prodid","-//AstroPocket//Club orbital//ES");
  calendar.addPropertyWithValue("calscale","GREGORIAN");
  event.addPropertyWithValue("uid",start+"-"+alert.kind+"-"+encodeURIComponent(title)+"@astropocket");
  event.addPropertyWithValue("dtstamp",time(created));
  event.addPropertyWithValue("dtstart",time(start));
  event.addPropertyWithValue("dtend",time(start+15*60000));
  event.addPropertyWithValue("summary","AstroPocket · "+title);
  event.addPropertyWithValue("description","Instante calculado con Swiss Ephemeris. Abrí el Club orbital en "+home);
  event.addPropertyWithValue("url",home);
  event.addPropertyWithValue("transp","TRANSPARENT");
  alarm.addPropertyWithValue("action","DISPLAY");
  alarm.addPropertyWithValue("description","AstroPocket · "+title);
  alarm.addPropertyWithValue("trigger",ICAL.Duration.fromSeconds(-60*alert.lead));
  event.addSubcomponent(alarm);
  calendar.addSubcomponent(event);
  return calendar.toString()+"\r\n";
}
export function downloadCalendar(alert:Marked){
  const blob=new Blob([asCalendar(alert,window.location.href)],{type:"text/calendar;charset=utf-8"});
  const link=document.createElement("a");
  link.download="astropocket-"+alert.date.slice(0,10)+".ics";
  link.href=URL.createObjectURL(blob);
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),60000);
}
