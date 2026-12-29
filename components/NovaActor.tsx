import React, { useEffect, useRef, useState } from "react";
import NovaShell, { novaFor, type NovaDesign } from "./NovaShell";
import Metamorphosis,{Jewel} from "./Metamorphosis";
import {
  GESTURE_MS, HOLD_MS, moodFor,
  type NovaActivity, type NovaGesture, type NovaMood,
} from "../services/novaBehavior";

type Rest = "idle" | "curious" | "sleeping";
type Press = { id: number; x: number; y: number; moved: boolean; held: boolean };
type Props = {
  evolution?:number;
  design: NovaDesign;
  activity?: NovaActivity;
  wakeSignal?: number;
  /** The pet follows a point on the landscape until its attention returns to the pointer. */
  focusPoint?: {x:number;y:number};
  sound?: boolean;
  draggable?: boolean;
  onToggleMode?: () => void;
  onTap?: () => void;
  tapLabel?: string;
  expanded?: boolean;
  onMood?: (mood: NovaMood) => void;
  starSignal?: number;
  nap?: boolean;
  onWake?: () => void;
  privateMode?: boolean;
};

const tones = {
  classic: [580, 880], mimo: [820, 1050], pocket: [410, 1230],
  orbit: [520, 780], bit: [710, 345], luma: [630, 990],
};

function playChirp(ctx: AudioContext, design: NovaDesign, star: boolean) {
  void ctx.resume().catch(() => {});
  const [from, to] = tones[design];
  const length = star ? .33 : .17;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  const time = ctx.currentTime;
  oscillator.type = design === "mimo" ? "triangle" : "sine";
  oscillator.frequency.setValueAtTime(from, time);
  oscillator.frequency.exponentialRampToValueAtTime(to, time + length * .65);
  oscillator.frequency.exponentialRampToValueAtTime(star ? to * 1.3 : to * .81, time + length);
  gain.gain.setValueAtTime(.001, time);
  gain.gain.exponentialRampToValueAtTime(.043, time + .018);
  gain.gain.exponentialRampToValueAtTime(.001, time + length);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(time);
  oscillator.stop(time + length + .01);
}

function Effects({ mood, design }: { mood: NovaMood; design: NovaDesign }) {
  if (mood === "sleeping") return <span className="nova-zzz">z<sup>Z</sup></span>;
  if (mood === "scanning") return <span className="nova-radar"><i /><i /><i /></span>;
  if (mood === "speaking") return <span className="nova-wave"><i/><i/><i/><i/><i/></span>;
  if (mood === "warning") return <span className="nova-alert">!</span>;
  if (mood !== "star" && mood !== "happy" && mood !== "success") return null;
  return <svg className="nova-burst" viewBox="0 0 160 160" fill="currentColor">
    {mood === "star" && <>
      <g className="nova-comet">
        <path d="M83 54Q114 40 131 10L97 63Z" fill="#fee99c" opacity=".5"/>
        <path d="M80 43 86 55 99 57 89 67 91 80 80 74 68 80 70 67 61 57 74 55Z" fill="#fff3a4" stroke="#dd9953" strokeWidth="2"/>
        <path d="m74 60 3-1 3-7" fill="none" stroke="#fff" strokeWidth="3"/>
      </g>
      {design === "classic" && <path className="nova-link" d="M-3 40 23 5 69 15 111 -3 150 23 163 65" stroke="currentColor" pathLength="1" strokeDasharray="1" strokeWidth="1.8" fill="none" />}
    </>}
    {[[0,40],[23,5],[69,15],[111,-3],[150,23],[163,65]].map(([x,y],i) =>
      <g key={i} transform={`translate(${x} ${y})`}>
        {mood === "happy" ?
          <path className="nova-particle" d="M0-3C-6-11-16-2 0 9 16-2 6-11 0-3" fill="#ffaecb"/> :
          design === "luma" ? <circle className="nova-particle" r="8" fill="#a3eeff77" stroke="#c9efff" strokeWidth="2"/> :
          <path className="nova-particle" d="M0-11 3-3 10 0 3 3 0 11-3 3-10 0-3-3Z"/>}
      </g>)}
  </svg>;
}

