import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Bookmark, Check, ChevronDown, Shuffle } from 'lucide-react';
import { useStudyStore } from './core/store';
import type { Rating } from './core/review';
import { content, conjugations, conjugationTable, examPool, labels, plain } from './content';
import type { Choice, Example, Grammar, Kanji, Level, Reading, Translation, Vocabulary, Writing } from './content/types';
import { Drawing, Empty, ExampleBlock, Japanese, PageHead, Speak, useStudyClock } from './ui';

type StudySkill='vocab'|'kanji'|'grammar';
type Mode='flash'|'meaning'|'reverse'|'reading'|'type'|'match'|'due'|'draw';
const modes:Record<StudySkill,[Mode,string][]> = {
  vocab:[['flash','Flashcard'],['meaning','Nhật → Việt'],['reverse','Việt → Nhật'],['reading','Chọn cách đọc'],['type','Nhập đáp án'],['match','Ghép cặp'],['due','Từ chưa thuộc']],
  kanji:[['flash','Flashcard'],['meaning','Chọn nghĩa'],['reverse','Chọn Kanji'],['reading','Đọc trong ngữ cảnh'],['draw','Luyện viết']],
  grammar:[['flash','Bài học'],['meaning','Bài tập áp dụng']],
};
const ratingLabels: [Rating,string][]=[['again','Chưa nhớ'],['hard','Khó'],['good','Nhớ'],['easy','Rất dễ']];
const normalize=(value:string)=>value.normalize('NFKC').trim().toLowerCase().replace(/[。.!！?？]+$/,'');
const sortChoices=(values:string[],seed:string)=>[...values].sort((a,b)=>hash(seed+a)-hash(seed+b));
function hash(s:string){return Array.from(s).reduce((sum,c)=>(Math.imul(sum,31)+c.charCodeAt(0))|0,7);}
function shuffle<T>(values:T[]){return values.map(value=>({value,key:Math.random()})).sort((a,b)=>a.key-b.key).map(i=>i.value);}

function BookmarkButton({id}:{id:string}){
  const saved=useStudyStore(s=>s.data.bookmarks.includes(id));
  const toggle=useStudyStore(s=>s.toggleBookmark);
  return <button type="button" className={'icon-button '+(saved?'saved':'')} aria-label={saved?'Bỏ yêu thích':'Thêm yêu thích'} aria-pressed={saved} onClick={()=>void toggle(id).catch(()=>{})}><Bookmark fill={saved?'currentColor':'none'} size={19}/></button>;
}

