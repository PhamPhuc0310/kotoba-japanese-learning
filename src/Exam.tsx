import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CalendarDays, ClipboardList, Clock3, Flag, Layers3, Lightbulb, RotateCcw, Shuffle } from 'lucide-react';
import { useStudyStore } from './core/store';
import { countdown, countUnanswered, createExamSession, DEFAULT_EXAM_CONFIG, EXAM_SECTIONS, generateExam, hasAnswer, isWritten, shuffleOptions, type ExamConfig, type ExamQuestion, type ExamSession } from './core/exam';
import { examPool, labels, paths } from './content';
import { Empty, Japanese, PageHead, useStudyClock } from './ui';
import { fixedExam, fixedNames } from './content/forms';

const points=(value:number|null)=>value===null?'Chờ tự chấm':new Intl.NumberFormat('vi-VN',{maximumFractionDigits:2}).format(value);

export function ExamPage(){
  const {data,startExam}=useStudyStore();
  const nav=useNavigate();
  const [params]=useSearchParams();
  const preferred=Number(params.get('minutes'));
  const shorter=Number.isInteger(preferred)&&preferred>0&&preferred<60;
  const [config,setConfig]=useState<ExamConfig>(shorter?{...DEFAULT_EXAM_CONFIG,minutes:preferred,counts:{vocab:Math.max(1,Math.round(preferred/6)),kanji:Math.max(1,Math.round(preferred/6)),grammar:Math.max(1,Math.round(preferred/6)),reading:Math.max(1,Math.round(preferred/8)),translation:preferred>=15?1:0,writing:preferred>=20?1:0}}:{...DEFAULT_EXAM_CONFIG,counts:{...DEFAULT_EXAM_CONFIG.counts}});
  const [custom,setCustom]=useState(shorter);
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  async function begin(index?:number){
    if(busy)return;
    setBusy(true);setError('');
    try{
      const questions=index===undefined?generateExam(examPool,config):fixedExam(index);
      await startExam(createExamSession(questions,{title:index===undefined?'Đề ngẫu nhiên · '+(config.level==='mixed'?'N5–N4':config.level):'Đề '+(index+1)+' · '+fixedNames[index], minutes:index===undefined?config.minutes:60}));
    }catch(error){setError(error instanceof Error?error.message:'Không thể bắt đầu đề thi.');}
    finally{setBusy(false);}
  }
  return <><PageHead title="Thi thử FSOFT" description="Mô phỏng bài đánh giá Nhật ngữ N5–N4 theo hình thức trắc nghiệm và tự luận."/>
  {data.activeExam?<ActiveExam key={data.activeExam.id} session={data.activeExam}/>:<>
    <section className="panel exam-intro"><div className="section-title"><span className="tile-icon rose"><ClipboardList size={24}/></span><div><h2>Bài thi mô phỏng</h2><p>Cấu hình luyện tập đề xuất của KOTOBA.</p></div></div><div className="exam-meta"><span><Layers3 size={17}/> 44 câu</span><span><Clock3 size={17}/> 60 phút</span><span>100 điểm</span></div><div className="toolbar compact"><button className="btn primary" disabled={busy} onClick={()=>void begin(0)}>Bắt đầu đề 1 <ArrowRight size={16}/></button><button className="btn secondary" onClick={()=>setCustom(!custom)}><Shuffle size={16}/> {custom?'Ẩn cấu hình':'Tạo đề ngẫu nhiên'}</button></div></section>
    {custom&&<form className="panel standalone settings-form" onSubmit={(e:FormEvent)=>{e.preventDefault();void begin();}}><h2>Cấu hình đề ngẫu nhiên</h2><div className="form-grid"><label>Cấp độ<select value={config.level} onChange={e=>setConfig({...config,level:e.target.value as ExamConfig['level']})}><option value="mixed">N5 và N4</option><option>N5</option><option>N4</option></select></label><label>Thời gian (phút)<input type="number" required min={1} max={240} value={config.minutes} onChange={e=>setConfig({...config,minutes:Number(e.target.value)})}/></label>{EXAM_SECTIONS.map(section=>{const max=examPool.filter(q=>q.section===section&&(config.level==='mixed'||q.level===config.level)).length;return <label key={section}>{labels[section]} <span className="muted">({max} câu có sẵn)</span><input aria-label={'Số câu '+labels[section]} type="number" required min={0} max={max} value={config.counts[section]} onChange={e=>setConfig({...config,counts:{...config.counts,[section]:Number(e.target.value)}})}/></label>;})}</div><button className="btn primary" disabled={busy}>Bắt đầu đề ngẫu nhiên <ArrowRight size={17}/></button></form>}
    {error&&<p className="notice wrong" role="alert">{error}</p>}
    <section className="standalone"><div className="row-heading"><h2>Đề luyện tập</h2></div><div className="panel link-list">{fixedNames.map((title,index)=><button key={title} onClick={()=>void begin(index)} disabled={busy}><span className="badge">Đề {index+1}</span><b>{title}</b><span>44 câu · 60 phút</span><ArrowRight size={17}/></button>)}</div></section>
    <section className="standalone"><h2>Lịch sử thi</h2>{data.exams.length?<div className="panel link-list">{data.exams.map(result=><button key={result.id} onClick={()=>nav('/thi-thu/ket-qua/'+result.id)}><CalendarDays size={17}/><b>{result.session.title}</b><span>{result.score.total!==null?points(result.score.total)+' điểm':points(result.score.objective)+' điểm trắc nghiệm'}</span><ArrowRight size={17}/></button>)}</div>:<div className="panel"><Empty title="Chưa có kết quả" description="Kết quả hiện ở đây sau khi bạn nộp bài."/></div>}</section>
  </>}</>;
}