export default function NovaActor({
  evolution=0,
  design, activity = "idle", wakeSignal = 0, sound = false, draggable = false, focusPoint,
  onToggleMode, onTap, tapLabel, expanded, onMood, starSignal = 0, privateMode = false, nap = false, onWake,
}: Props) {
  const nova = novaFor(design);
  const [rest, setRest] = useState<Rest>("idle");
  const [gesture, setGesture] = useState<NovaGesture | null>(null);
  const [sequence, setSequence] = useState(0);
  const [dragging, setDragging] = useState(false);
  const press = useRef<Press | null>(null);
  const suppressClick = useRef(false);
  const lastTap = useRef(0);
  const actor = useRef<HTMLButtonElement>(null);
  const audio = useRef<AudioContext | null>(null);
  const holdTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastStar = useRef(starSignal);
  const mood = moodFor(activity, gesture, dragging, nap ? "sleeping" : rest);
  const respond = (reaction: NovaGesture) => {
    onWake?.();
    setRest("idle");
    setGesture(reaction);
    setSequence(n => n + 1);
    if (!sound || reaction === "recovering") return;
    try {
      playChirp(audio.current ??= new AudioContext(), design, reaction === "star");
    } catch { /* Sound is optional on devices without Web Audio. */ }
  };

  useEffect(() => { onMood?.(mood); }, [onMood, mood]);
  useEffect(() => {
    if (starSignal !== lastStar.current) {
      lastStar.current = starSignal;
      respond("star");
    }
  }, [starSignal]);
  useEffect(() => {
    if (!gesture) return;
    const id = setTimeout(() => setGesture(null), GESTURE_MS[gesture]);
    return () => clearTimeout(id);
  }, [gesture, sequence]);
  useEffect(() => {
    setRest("idle");
    if (activity !== "idle" || dragging || gesture || privateMode) return;
    const timers:ReturnType<typeof setTimeout>[]=[];
    const after=(fn:()=>void,ms:number)=>timers.push(setTimeout(fn,ms));
    const glance=()=>{
      if(document.hidden || !actor.current?.getClientRects().length || document.querySelector("dialog[open]"))return;
      setRest("curious");
      after(()=>setRest("idle"),draggable?3650:1900);
    };
    after(glance,5700+Math.random()*3600);
    if(draggable){
      after(glance,20500+Math.random()*6100);
      after(()=>setRest("sleeping"),37000+Math.random()*8000);
    }
    return () => timers.forEach(clearTimeout);
  }, [wakeSignal, activity, gesture, dragging, draggable, privateMode]);
  useEffect(() => {
    const target = actor.current!;
    let frame = 0;
    const look = (event: PointerEvent) => {
      if (frame || event.pointerType === "touch" || press.current || privateMode || target.closest("dialog:not([open])") ||
        target.closest('[data-calm="true"]') || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const box = target.getBoundingClientRect();
        if (!box.width) return;
        const x = Math.tanh((event.clientX - box.left - box.width / 2) / 180);
        const y = Math.tanh((event.clientY - box.top - box.height / 2) / 180);
        target.style.setProperty("--gaze-x", (x * 6).toFixed(2) + "px");
        target.style.setProperty("--gaze-y", (y * 3).toFixed(2) + "px");
        target.style.setProperty("--lean", (x * 4).toFixed(2) + "deg");
        const stage=target.parentElement;
        if(stage){
          stage.style.setProperty("--depth-x",(-x*7).toFixed(1)+"px");
          stage.style.setProperty("--depth-y",(-y*3).toFixed(1)+"px");
        }
      });
    };
    document.addEventListener("pointermove", look, { passive: true });
    return () => {
      document.removeEventListener("pointermove", look);
      cancelAnimationFrame(frame);
      target.parentElement?.style.removeProperty("--depth-x");
      target.parentElement?.style.removeProperty("--depth-y");
    };
  }, [privateMode]);
  useEffect(() => () => { clearTimeout(holdTimer.current); void audio.current?.close(); }, []);

  const endPress = (id: number, cancelled = false) => {
    const start = press.current;
    if (start?.id !== id) return;
    clearTimeout(holdTimer.current);
    suppressClick.current = start.moved || start.held || cancelled;
    if (suppressClick.current) lastTap.current = 0;
    press.current = null;
    setDragging(false);
    if (start.moved && draggable && !cancelled) respond("recovering");
    if (actor.current) actor.current.style.transform = "";
  };

  return <button
    type="button" ref={actor}
    className={`nova-robot nova-actor variant-${design} mood-${mood}${privateMode ? " eyes-closed" : ""}`}
    style={{"--pet-color":nova.color,"--look-x":focusPoint?focusPoint.x*6+"px":undefined,
      "--look-y":focusPoint?focusPoint.y*4+"px":undefined,"--tilt":focusPoint?focusPoint.x*5+"deg":undefined,
      "--drift":focusPoint?focusPoint.x*4+"px":undefined} as React.CSSProperties}
    aria-label={tapLabel ?? `Saludar a ${nova.name}. Mantené pulsado para darle una estrella.${onToggleMode ? " Doble toque para cambiar de vista." : ""}`}
    aria-expanded={expanded}
    title={tapLabel ? tapLabel+" · Mantené para dar una estrella" : "Tocá para saludar · Mantené para dar una estrella"}
    data-draggable={draggable}
    data-evolution={evolution}
    onContextMenu={event => event.preventDefault()}
    onPointerDown={event => {
      if (!event.isPrimary || event.button !== 0) return;
      const {pointerId: id, clientX: x, clientY: y} = event;
      suppressClick.current = false;
      press.current = {id, x, y, moved: false, held: false};
      event.currentTarget.setPointerCapture(id);
      holdTimer.current = setTimeout(() => {
        if (!press.current || press.current.moved) return;
        press.current.held = true;
        respond("star");
      }, HOLD_MS);
    }}
    onPointerMove={event => {
      const start = press.current;
      if (start?.id !== event.pointerId || start.held) return;
      const dx = event.clientX - start.x, dy = event.clientY - start.y;
      if (!start.moved && Math.hypot(dx, dy) < 9) return;
      clearTimeout(holdTimer.current);
      start.moved = true;
      if (!draggable) return;
      setDragging(true);
      const moveX = 26 * Math.tanh(dx / 30), moveY = 18 * Math.tanh(dy / 26);
      event.currentTarget.style.transform = `translate(${moveX}px,${moveY}px) rotate(${moveX / 2}deg)`;
    }}
    onPointerUp={event => endPress(event.pointerId)}
    onLostPointerCapture={event => endPress(event.pointerId, true)}
    onPointerCancel={event => endPress(event.pointerId, true)}
    onClick={event => {
      if (event.detail && suppressClick.current) { suppressClick.current = false; return; }
      const now = Date.now();
      if (onToggleMode && event.detail && now - lastTap.current <= 350) {
        lastTap.current = 0;
        onToggleMode();
        return;
      }
      lastTap.current = event.detail ? now : 0;
      respond("happy");
      onTap?.();
    }}
    onKeyDown={event => {
      if (event.key.toLowerCase() === "s" && !event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey) respond("star");
    }}
    aria-keyshortcuts="S"
  >
    <span aria-hidden="true" key={sequence} className="nova-pose">
      <span className="nova-body">
        {evolution>0&&<Metamorphosis design={design} level={evolution}/>}
        <NovaShell design={design}/>
        {evolution>0&&<Jewel level={evolution}/>}
      </span>
      <Effects design={design} mood={mood} />
    </span>
  </button>;
}