export function Study({skill}:{skill:StudySkill}){
  const [params,setParams]=useSearchParams();
  const data=useStudyStore(s=>s.data);
  const rating=useStudyStore(s=>s.reviewCard);
  const [mode,setMode]=useState<Mode>('flash');
  const [query,setQuery]=useState('');
  const [topic,setTopic]=useState('');
  const [size,setSize]=useState(10);
  const [index,setIndex]=useState(0);
  const [page,setPage]=useState(0);
  const [flip,setFlip]=useState(false);
  const [examples,setExamples]=useState(false);
  const [busy,setBusy]=useState(false);
  const [summary,setSummary]=useState(false);
  const [message,setMessage]=useState('');
  const pointer=useRef<number|null>(null);
  useStudyClock();
  const level=params.get('level')||'all';
  const direct=params.get('id');
  const ids=params.get('items')?.split(',');
  const catalog: (Vocabulary|Kanji|Grammar)[]=content[skill];
  const source=catalog.filter(row=>{
    const title='jp' in row?row.jp:row.title;
    const meaning='vi' in row?row.vi:row.meaning;
    return (!ids||ids.includes(row.id))&&(level==='all'||level===row.level)
      &&(!topic||('topic' in row&&row.topic===topic))
      &&(!query||normalize(title+' '+meaning+('reading' in row?' '+row.reading:'')).includes(normalize(query)));
  });
  const candidates=mode==='due'?source.filter(item=>!data.progress[item.id]||['again','hard'].includes(data.progress[item.id].rating)):source;
  const offset=Math.min(page,Math.max(0,Math.ceil(candidates.length/size)-1))*size;
  const batch=candidates.slice(offset,offset+size);
  const row=candidates.find(item=>item.id===direct)||batch[index];
  const title=row&&('jp' in row?row.jp:row.title);
  const topics=skill==='vocab'?[...new Set(content.vocab.map(item=>item.topic))].sort((a,b)=>a.localeCompare(b,'vi')):[];
  function clearView(){setFlip(false);setExamples(false);setSummary(false);setMessage('');}
  function go(step:number){
    if(direct){setParams(previous=>{const next=new URLSearchParams(previous);next.delete('id');return next;});}
    setIndex(next=>Math.max(0,Math.min(batch.length-1,next+step)));clearView();
  }
  useEffect(()=>{
    function keys(e:KeyboardEvent){
      if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||!row||mode!=='flash'||(e.target instanceof HTMLElement&&e.target.closest('input,select,textarea,a'))) return;
      if(e.code==='Space'&&!(e.target instanceof HTMLElement&&e.target.closest('button'))){e.preventDefault();setFlip(v=>!v);}
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        e.preventDefault();
        setIndex(i=>Math.max(0,Math.min(batch.length-1,i+(e.key==='ArrowRight'?1:-1))));
        setFlip(false);setExamples(false);setSummary(false);
      }
    }
    window.addEventListener('keydown',keys);return ()=>window.removeEventListener('keydown',keys);
  },[batch.length,mode,row]);
  async function rate(value:Rating){
    if(!row||busy)return;
    setBusy(true);
    try {
      await rating({id:row.id,section:skill,level:row.level},value);
      if(index>=batch.length-1&&!direct){setSummary(true);setMessage('Đã lưu tiến độ và lịch ôn.');}
      else if(mode==='due'&&(value==='good'||value==='easy'))clearView();
      else go(1);
    }catch(error){setMessage(error instanceof Error?error.message:'Chưa lưu được lịch ôn.');}
    finally{setBusy(false);}
  }
  return <><PageHead title={labels[skill]} description={skill==='vocab'?'Ghi nhớ từ theo chủ đề, luyện cách đọc và dùng từ trong câu.':skill==='kanji'?'Học nghĩa, âm đọc và từ ghép thường gặp ở N5–N4.':'Nắm công thức, xem ví dụ và luyện dùng mẫu câu.'} action={skill==='grammar'?<Link className="btn secondary" to="/chia-dong-tu">Luyện chia động từ <ArrowRight size={16}/></Link>:undefined}/>
    <div className="toolbar"><label className="sr-only" htmlFor="study-search">Tìm bài học</label><input id="study-search" type="search" placeholder="Tìm bài học" value={query} onChange={e=>{setQuery(e.target.value);setPage(0);setIndex(0);clearView();}}/>
    <select aria-label="Cấp độ" value={level} onChange={e=>{const value=e.target.value;setParams(value==='all'?{}:{level:value});setPage(0);setIndex(0);clearView();}}><option value="all">N5 và N4</option><option>N5</option><option>N4</option></select>
    {topics.length>0&&<select aria-label="Chủ đề" value={topic} onChange={e=>{setTopic(e.target.value);setPage(0);setIndex(0);clearView();}}><option value="">Tất cả chủ đề</option>{topics.map(t=><option key={t}>{t}</option>)}</select>}
    <select aria-label="Số mục mỗi phiên" value={size} onChange={e=>{setSize(Number(e.target.value));setPage(0);setIndex(0);clearView();}}>{[10,20,30,50].map(n=><option key={n} value={n}>{n} mục / phiên</option>)}</select></div>
    <div className="tabs" role="group" aria-label="Chế độ học">{modes[skill].map(([key,label])=><button type="button" key={key} aria-pressed={mode===key} className={mode===key?'active':''} onClick={()=>{setMode(key);setIndex(0);setPage(0);clearView();}}>{label}</button>)}</div>
    {summary?<div className="panel"><Empty title="Hoàn thành phiên học" description="Tiến độ và lịch ôn đã được cập nhật."/><div className="toolbar centered"><button className="btn primary" onClick={()=>{setPage(offset+size<candidates.length?page+1:0);setIndex(0);clearView();}}>Mở phiên tiếp theo <ArrowRight size={16}/></button><Link to="/on-tap" className="btn secondary">Mở ôn tập</Link></div></div>:
      !row?<div className="panel"><Empty title="Không tìm thấy nội dung" description="Thử tìm theo từ khác hoặc đổi bộ lọc."/></div>:
      mode==='match'?<MatchGame key={batch.map(i=>i.id).join(',')} rows={(batch as Vocabulary[]).slice(0,6)} onDone={()=>setSummary(true)}/>:
      <section className="panel study-panel"><div className="row-heading"><div className="card-meta"><span className="badge">{row.level}</span><span>{direct?'Mục đã chọn':(index+1)+' / '+batch.length+' · Phiên '+(Math.floor(offset/size)+1)}</span>{'topic' in row&&<span>{row.topic}</span>}{data.progress[row.id]&&<span>{ratingLabels.find(([key])=>key===data.progress[row.id].rating)?.[1]}</span>}</div><div className="toolbar compact"><BookmarkButton id={row.id}/>{'jp' in row&&<Speak text={row.jp}/>}</div></div>
      {mode==='draw'&&'compounds' in row?<><h2 className="flash-title"><Japanese text={row.jp}/></h2><Drawing character={row.jp}/><p className="muted centered">Quan sát chữ mẫu và luyện viết trong ô.</p><div className="centered"><button className="btn secondary" onClick={()=>void rate('good')} disabled={busy}>Lưu lượt luyện</button></div></>:
      mode==='flash'||mode==='due'?skill==='grammar'&&'formula' in row?<div className="grammar-card"><h2 className="flash-title"><Japanese text={row.title}/></h2><div className="example"><b><Japanese text={row.formula}/></b><p>{row.meaning}</p></div><p>{row.usage}</p><p><b>Lỗi thường gặp</b> · {row.mistake}</p>{row.examples.map(example=><ExampleBlock key={example.jp} example={example}/>)}<ChoiceCard key={row.exercise.id} question={row.exercise} skill={skill} level={row.level} sourceId={row.id}/></div>:
      <><button type="button" className={'flash-surface '+(flip?'flipped':'')} onClick={()=>setFlip(v=>!v)} onPointerDown={e=>{pointer.current=e.clientX;}} onPointerUp={e=>{const start=pointer.current;pointer.current=null;if(start!==null&&Math.abs(e.clientX-start)>44){e.preventDefault();go(e.clientX<start?1:-1);}}}>
        <span className="flash-inner"><span className="flash-face"><span lang="ja">{title}</span><small>Chạm để lật thẻ</small></span><span className="flash-face flash-back"><b>{'vi' in row?row.vi:''}</b><span lang="ja">{'reading' in row?row.reading:'on' in row?[row.on,row.kun].filter(Boolean).join(' · '):''}</span><small>{'pos' in row?row.pos:'hanViet' in row?'Hán Việt · '+row.hanViet:''}</small></span></span>
      </button>{flip&&<div className="flash-details">{'mnemonic' in row&&<p>{row.mnemonic}{row.strokes?' · '+row.strokes+' nét':''}{row.radical?' · Bộ '+row.radical:''}</p>}<button className="text-link" onClick={()=>setExamples(!examples)}>{examples?'Ẩn ví dụ':'Xem ví dụ'} <ChevronDown size={16}/></button>{examples&&('example' in row?[row.example]:'compounds' in row?row.compounds:[]).map(example=><ExampleBlock key={example.jp} example={example}/>)}</div>}</>:
      <PracticeCard key={mode+row.id} row={row} skill={skill} mode={mode}/>}
      {(mode==='flash'||mode==='due')&&<div className="rating-row">{ratingLabels.map(([key,label])=><button key={key} className={'btn rating '+key} disabled={busy} onClick={()=>void rate(key)}>{label}</button>)}</div>}
      <div className="pager"><button className="btn secondary" disabled={index===0&&!direct} onClick={()=>go(-1)}><ArrowLeft size={16}/> Trước</button><button className="btn secondary" onClick={()=>{if(index>=batch.length-1&&!direct){if(offset+size<candidates.length){setPage(page+1);setIndex(0);clearView();}else setSummary(true);}else go(1);}}>Tiếp <ArrowRight size={16}/></button></div></section>}
    {message&&<p role="status" className="notice">{message}</p>}
  </>;
}

