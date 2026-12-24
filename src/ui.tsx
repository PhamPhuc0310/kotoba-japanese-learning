import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, BookOpen, ChevronRight, Volume2 } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useStudyStore } from './core/store';
import { kanji, plain, vocabulary } from './content';

const glosses = new Map(vocabulary.map(row=>[row.jp,row.vi]));
const kanjiGlosses=new Map(kanji.map(row=>[row.jp,row.vi]));
export function Japanese({text, exam=false, full=false, interactive=true}:{text:string;exam?:boolean;full?:boolean;interactive?:boolean}) {
  const pref=useStudyStore(s=>s.data.settings.furigana);
  const [open,setOpen]=useState<number|null>(null);
  return <span lang="ja" className="japanese">{text.split(/(\{[^{}|]+\|[^{}]+\})/g).map((part,index)=>{
    const match=/^\{([^{}|]+)\|([^{}]+)\}$/.exec(part);
    if(!match) return part;
    const [,jp,reading]=match;
    if(exam) return jp;
    const word=<ruby>{jp}{(full || pref==='always')&&<rt>{reading}</rt>}</ruby>;
    if(!interactive)return <span key={index}>{word}</span>;
    const gloss=glosses.get(jp)||kanjiGlosses.get(jp);
    return <span key={index} className="ruby-wrap">
      <button type="button" className="ruby-button" aria-expanded={open===index} onClick={()=>setOpen(open===index?null:index)}>{word}</button>
      {open===index&&<span className="ruby-gloss" lang="vi" role="status">{reading}{gloss?' · '+gloss:''}</span>}
    </span>;
  })}</span>;
}

export function Speak({text}:{text:string}) {
  const [status,setStatus]=useState('');
  function speak() {
    if(!('speechSynthesis' in window)) { setStatus('Trình duyệt chưa hỗ trợ phát âm.');return; }
    const utterance=new SpeechSynthesisUtterance(plain(text));
    utterance.lang='ja-JP';
    const japanese=window.speechSynthesis.getVoices().find(voice=>/^ja[-_]/i.test(voice.lang));
    if(japanese) utterance.voice=japanese;
    utterance.rate=.85;
    utterance.onstart=()=>setStatus('');
    utterance.onerror=event=>{if(event.error!=='interrupted'&&event.error!=='canceled')setStatus('Hãy kiểm tra giọng tiếng Nhật trên thiết bị.');};
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }
  return <span className="speak"><button type="button" className="icon-button" onClick={speak} aria-label="Phát âm tiếng Nhật"><Volume2 size={19}/></button>{status&&<small role="status">{status}</small>}</span>;
}

export function PageHead({title,description,action}:{title:string;description?:string;action?:ReactNode}) {
  return <header className="page-head"><div><Link to="/" className="breadcrumbs">Trang chủ <ChevronRight size={13}/></Link><h1>{title}</h1>{description&&<p>{description}</p>}</div>{action}</header>;
}
export function Empty({title,description,to,label}:{title:string;description:string;to?:string;label?:string}) {
  return <div className="empty"><div className="empty-icon"><BookOpen size={22}/></div><h3>{title}</h3><p>{description}</p>{to&&<Link className="text-link" to={to}>{label}<ArrowRight size={16}/></Link>}</div>;
}
export function ExampleBlock({example}:{example:{jp:string;reading:string;vi:string}}) {
  return <div className="example"><div><Japanese text={example.jp}/><Speak text={example.jp}/></div><small lang="ja">{example.reading}</small><p>{example.vi}</p></div>;
}
export function useStudyClock(enabled=true) {
  const add=useStudyStore(s=>s.addStudyTime);
  const location=useLocation();
  useEffect(()=>{
    if(!enabled)return;
    let since=document.hidden?null:Date.now();
    let remainder=0;
    function flush() {
      if(since===null)return;
      const now=Date.now();
      const elapsed=now-since+remainder;
      const seconds=Math.floor(elapsed/1000);
      remainder=elapsed%1000;
      if(seconds>0) void add(seconds).catch(()=>{});
      since=now;
    }
    function visibility(){flush();since=document.hidden?null:Date.now();}
    const timer=setInterval(flush,15000);
    document.addEventListener('visibilitychange',visibility);
    return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',visibility);flush();};
  },[add,enabled,location.pathname]);
}
const strokeDiagrams=import.meta.glob<string>('./content/strokes/*.svg',{eager:true,query:'?raw',import:'default'});
export function Drawing({character}:{character:string}) {
  const code=character.codePointAt(0)?.toString(16).padStart(5,'0');
  const drawing=strokeDiagrams['./content/strokes/'+code+'.svg'];
  const svg=drawing?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(drawing):undefined;
  const canvas=useRef<HTMLCanvasElement>(null);
  const last=useRef<{x:number;y:number}|null>(null);
  useEffect(()=>{canvas.current?.getContext('2d')?.clearRect(0,0,280,280);},[character]);
  function point(e:React.PointerEvent<HTMLCanvasElement>){
    const bounds=e.currentTarget.getBoundingClientRect();
    return {x:(e.clientX-bounds.left)*280/bounds.width,y:(e.clientY-bounds.top)*280/bounds.height};
  }
  return <div className="drawing"><details><summary>Xem thứ tự nét</summary><img src={svg} className="stroke-diagram" alt={'Sơ đồ thứ tự nét chữ '+character}/><p><a href="https://kanjivg.tagaini.net/" target="_blank" rel="noreferrer">KanjiVG · CC BY-SA 3.0</a></p></details><canvas ref={canvas} width={280} height={280} aria-label={'Ô luyện viết chữ '+character}
    onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);last.current=point(e);}}
    onPointerMove={e=>{if(!last.current)return;const next=point(e);const ctx=e.currentTarget.getContext('2d');if(!ctx)return;
      ctx.strokeStyle='#c4473a';ctx.lineWidth=6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(last.current.x,last.current.y);ctx.lineTo(next.x,next.y);ctx.stroke();last.current=next;}}
    onPointerUp={()=>{last.current=null;}} onPointerCancel={()=>{last.current=null;}}/>
    <button className="btn secondary" onClick={()=>canvas.current?.getContext('2d')?.clearRect(0,0,280,280)}>Xóa nét</button>
  </div>;
}