function ActiveExam({session}:{session:ExamSession}){
  const {saveExamProgress,submitExam,discardExam}=useStudyStore();
  const [now,setNow]=useState(Date.now());
  const [confirm,setConfirm]=useState<'submit'|'discard'|null>(null);
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const navigation=useNavigate();
  useStudyClock();
  const clock=countdown(session.deadline,now);
  const question=session.questions[session.index];
  const blanks=countUnanswered(session);
  useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),400);return ()=>clearInterval(timer);},[]);
  useEffect(()=>{
    if(!clock.expired)return;
    void submitExam(session.id).then(result=>{if(result) navigation('/thi-thu/ket-qua/'+result.id,{replace:true});}).catch(error=>setError(error instanceof Error?error.message:'Không thể tự nộp bài.'));
  },[clock.expired,navigation,session.id,submitExam]);
  function change(patch:Parameters<typeof saveExamProgress>[1]){
    void saveExamProgress(session.id,patch).catch(error=>setError(error instanceof Error?error.message:'Không thể lưu bài làm.'));
  }
  async function commit(){
    if(busy)return;
    setBusy(true);setError('');
    try{
      if(confirm==='discard')await discardExam(session.id);
      else {
        const result=await submitExam(session.id);
        if(result)navigation('/thi-thu/ket-qua/'+result.id,{replace:true});
      }
      setConfirm(null);
    }catch(error){setError(error instanceof Error?error.message:'Không thể hoàn tất thao tác.');}
    finally{setBusy(false);}
  }
  return <div className="exam-layout">
    <section className="panel exam-question">
      <div className="row-heading"><div><span className="badge">{labels[question.section]} · {question.level}</span><p className="muted compact-copy">Câu {session.index+1} / {session.questions.length}</p></div><button className={'icon-button '+(session.flagged.includes(question.id)?'saved':'')} aria-label="Đánh dấu phân vân" aria-pressed={session.flagged.includes(question.id)} onClick={()=>change({flag:{id:question.id,value:!session.flagged.includes(question.id)}})}><Flag size={19} fill={session.flagged.includes(question.id)?'currentColor':'none'}/></button></div>
      {question.passage&&<article className="reading-passage pre-line"><Japanese text={question.passage} exam/></article>}
      {isWritten(question.section)&&<p className="muted">{question.section==='translation'?'Dịch câu sau sang tiếng Việt.':'Trả lời câu hỏi sau bằng tiếng Nhật.'}</p>}
      <h2 className="exam-prompt"><Japanese text={question.prompt} exam/></h2>
      {isWritten(question.section)?<ExamTextarea key={question.id} answer={String(session.answers[question.id]??'')} onChange={value=>change({answer:{id:question.id,value}})} disabled={clock.expired}/>:<div className="options">{question.options?.map((option,index)=><button className={'option '+(session.answers[question.id]===index?'chosen':'')} key={index} disabled={clock.expired} aria-pressed={session.answers[question.id]===index} onClick={()=>change({answer:{id:question.id,value:index}})}><span>{'ABCD'[index]}</span><Japanese text={option} exam/></button>)}</div>}
      {hasAnswer(session,question)&&!isWritten(question.section)&&<button className="text-link small" onClick={()=>change({answer:{id:question.id,value:null}})}>Bỏ lựa chọn</button>}
      <div className="pager"><button className="btn secondary" disabled={session.index===0} onClick={()=>change({index:session.index-1})}><ArrowLeft size={16}/> Câu trước</button><button className="btn secondary" disabled={session.index+1===session.questions.length} onClick={()=>change({index:session.index+1})}>Câu tiếp <ArrowRight size={16}/></button></div>
    </section>
    <aside className="panel exam-controls"><p className="muted">{session.title}</p><div className={'timer '+(clock.warning!==null?'urgent':'')} aria-label="Thời gian còn lại"><Clock3 size={23}/>{clock.label}</div>
      {clock.warning!==null&&<p className="notice wrong" role="status">Còn dưới {clock.warning} phút.</p>}
      <p>{blanks} câu chưa làm</p><div className="palette" aria-label="Danh sách câu hỏi">{session.questions.map((item,index)=><button className={(session.index===index?' current':'')+(hasAnswer(session,item)?' filled':'')+(session.flagged.includes(item.id)?' flagged':'')} aria-label={'Câu '+(index+1)+(hasAnswer(session,item)?', đã làm':'')+(session.flagged.includes(item.id)?', phân vân':'')} aria-current={session.index===index?'step':undefined} key={item.id} onClick={()=>change({index})}>{index+1}</button>)}</div>
      <button className="btn primary full-width" onClick={()=>setConfirm('submit')}>Nộp bài</button><button className="text-link small" onClick={()=>setConfirm('discard')}>Hủy bài đang làm</button>
    </aside>
    {error&&<p className="notice wrong" role="alert">{error}</p>}
    {confirm&&<div className="dialog-shade"><section className="panel dialog" role="dialog" aria-modal="true" aria-labelledby="exam-confirm"><h2 id="exam-confirm">{confirm==='submit'?'Nộp bài thi?':'Hủy bài thi?'}</h2><p>{confirm==='submit'?(blanks?'Bạn còn '+blanks+' câu chưa làm.':'Bạn đã trả lời tất cả các câu hỏi.'):'Lượt làm bài hiện tại sẽ bị xoá.'}</p><div className="toolbar"><button className="btn secondary" disabled={busy} onClick={()=>setConfirm(null)}>Tiếp tục làm bài</button><button className={confirm==='submit'?'btn primary':'btn danger'} disabled={busy} onClick={()=>void commit()}>{confirm==='submit'?'Xác nhận nộp':'Xác nhận hủy'}</button></div></section></div>}
  </div>;
}
function ExamTextarea({answer,onChange,disabled}:{answer:string;onChange:(value:string)=>void;disabled:boolean}){
  const [value,setValue]=useState(answer);
  return <label className="exam-textarea">Câu trả lời<textarea maxLength={4000} rows={6} value={value} disabled={disabled} onChange={e=>{setValue(e.target.value);onChange(e.target.value);}}/></label>;
}