function PracticeCard({row,skill,mode}:{row:Vocabulary|Kanji|Grammar;skill:StudySkill;mode:Mode}){
  if('exercise' in row)return <ChoiceCard question={row.exercise} skill={skill} level={row.level} sourceId={row.id}/>;
  const original=examPool.find(q=>q.sourceId===row.id&&q.section===skill);
  if(!original)return null;
  if(mode==='meaning')return <ChoiceCard question={{id:original.id,prompt:original.prompt,options:original.options||[],answer:0,explanation:original.explanation}} skill={skill} level={row.level} sourceId={row.id}/>;
  if(mode==='type'&&'reading' in row)return <TypedExercise id={row.id} level={row.level} skill={skill} prompt={'Nhập từ tiếng Nhật có nghĩa 「'+row.vi+'」.'} answers={[row.jp,row.reading]} explanation={row.jp+' ('+row.reading+') · '+row.vi}/>;
  const catalog=(skill==='vocab'?content.vocab:content.kanji).filter(item=>item.level===row.level&&item.id!==row.id);
  const compound='compounds' in row?row.compounds.find(example=>example.jp.includes(row.jp))||row.compounds[0]:undefined;
  const compoundText=compound&&plain(compound.jp);
  const answer=mode==='reverse'?row.jp:'reading' in row?row.reading:compound?.reading||row.on||row.kun;
  const pool=catalog.map(item=>mode==='reverse'?item.jp:'reading' in item?item.reading:item.compounds.find(ex=>ex.jp.includes(item.jp))?.reading||item.compounds[0]?.reading||item.on||item.kun);
  const options=sortChoices([answer,...[...new Set(pool.filter(value=>value&&value!==answer))].slice(0,3)],row.id);
  const prompt=mode==='reverse'?'Từ hoặc chữ nào có nghĩa 「'+row.vi+'」?':'Chọn cách đọc của 「'+(compoundText||row.jp)+'」.';
  return <ChoiceCard question={{id:row.id+'-'+mode,prompt,options,answer:options.indexOf(answer),explanation:'Cách trả lời: '+answer+'. '+original.explanation}} skill={skill} level={row.level} sourceId={row.id}/>;
}

