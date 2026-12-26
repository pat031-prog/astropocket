import React,{useEffect,useState} from "react";
import {NATURAL_VOICES,preferredVoice,paidVoice,type NaturalVoice} from "../services/naturalVoice";
import {profiles,type Companion} from "../services/personality";
import useVoiceReader from "./useVoiceReader";

export default function VoiceSettings({design}:{design:Companion}){
  const profile=profiles[design];
  const [voice,setVoice]=useState(preferredVoice);
  const player=useVoiceReader();
  const ref=React.useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const dialog=ref.current?.closest("dialog");
    dialog?.addEventListener("close",player.stop);
    return ()=>dialog?.removeEventListener("close",player.stop);
  },[]);
  const playing=player.playback && player.playback.state!=="error";
  return <div className="voice-settings" ref={ref}>
    <label htmlFor="reading-voice">La voz de tus lecturas</label>
    <select id="reading-voice" value={voice} onChange={e=>{
      player.stop();
      setVoice(e.target.value as NaturalVoice);
      try{localStorage.setItem("astropocket.voice",e.target.value);}catch{}
      window.dispatchEvent(new Event("astropocket:voice"));
    }}>
      {NATURAL_VOICES.map(v=><option key={v.id} value={v.id}>{v.name}</option>)}
    </select>
    {voice==="cast" ? <p>{profile.name} usa el timbre {profile.speaker} de <a href="https://deepinfra.com/Qwen/Qwen3-TTS" target="_blank" rel="noreferrer">Qwen3 TTS</a>. Cada mensaje conserva la voz de quien lo escribió. Escuchar o probar envía el texto a DeepInfra y usa tu saldo.</p>
      :voice==="rio" ? <p>Río usa <a href="https://deepinfra.com/Qwen/Qwen3-TTS-VoiceDesign" target="_blank" rel="noreferrer">Qwen3 VoiceDesign</a> con un tono cálido de Buenos Aires. Al probar o escuchar, el texto viaja a DeepInfra y consume saldo de tu clave. El timbre puede variar entre fragmentos.</p>
      : <p>La voz se genera con Kokoro en el servidor de AstroPocket. No consume saldo de DeepInfra. La primera carga puede tardar.</p>}
    <button className="sample-audio" disabled={!player.supported} onClick={()=>{
      if(player.playback?.state==="paused") player.toggle();
      else if(playing) player.stop();
      else void player.read("sample","Hola, soy "+profile.name+". "+profile.sample,design);
    }}>{player.playback?.state==="paused"?"Reproducir muestra":playing?"Detener muestra":"Probar voz"+(paidVoice(voice)?" · usa saldo":"")}</button>
    {player.playback?.state==="starting" && <p role="status">Preparando muestra…</p>}
    {player.playback?.error && <p role="alert">{player.playback.error}</p>}
  </div>;
}