export function ExamResult(){
  const {id}=useParams();
  const result=useStudyStore(s=>s.data.exams.find(item=>item.id===id));
  const grade=useStudyStore(s=>s.gradeExam);
  const start=useStudyStore(s=>s.startExam);
  const nav=useNavigate();
  const [checklist,setChecklist]=useState<Record<string,number[]>>({});
  const [self,setSelf]=useState<Record<string,number>>({});
  const [detail,setDetail]=useState<'all'|'wrong'>('all');
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  if(!result)return <div className="panel"><Empty title="Không tìm thấy kết quả" description="Xem lịch sử thi trên thiết bị này." to="/thi-thu" label="Quay lại thi thử"/></div>;
  const {session,score}=result;
  const answerable=session.questions.filter(q=>isWritten(q.section)&&hasAnswer(session,q));
  const pending=answerable.filter(q=>result.selfGrades[q.id]===undefined&&self[q.id]===undefined);
  const elapsed=Math.floor(result.elapsedMs/1000);
  const misses=(q:ExamQuestion)=>!hasAnswer(session,q)||(!isWritten(q.section)&&session.answers[q.id]!==q.answer)||(isWritten(q.section)&&result.selfGrades[q.id]!==undefined&&result.selfGrades[q.id]<1);
  const questions=detail==='all'?session.questions:session.questions.filter(misses);
  const sections=EXAM_SECTIONS.filter(section=>score.sections[section].maxPoints>0);
  const retry=session.questions.filter(q=>misses(q)&&!isWritten(q.section));
  async function retryMisses(){
    if(!result||!retry.length||busy)return;
    setBusy(true);
    try{await start(createExamSession(retry.map(q=>shuffleOptions(q)),{title:'Luyện lại · '+result.session.title,minutes:Math.max(5,Math.ceil(retry.length*1.5))}));nav('/thi-thu');}
    catch(error){setError(error instanceof Error?error.message:'Không thể mở bài luyện lại.');}
    finally{setBusy(false);}
  }
  return <><PageHead title="Kết quả thi thử" description={session.title} action={<Link className="btn secondary" to="/thi-thu"><ArrowLeft size={17}/> Danh sách đề</Link>}/><div className="metric-grid">{[['Trắc nghiệm',points(score.objective)+' / '+score.objectiveMax],['Tự luận',score.subjective===null?'Chờ tự chấm':points(score.subjective)+' / '+score.subjectiveMax],['Tổng điểm',score.total===null?'Chờ tự chấm':points(score.total)+' / '+score.maxPoints],['Thời gian',Math.floor(elapsed/60)+' phút '+elapsed%60+' giây']].map(([label,value])=><div key={label} className="panel metric"><span className="metric-label">{label}</span><b>{value}</b></div>)}</div>
    <div className="dashboard-middle standalone"><section className="panel"><h2>Kết quả theo phần</h2>{sections.map(section=>{const value=score.sections[section];return <div className="result-row" key={section}><b>{labels[section]}</b><progress max={value.maxPoints} value={value.points??0}/><span>{value.points===null?'Chờ':points(value.points)+' / '+value.maxPoints}</span></div>;})}</section><section className="panel"><h2>Phân tích bài làm</h2><p>{score.correct} câu đúng · {score.incorrect} câu sai · {score.unanswered} câu bỏ trống</p><h3><Lightbulb size={17}/> Phần nên ôn</h3>{sections.filter(section=>score.sections[section].incorrect||score.sections[section].unanswered||((score.sections[section].points??score.sections[section].maxPoints)<score.sections[section].maxPoints)).map(section=><Link className="task" key={section} to={paths[section]}>{labels[section]} <ArrowRight size={16}/></Link>)}<div className="toolbar">{retry.length>0&&<button className="btn secondary" disabled={busy} onClick={()=>void retryMisses()}><RotateCcw size={16}/> Làm lại {retry.length} câu</button>}<Link className="text-link" to="/so-loi">Mở sổ lỗi sai</Link></div></section></div>
    <section className="standalone"><div className="row-heading"><h2>Chi tiết từng câu</h2><div className="toolbar compact"><button className={'btn '+(detail==='all'?'primary':'secondary')} onClick={()=>setDetail('all')}>Tất cả</button><button className={'btn '+(detail==='wrong'?'primary':'secondary')} onClick={()=>setDetail('wrong')}>Sai hoặc bỏ trống</button></div></div>
    {answerable.length>0&&score.subjective===null&&<p className="notice">Mở từng câu tự luận, đánh dấu các tiêu chí đã đạt và xác nhận điểm. Còn {pending.length} câu cần tự đánh giá.</p>}
    {questions.map(q=>{const chosen=session.answers[q.id];const correct=!misses(q);const current=checklist[q.id]||[];
      return <details className="panel result-detail" key={q.id}><summary><span className={'badge '+(correct?'green':'rose')}>Câu {session.questions.indexOf(q)+1}</span><b>{labels[q.section]} · {q.level}</b><span>{!hasAnswer(session,q)?'Bỏ trống':isWritten(q.section)?result.selfGrades[q.id]!==undefined?'Đã tự chấm':'Tự đánh giá':correct?'Đúng':'Sai'}</span></summary>
      {q.passage&&<p className="reading-passage pre-line"><Japanese text={q.passage} full/></p>}<h3><Japanese text={q.prompt} full/></h3>
      {q.options&&<ol className="result-options">{q.options.map((option,index)=><li key={index} className={index===q.answer?'correct':index===chosen?'incorrect':''}><Japanese text={option} full/> {index===q.answer?' · Đáp án đúng':index===chosen?' · Đã chọn':''}</li>)}</ol>}
      <p className="pre-line"><b>Bài làm</b> · <Japanese text={typeof chosen==='number'?q.options?.[chosen]||'':chosen||'Bỏ trống'} full/></p><p className="pre-line"><Japanese text={q.explanation} full/></p>
      {q.models?.map(model=><p key={model} className="example pre-line"><Japanese text={model} full/></p>)}
      {isWritten(q.section)&&hasAnswer(session,q)&&<div className="written-review"><h3>Tiêu chí tự chấm</h3>{q.checklist?.map((item,index)=><label key={item} className="check"><input type="checkbox" checked={current.includes(index)} onChange={e=>{setChecklist({...checklist,[q.id]:e.target.checked?[...current,index]:current.filter(x=>x!==index)});setSelf(previous=>Object.fromEntries(Object.entries(previous).filter(([key])=>key!==q.id)));}}/>{item}</label>)}<button className="btn secondary" onClick={()=>setSelf({...self,[q.id]:current.length/(q.checklist?.length||1)})}>Xác nhận {current.length}/{q.checklist?.length} tiêu chí</button>{self[q.id]!==undefined&&<span role="status"> Đã xác nhận</span>}</div>}
      {q.sourceId&&!isWritten(q.section)&&<Link className="text-link" to={paths[q.section]+'?id='+encodeURIComponent(q.sourceId)}>Ôn kiến thức <ArrowRight size={16}/></Link>}</details>;
    })}
    {answerable.length>0&&<button className="btn primary standalone" disabled={busy||pending.length>0||Object.keys(self).length===0} onClick={async()=>{setBusy(true);try{await grade(result.id,self);setSelf({});}catch(error){setError(error instanceof Error?error.message:'Chưa lưu được điểm.');}finally{setBusy(false);}}}>Lưu điểm tự luận</button>}{error&&<p role="alert">{error}</p>}
    </section></>;
}