function ChoiceCard({question,skill,level,sourceId,onDone,position}:{question:Choice;skill:'vocab'|'kanji'|'grammar'|'reading';level:Level;sourceId:string;onDone?:(correct:boolean)=>void;position?:number}){
  const answer=useStudyStore(s=>s.recordAnswer);
  const mark=useStudyStore(s=>s.reviewCard);
  const [selected,setSelected]=useState<number|null>(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  async function select(index:number){
    if(busy||selected!==null)return;
    setBusy(true);
    try{
      const correct=index===question.answer;
      await answer({id:question.id,section:skill,level,prompt:question.prompt,selected:question.options[index],expected:question.options[question.answer],explanation:question.explanation,correct});
      if(correct&&skill!=='reading')await mark({id:sourceId,section:skill,level},'good');
      setSelected(index);onDone?.(correct);
    }catch(e){setError(e instanceof Error?e.message:'Không thể lưu câu trả lời.');}finally{setBusy(false);}
  }
  return <div className="choice-area"><h3>{position&&position+'. '}<Japanese text={question.prompt}/></h3><div className="options">{question.options.map((option,index)=><button key={option} type="button" className={'option '+(selected!==null&&index===question.answer?'correct':selected===index?'incorrect':'')} disabled={selected!==null||busy} onClick={()=>void select(index)}><span>{'ABCD'[index]}</span><Japanese text={option} interactive={false}/></button>)}</div>{selected!==null&&<div className={'notice '+(selected===question.answer?'success':'wrong')} role="status"><b>{selected===question.answer?'Chính xác!':'Xem lại đáp án'}</b><p><Japanese text={question.explanation} full/></p></div>}{error&&<p role="alert">{error}</p>}</div>;
}

function TypedExercise({id,level,skill,prompt,answers,explanation}:{id:string;level:Level;skill:StudySkill;prompt:string;answers:string[];explanation:string}){
  const {recordAnswer,reviewCard}=useStudyStore();
  const [input,setInput]=useState('');
  const [feedback,setFeedback]=useState<boolean|null>(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  return <form className="choice-area" onSubmit={async e=>{e.preventDefault();if(!input.trim()||busy)return;setBusy(true);const correct=answers.some(answer=>normalize(answer)===normalize(input));try{await recordAnswer({id,section:skill,level,prompt,expected:answers[0],selected:input,explanation,correct});if(correct)await reviewCard({id,section:skill,level},'good');setFeedback(correct);}catch(error){setError(error instanceof Error?error.message:'Không thể lưu.');}finally{setBusy(false);}}}><label><b><Japanese text={prompt}/></b><input value={input} lang="ja" onChange={e=>{setInput(e.target.value);setFeedback(null);}} placeholder="Nhập đáp án" required/></label><button className="btn primary" disabled={busy||feedback!==null}>Kiểm tra</button>{feedback!==null&&<p className={'notice '+(feedback?'success':'wrong')} role="status">{feedback?'Chính xác!':'Xem lại đáp án.'} <Japanese text={explanation}/></p>}{error&&<p role="alert">{error}</p>}</form>;
}

function MatchGame({rows,onDone}:{rows:Vocabulary[];onDone:()=>void}){
  const {recordAnswer,reviewCard}=useStudyStore();
  const [selected,setSelected]=useState('');
  const [matched,setMatched]=useState<string[]>([]);
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  const [targets]=useState(()=>shuffle(rows));
  async function connect(target:Vocabulary){
    const row=rows.find(item=>item.id===selected);
    if(!row||busy)return;
    setBusy(true);
    const correct=row.id===target.id||row.vi===target.vi;
    try{
      await recordAnswer({id:row.id+'-match',section:'vocab',level:row.level,prompt:row.jp,selected:target.vi,expected:row.vi,explanation:row.example.vi,correct});
      if(correct){
        await reviewCard({id:row.id,section:'vocab',level:row.level},'good');
        setMatched([...matched,row.id]);setSelected('');setMessage('Ghép đúng.');
      }else setMessage('Thử ghép lại từ '+row.jp+'.');
    }catch(error){setMessage(error instanceof Error?error.message:'Chưa lưu được lượt luyện.');}
    finally{setBusy(false);}
  }
  return <section className="panel"><h2>Ghép từ với nghĩa</h2><div className="form-grid"><div className="match-column">{rows.map(row=><button className={'option '+(row.id===selected?'chosen':'')} disabled={matched.includes(row.id)||busy} key={row.id} onClick={()=>setSelected(row.id)} aria-pressed={row.id===selected}><Japanese text={row.jp}/>{matched.includes(row.id)&&<Check size={16}/>}</button>)}</div><div className="match-column">{targets.map(row=><button className="option" key={row.id} disabled={matched.includes(row.id)||!selected||busy} onClick={()=>void connect(row)}>{row.vi}{matched.includes(row.id)&&<Check size={16}/>}</button>)}</div></div><p role="status">{message}</p>{matched.length===rows.length&&<button className="btn primary" onClick={onDone}>Hoàn thành phiên</button>}</section>;
}

function LessonChooser<T extends {id:string;level:Level}>({title,description,section,rows,label,render}:{title:string;description:string;section:'reading'|'translation'|'writing';rows:T[];label:(row:T)=>string;render:(row:T)=>React.ReactNode}){
  const [params,setParams]=useSearchParams();
  const level=params.get('level')||'all';
  const ids=params.get('items')?.split(',');
  const filtered=rows.filter(row=>(level==='all'||row.level===level)&&(!ids||ids.includes(row.id)));
  const row=filtered.find(item=>item.id===params.get('id'))||filtered[0];
  const index=row?filtered.indexOf(row):-1;
  function choose(item:T){setParams(previous=>{const next=new URLSearchParams(previous);next.set('id',item.id);return next;});}
  useStudyClock();
  return <><PageHead title={title} description={description}/><div className="toolbar"><select aria-label="Cấp độ" value={level} onChange={e=>setParams(e.target.value==='all'?{}:{level:e.target.value})}><option value="all">N5 và N4</option><option>N5</option><option>N4</option></select>{row&&<select className="lesson-picker" aria-label="Chọn bài" value={row.id} onChange={e=>{const item=filtered.find(item=>item.id===e.target.value);if(item)choose(item);}}>{filtered.map((item,i)=><option key={item.id} value={item.id}>{i+1}. {plain(label(item))}</option>)}</select>}</div>
    {row?<><section className="panel lesson-panel" key={row.id}><div className="row-heading"><div className="card-meta"><span className="badge">{row.level}</span><span>Bài {index+1}/{filtered.length} · {labels[section]}</span></div><BookmarkButton id={row.id}/></div>{render(row)}</section><div className="pager standalone"><button className="btn secondary" disabled={index<=0} onClick={()=>choose(filtered[index-1])}><ArrowLeft size={16}/> Bài trước</button><button className="btn secondary" disabled={index>=filtered.length-1} onClick={()=>choose(filtered[index+1])}>Bài tiếp <ArrowRight size={16}/></button></div></>:<div className="panel"><Empty title="Chưa có bài phù hợp" description="Chọn một cấp độ khác để xem bài tập."/></div>}</>;
}

function ReadLesson({row}:{row:Reading}){
  const [translation,setTranslation]=useState(false);
  const [evidence,setEvidence]=useState<number[]>([]);
  const [grades,setGrades]=useState<Record<string,boolean>>({});
  const mark=useStudyStore(s=>s.reviewCard);
  return <><h2>{row.title}</h2><article className="reading-passage">{row.paragraphs.map((p,i)=><p className={evidence.includes(i)?'evidence':''} key={i}><Japanese text={p}/></p>)}</article>
  <button className="btn secondary" onClick={()=>setTranslation(!translation)}>{translation?'Ẩn bản dịch':'Xem bản dịch'}</button>{translation&&<p className="example">{row.translation}</p>}
  <details className="words"><summary>Từ vựng quan trọng</summary>{row.words.map(word=><p key={word.jp}><Japanese text={word.jp}/> · <span lang="ja">{word.reading}</span> · {word.vi}</p>)}</details>
  {row.questions.map((q,i)=><ChoiceCard key={q.id} question={q} skill="reading" level={row.level} sourceId={row.id} position={i+1} onDone={correct=>{setEvidence(previous=>[...previous,q.evidence]);const next={...grades,[q.id]:correct};setGrades(next);if(Object.keys(next).length===row.questions.length)void mark({id:row.id,section:'reading',level:row.level},Object.values(next).every(Boolean)?'good':'again').catch(()=>{});}}/>)}</>;
}

export function ReadingPage(){
  return <LessonChooser title="Đọc hiểu" description="Luyện đọc văn bản N5–N4 và xem câu chứa bằng chứng sau khi trả lời." section="reading" rows={content.reading} label={row=>row.title} render={row=><ReadLesson row={row}/>}/>;
}

function WrittenLesson({row,skill}:{row:Translation|Writing;skill:'translation'|'writing'}){
  const [input,setInput]=useState('');
  const [submitted,setSubmitted]=useState(false);
  const [checked,setChecked]=useState<string[]>([]);
  const [saved,setSaved]=useState(false);
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const {reviewCard,recordAnswer,data}=useStudyStore();
  const example:Example='sentence' in row?row.sentence:row.prompt;
  const profile=data.settings.profile;
  const templates:[RegExp,string,string][]=[[/出身|生まれ/,profile.hometown,'はPLACE出身です。'],[/住ん|住み/,profile.residence,'はPLACEに住んでいます。'],[/大学|学校/,profile.university,'はPLACEで勉強しています。'],[/専攻|学部/,profile.major,'はPLACEを勉強しています。'],[/趣味|好きなこと/,profile.interests,'の趣味はPLACEです。'],[/将来|目標/,profile.goals,'の将来の目標はPLACEです。']];
  const template=skill==='writing'?templates.find(([key,value])=>value&&key.test(plain(example.jp))):undefined;
  const personal=template?'私'+template[2].replace('PLACE',template[1]):'';
  return <><h2 className="written-prompt"><Japanese text={example.jp}/><Speak text={example.jp}/></h2>{'keywords' in row&&<details className="words"><summary>Gợi ý từ khóa</summary><p>{row.keywords.join(' · ')}</p></details>}
    <form className="written-form" onSubmit={e=>{e.preventDefault();if(input.trim()){setSubmitted(true);setSaved(false);setChecked([]);}}}><label>{skill==='translation'?'Bản dịch của bạn':'Câu trả lời của bạn'}<textarea required rows={4} lang={skill==='translation'?'vi':'ja'} maxLength={4000} value={input} onChange={e=>{setInput(e.target.value);setSubmitted(false);setSaved(false);}} placeholder={skill==='translation'?'Nhập bản dịch tiếng Việt…':'Nhập câu trả lời tiếng Nhật…'}/></label><button className="btn primary" disabled={!input.trim()}>Đối chiếu bài làm</button></form>
    {submitted&&<div className="written-review"><h3>Câu trả lời của bạn</h3><p className="example pre-line">{input}</p><h3>{skill==='translation'?'Bản dịch mẫu':'Câu trả lời mẫu'}</h3>{'samples' in row?<><p>Nghĩa câu hỏi · {row.prompt.vi}</p>{personal&&<div className="example"><b>Gợi ý từ hồ sơ</b><p><Japanese text={personal}/></p></div>}{row.samples.map(sample=><ExampleBlock key={sample.jp} example={sample}/>)}</>:<p className="example">{row.sentence.vi}</p>}<p><b>Ngữ pháp</b> · {row.grammar}</p>{'words' in row&&<p>{row.words.map(word=>word.jp+'（'+word.reading+'）: '+word.vi).join(' · ')}</p>}<h3>Các ý tự đánh giá</h3>
    {row.checklist.map(item=><label className="check" key={item}><input type="checkbox" checked={checked.includes(item)} onChange={e=>{setSaved(false);setChecked(e.target.checked?[...checked,item]:checked.filter(value=>value!==item));}}/>{item}</label>)}
    <button className="btn secondary" disabled={saved||busy} onClick={async()=>{setBusy(true);try{const correct=checked.length===row.checklist.length;await recordAnswer({id:row.id,section:skill,level:row.level,prompt:example.jp,selected:input,expected:'sentence' in row?row.sentence.vi:row.samples.map(s=>s.jp).join(' / '),explanation:row.grammar,correct});await reviewCard({id:row.id,section:skill,level:row.level},correct?'good':'hard');setSaved(true);}catch(error){setError(error instanceof Error?error.message:'Không lưu được kết quả.');}finally{setBusy(false);}}}>Lưu tự đánh giá</button>{saved&&<p role="status">Đã lưu · {checked.length}/{row.checklist.length} tiêu chí.</p>}{error&&<p role="alert">{error}</p>}</div>}
  </>;
}

export function WrittenPage({skill}:{skill:'translation'|'writing'}){
  return <LessonChooser<Translation|Writing> section={skill} title={labels[skill]} description={skill==='translation'?'Dịch Nhật → Việt, đối chiếu bản mẫu và tự kiểm tra các ý chính.':'Tập trả lời bằng tiếng Nhật và tự đánh giá theo tiêu chí của từng câu.'} rows={content[skill]} label={row=>'sentence' in row?row.sentence.jp:row.prompt.jp} render={row=><WrittenLesson row={row} skill={skill}/>}/>;
}

export function Conjugation(){
  const [row,setRow]=useState(conjugations[0]);
  useStudyClock();
  return <><PageHead title="Chia động từ" description="So sánh ba nhóm động từ rồi luyện một dạng ngẫu nhiên."/><section className="panel"><h2>Bảng chia theo nhóm</h2><div className="table-wrap"><table><thead><tr>{['Nhóm','Từ điển','ます','て','ない','た','Khả năng'].map(i=><th key={i}>{i}</th>)}</tr></thead><tbody>{conjugationTable.map(line=><tr key={line[1]}>{line.map((value,i)=><td key={i}>{i===0?value:<Japanese text={value}/>}</td>)}</tr>)}</tbody></table></div></section><section className="panel standalone"><div className="row-heading"><h2>{row.group}</h2><button className="btn secondary" onClick={()=>setRow(shuffle(conjugations.filter(i=>i.id!==row.id))[0])}><Shuffle size={16}/> Câu khác</button></div><TypedExercise key={row.id} id={row.id} level="N5" skill="grammar" prompt={'Chia '+row.word+' sang '+row.form+'.'} answers={[row.answer,row.display]} explanation={row.display+' · '+row.rule}/></section></>;
}
