import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownToLine, ArrowRight, BarChart3, BookOpen, Bookmark, CalendarDays, Check, ChevronRight, ClipboardList, Clock3, Flame, GraduationCap, Languages, Library, RotateCcw, Sparkles, Target, Upload, Zap } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import hero from './hero.svg';
import { useStudyStore } from './core/store';
import { learningDay, addDays, currentStreak, daysUntilExam } from './core/time';
import { buildStudyPlan } from './core/plan';
import { getDueReviews } from './core/review';
import { inventory, labels, paths, content, examPool } from './content';
import type { ExamSection } from './core/exam';
import { Empty, Japanese, PageHead, useStudyClock } from './ui';

function useInsights(){
  const {data}=useStudyStore();
  const today=learningDay();
  const day=data.daily[today];
  const seconds=Object.values(data.daily).reduce((total,entry)=>total+entry.seconds,0);
  const reviewed=Object.values(data.progress);
  const due=getDueReviews(data.progress,data.mistakes);
  const daysLeft=daysUntilExam(data.settings.examDate);
  const practice=reviewed.reduce<Record<string,number>>((result,item)=>({...result,[item.section]:(result[item.section]||0)+1}),{});
  return {data,today,day,seconds,reviewed,due,daysLeft,practice};
}

export function Dashboard(){
  const {data,day,due,daysLeft,practice,reviewed}=useInsights();
  const goal=Math.max(1,data.settings.dailyMinutes*60);
  const pct=Math.min(100,Math.floor((day?.seconds||0)*100/goal));
  const last=data.exams[0];
  const focus=buildStudyPlan(data,inventory).days.flatMap(day=>day.tasks).find(t=>t.section&&t.kind==='study');
  const recentId=examPool.find(q=>q.id===data.recentItem)?.sourceId||data.recentItem;
  const recent=inventory.find(item=>item.id===recentId);
  const primary=recent?paths[recent.section]+'?id='+encodeURIComponent(recent.id):focus?.section?paths[focus.section]:'/tu-vung';
  const items=[
    {link:'/tu-vung',label:'Từ vựng', value:practice.vocab||0,total:content.vocab.length,Icon:BookOpen,tone:'rose'},
    {link:'/kanji',label:'Kanji',value:reviewed.filter(p=>p.section==='kanji'&&(p.rating==='good'||p.rating==='easy')).length,total:content.kanji.length,Icon:Languages,tone:'green'},
    {link:'/ngu-phap',label:'Ngữ pháp',value:inventory.filter(item=>item.section==='grammar'&&data.completed[item.id]).length,total:content.grammar.length,Icon:Library,tone:'gold'},
    {link:'/on-tap',label:'Cần ôn lại',value:due.length,total:null,Icon:RotateCcw,tone:'violet'},
  ];
  return <div className="dashboard">
    <section className="hero">
      <img src={hero} alt="" className="hero-art" fetchPriority="high"/>
      <div className="petals" aria-hidden="true"><i/><i/><i/><i/></div>
      <div className="hero-content"><Link to="/lo-trinh" className="hero-tag"><span/><span>FSOFT SPRINT</span></Link>
      <div className="hero-jp" lang="ja">こんにちは！</div><h1>Chào {data.settings.name.trim()||'bạn'}!</h1>
      <p>Hôm nay mình cùng tiến bộ thêm một chút nhé.</p>
      <div className="hero-buttons"><Link to={primary} className="btn primary">Tiếp tục học <ArrowRight size={17}/></Link><Link to="/thi-thu" className="btn hero-secondary"><ClipboardList size={16}/> Thi thử ngay</Link></div></div>
      <Link to="/cai-dat" className="hero-exam"><CalendarDays size={15}/><span>{daysLeft>0?<><b>{daysLeft} ngày</b> đến kỳ thi</>:daysLeft===0?'Hôm nay là ngày thi':'Đổi ngày thi'}</span></Link>
    </section>
    <div className="dashboard-middle">
      <section className="panel goal-panel"><div className="section-title"><span className="tile-icon rose"><Target size={20}/></span><div><h2>Mục tiêu hôm nay</h2><p>{Math.floor((day?.seconds||0)/60)} / {data.settings.dailyMinutes} phút học</p></div></div>
        <div className="goal-bottom"><div><b>{pct===100?'Đã đạt mục tiêu!':'Từng phút học đều có ích'}</b><p>{pct===100?'Bạn có thể ôn thêm những mục đến hạn.':'Bắt đầu với một bài học ngắn.'}</p></div><svg viewBox="0 0 80 80" className="progress-ring" role="img" aria-label={pct+' phần trăm'}><circle cx="40" cy="40" r="34"/><circle cx="40" cy="40" r="34" pathLength="100" strokeDasharray={pct+' 100'} transform="rotate(-90 40 40)"/><text x="40" y="45" textAnchor="middle">{pct}%</text></svg></div>
      </section>
      <section className="panel levels-panel"><div className="section-title"><span className="tile-icon green"><GraduationCap size={21}/></span><div><h2>Tiến độ JLPT</h2><p>Các mục đã luyện theo cấp độ</p></div></div>
        {(['N5','N4'] as const).map(level=>{const total=inventory.filter(i=>i.level===level).length;const count=inventory.filter(i=>i.level===level&&(data.progress[i.id]||data.completed[i.id])).length;return <div className="level-progress" key={level}><b>{level}</b><progress max={Math.max(1,total)} value={count}/><span>{count}/{total}</span></div>;})}</section>
    </div>
    <section className="overview"><div className="row-heading"><h2>Tổng quan học tập</h2><Link className="text-link" to="/thong-ke">Xem thống kê <ChevronRight size={15}/></Link></div>
    <div className="metric-grid">{items.map(({link,label,value,total,Icon,tone})=><Link to={link} className="panel metric" key={link}><span className={'tile-icon '+tone}><Icon size={19}/></span><span className="metric-label">{label}</span><div><b>{value}</b>{total!==null&&<span> / {total}</span>}</div><ChevronRight size={15} className="metric-arrow"/></Link>)}</div></section>
    <section className="dashboard-middle"><div className="panel"><div className="section-title"><span className="tile-icon gold"><BarChart3 size={20}/></span><div><h2>Hoạt động 7 ngày</h2><p>Thời gian luyện tập</p></div></div><ActivityChart/></div>
    <div className="panel"><div className="section-title"><span className="tile-icon violet"><ClipboardList size={20}/></span><div><h2>Thi thử gần nhất</h2><p>Kết quả và phần cần ôn</p></div></div>{last?<><p className="result-big">{last.score.total===null?last.score.objective+' / '+last.score.objectiveMax:last.score.total+' / '+last.score.maxPoints}</p><p>{last.session.title}</p><Link className="text-link" to={'/thi-thu/ket-qua/'+last.id}>Xem kết quả <ArrowRight size={16}/></Link></>:<Empty title="Chưa có bài thi" description="Làm một đề để xem phần nào cần ôn thêm." to="/thi-thu" label="Chọn đề thi"/>}</div></section>
    <section className="panel next-panel"><div className="section-title"><span className="tile-icon rose"><Sparkles size={20}/></span><div><h2>Gợi ý học tiếp</h2><p>{focus?.title||'Luyện từ vựng N5 để bắt đầu.'}</p></div></div><Link className="btn secondary" to={primary}>Mở bài học <ArrowRight size={16}/></Link></section>
    <section className="panel"><h2>Nhiệm vụ hôm nay</h2><div className="link-list daily-list">{([['Học đủ '+data.settings.dailyMinutes+' phút',pct===100,primary],['Ôn 5 mục',(day?.reviewed||0)>=5,'/on-tap'],['Trả lời 10 câu',(day?.answered||0)>=10,'/thi-thu']] as const).map(([label,done,path])=><Link key={label} to={path}><span className={'mission-mark '+(done?'done':'')}>{done&&<Check size={13}/>}</span><b>{label}</b><ChevronRight size={16}/></Link>)}</div></section>
  </div>;
}

function ActivityChart(){
  const daily=useStudyStore(s=>s.data.daily);
  const end=learningDay();
  const points=Array.from({length:7},(_,index)=>{const date=addDays(end,index-6);return {day:date.slice(8)+'/'+date.slice(5,7),minutes:Math.round((daily[date]?.seconds||0)/6)/10};});
  if(!points.some(point=>point.minutes)) return <Empty title="Chưa có dữ liệu trong 7 ngày" description="Biểu đồ sẽ cập nhật khi bạn dành thời gian luyện tập." to="/tu-vung" label="Học từ vựng"/>;
  return <div className="chart"><ResponsiveContainer width="100%" height={180} initialDimension={{width:400,height:180}}><AreaChart data={points} margin={{top:12,right:10,left:-24,bottom:0}}><CartesianGrid stroke="var(--border)" vertical={false}/><XAxis dataKey="day" tick={{fontSize:11,fill:'var(--muted)'}}/><YAxis allowDecimals={false} tick={{fontSize:11,fill:'var(--muted)'}}/><Tooltip formatter={(value)=>[value+' phút','Thời gian']}/><Area type="monotone" dataKey="minutes" stroke="var(--accent)" fill="var(--tint)" isAnimationActive={false}/></AreaChart></ResponsiveContainer></div>;
}

export function Sprint(){
  const data=useStudyStore(s=>s.data);
  const plan=buildStudyPlan(data,inventory);
  const update=useStudyStore(s=>s.updateSettings);
  return <><PageHead title="Lộ trình học" description="Kế hoạch theo ngày thi, quỹ thời gian và tiến độ thực tế của bạn." action={<Link className="btn secondary" to="/cai-dat"><CalendarDays size={17}/> Đổi ngày thi</Link>}/><section className="panel sprint-intro"><div><div className="eyebrow">LỘ TRÌNH CÁ NHÂN</div><h2>{plan.mode==='sprint'?'FSOFT Sprint':'Học dài hạn'}</h2><p>{data.settings.dailyMinutes} phút/ngày · {plan.daysLeft>0?'Còn '+plan.daysLeft+' ngày đến kỳ thi':plan.daysLeft===0?'Đến ngày thi':'Đã qua ngày thi'}</p></div><button className="btn secondary" onClick={()=>void update({studyMode:data.settings.studyMode==='sprint'?'long-term':'sprint'}).catch(()=>{})}>{data.settings.studyMode==='sprint'?'Chuyển sang học dài hạn':'Bật FSOFT Sprint'}</button></section><div className="timeline">{plan.days.map((day,index)=><section className="panel" key={day.date}><div className="row-heading"><h2>{index===0?'Hôm nay':'Ngày '+(index+1)}</h2><time>{day.date.split('-').reverse().join('/')}</time></div>{day.tasks.length?day.tasks.map(task=><Link className="task" key={task.id} to={task.kind==='exam'?'/thi-thu?minutes='+task.minutes:task.kind==='review'?(task.itemIds.some(id=>data.mistakes[id]&&!data.mistakes[id].resolved)?'/so-loi':'/on-tap'):task.section?paths[task.section]+'?level='+task.level+'&items='+task.itemIds.join(','):'/hoc'}><span className="tile-icon green">{task.kind==='exam'?<ClipboardList size={17}/>:<BookOpen size={17}/>}</span><span><b>{task.title}</b><small>{task.minutes} phút{task.itemIds.length?' · '+task.itemIds.length+' mục':''}</small></span><ChevronRight size={16}/></Link>):<p>Chưa có nhiệm vụ cho ngày này.</p>}</section>)}</div></>;
}

export function Progress(){
  const {data,seconds,reviewed,due}=useInsights();
  const today=learningDay();
  const newest=data.exams[0];
  const weak=buildStudyPlan(data,inventory).weakSections;
  return <><PageHead title="Thống kê" description="Theo dõi thói quen học và kết quả luyện thi dựa trên hoạt động của bạn."/>
    <div className="metric-grid">{[[Clock3,'Thời gian học',Math.floor(seconds/60)+' phút'],[Flame,'Chuỗi học',currentStreak(data.daily)+' ngày'],[Zap,'Kinh nghiệm',data.xp+' XP'],[BookOpen,'Mục đã luyện',reviewed.length]] .map(([Icon,label,value])=>{const MetricIcon=Icon as typeof Clock3;return <div className="panel metric" key={String(label)}><span className="tile-icon rose"><MetricIcon size={19}/></span><span className="metric-label">{String(label)}</span><b>{String(value)}</b></div>;})}</div>
    <div className="dashboard-middle standalone"><section className="panel"><h2>Hoạt động 7 ngày</h2><ActivityChart/></section><section className="panel"><h2>Kỹ năng cần ưu tiên</h2>{weak.length?weak.map(section=><Link className="task" key={section} to={paths[section]}><b>{labels[section]}</b><ChevronRight size={16}/></Link>):<Empty title="Chưa đủ kết quả đánh giá" description="Làm bài luyện tập hoặc thi thử để xác định kỹ năng cần củng cố." to="/thi-thu" label="Làm bài thi"/>}{newest&&<Link className="text-link" to={'/thi-thu/ket-qua/'+newest.id}>Kết quả thi gần nhất <ChevronRight size={15}/></Link>}</section></div>
    <section className="panel standalone"><div className="row-heading"><h2>Lịch học 12 tuần</h2><span>Cấp {1+Math.floor(data.xp/100)} · {due.length} mục đến hạn</span></div><div className="heatmap">{Array.from({length:84},(_,i)=>{const date=addDays(today,i-83);const activity=data.daily[date];const level=activity?Math.min(4,Math.ceil((activity.seconds+activity.reviewed*25+activity.answered*15+activity.examCount*120)/225)):0;return <span key={date} data-level={level} title={date+' · '+Math.floor((activity?.seconds||0)/60)+' phút'}/>;})}</div><div className="achievement-list"><span className={reviewed.length>=1?'earned':''}><Sparkles size={16}/> Bước đầu tiên</span><span className={currentStreak(data.daily)>=3?'earned':''}><Flame size={16}/> Ba ngày liên tiếp</span><span className={data.exams.length>=1?'earned':''}><Check size={16}/> Đề thi đầu tiên</span></div></section>
    <section className="panel standalone"><div className="row-heading"><h2>Hành trình Nhật Bản</h2><span>{data.xp} XP</span></div><ol className="journey">{([['Tokyo',0],['Kamakura',100],['Núi Phú Sĩ',250],['Kyoto',500],['Nara',1000]] as const).map(([city,xp])=><li key={city} className={data.xp>=xp?'reached':''}><span className="journey-dot">{data.xp>=xp?<Check size={14}/>:<Target size={14}/>}</span><b>{city}</b><small>{xp} XP</small></li>)}</ol></section></>;
}

export function Review({mode}:{mode:'due'|'mistakes'|'bookmarks'}){
  const {data,recordAnswer}=useStudyStore();
  const [skill,setSkill]=useState<ExamSection|'all'>('all');
  const [practice,setPractice]=useState(false);
  const [drillId,setDrillId]=useState('');
  const [busy,setBusy]=useState(false);
  useStudyClock(mode==='mistakes'&&practice);
  const [choice,setChoice]=useState<string|null>(null);
  const [feedback,setFeedback]=useState('');
  const mistakes=Object.values(data.mistakes).filter(i=>skill==='all'||i.section===skill).sort((a,b)=>Number(a.resolved)-Number(b.resolved)||b.wrongCount-a.wrongCount||b.lastWrongAt-a.lastWrongAt);
  const ids=mode==='bookmarks'?data.bookmarks:getDueReviews(data.progress,data.mistakes).map(i=>i.id);
  const rows=inventory.filter(item=>ids.includes(item.id)).sort((a,b)=>ids.indexOf(a.id)-ids.indexOf(b.id));
  const unresolved=mistakes.filter(i=>!i.resolved);
  const drill=mistakes.find(i=>i.id===drillId)||unresolved[0];
  const question=drill&&examPool.find(q=>q.id===drill.id || q.sourceId===drill.sourceId || q.sourceId===drill.id);
  const openEnded=drill&&(drill.section==='translation'||drill.section==='writing');
  const drillOptions=question?.options&&question.options.includes(drill?.expected||'')?question.options:drill?[...new Set([drill.selected,drill.expected])].sort():[];
  const links=<><Link className={'btn '+(mode==='due'?'primary':'secondary')} to="/on-tap"><RotateCcw size={16}/> Đến hạn</Link><Link className={'btn '+(mode==='mistakes'?'primary':'secondary')} to="/so-loi">Sổ lỗi sai</Link><Link className={'btn '+(mode==='bookmarks'?'primary':'secondary')} to="/yeu-thich"><Bookmark size={16}/> Yêu thích</Link></>;
  return <><PageHead title={mode==='due'?'Ôn tập':mode==='mistakes'?'Sổ lỗi sai':'Yêu thích'} description={mode==='due'?'Ôn các mục đến hạn và ưu tiên nội dung từng trả lời sai.':mode==='mistakes'?'Các câu sai được lưu để bạn luyện lại.':'Mở lại những nội dung bạn đã lưu.'}/><div className="toolbar">{links}</div>
    {mode==='mistakes'?<><div className="toolbar"><select aria-label="Lọc kỹ năng" value={skill} onChange={e=>{setSkill(e.target.value as typeof skill);setDrillId('');setChoice(null);setFeedback('');}}><option value="all">Tất cả kỹ năng</option>{Object.entries(labels).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select>{drill&&<button className="btn secondary" onClick={()=>{setPractice(!practice);setDrillId(unresolved[0]?.id||'');setChoice(null);setFeedback('');}}>{practice?'Đóng bài luyện':'Luyện lỗi sai'}</button>}</div>
      {practice&&drill&&<section className="panel mistake-card"><h2><Japanese text={drill.prompt}/></h2>{question?.passage&&<p className="reading-passage pre-line"><Japanese text={question.passage}/></p>}
      {openEnded?<Link className="btn secondary standalone" to={paths[drill.section]+'?id='+(drill.sourceId||drill.id)}>Mở bài tự đánh giá <ArrowRight size={15}/></Link>:<div className="toolbar">{drillOptions.map(option=><button key={option} className={'btn '+(choice===option?'primary':'secondary')} disabled={Boolean(feedback)||busy} onClick={()=>setChoice(option)}><Japanese text={option} interactive={false}/></button>)} <button className="btn primary" disabled={!choice||!!feedback||busy} onClick={async()=>{if(!choice)return;setBusy(true);const correct=choice===drill.expected;try{await recordAnswer({...drill,selected:choice,correct});setFeedback(correct?'Chính xác!':'Đáp án: '+drill.expected);}catch(error){setFeedback(error instanceof Error?error.message:'Không thể lưu lượt luyện.');}finally{setBusy(false);}}}>Kiểm tra</button></div>}
      {(feedback||openEnded)&&<p role="status"><Japanese text={feedback}/> <button className="btn secondary" onClick={()=>{const next=unresolved.find(i=>i.id!==drill.id)||unresolved[0];setDrillId(next?.id||'');if(!next)setPractice(false);setChoice(null);setFeedback('');}}>Câu tiếp</button></p>}</section>}
      {!mistakes.length?<div className="panel"><Empty title="Sổ lỗi đang trống" description="Mỗi câu sai trong bài luyện hoặc bài thi sẽ xuất hiện ở đây." to="/tu-vung" label="Bắt đầu luyện"/></div>:<div className="list-grid">{mistakes.map(i=><details className="panel mistake-card" key={i.id}><summary><b><Japanese text={i.prompt}/></b><span>{i.resolved?'Đã khắc phục':i.wrongCount+' lần sai'}</span></summary><p>{labels[i.section]} · {i.level} · {new Date(i.lastWrongAt).toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})}</p><p>Đã chọn: <Japanese text={i.selected}/></p><p>Đáp án: <Japanese text={i.expected}/></p><p><Japanese text={i.explanation}/></p></details>)}</div>}</>:
      rows.length?<section className="panel link-list">{rows.map(item=><Link to={paths[item.section]+'?id='+encodeURIComponent(item.id)} key={item.id}><span className="badge">{item.level}</span><b><Japanese text={item.label}/></b><span>{labels[item.section]}</span><ChevronRight size={16}/></Link>)}</section>:<div className="panel"><Empty title={mode==='due'?'Chưa có mục đến hạn':'Bạn chưa lưu mục nào'} description={mode==='due'?'Học một số thẻ để tạo lịch ôn cá nhân.':'Chạm biểu tượng đánh dấu trong bài học để mở lại ở đây.'} to="/tu-vung" label="Mở từ vựng"/></div>}
  </>;
}

function OfflineStatus(){
  const supported=import.meta.env.PROD&&'serviceWorker' in navigator;
  const [ready,setReady]=useState(()=>supported&&Boolean(navigator.serviceWorker.controller));
  useEffect(()=>{
    if(!supported)return;
    function refresh(){setReady(Boolean(navigator.serviceWorker.controller));}
    refresh();
    navigator.serviceWorker.addEventListener('controllerchange',refresh);
    return ()=>navigator.serviceWorker.removeEventListener('controllerchange',refresh);
  },[supported]);
  if(!supported)return null;
  return <p className={'notice '+(ready?'success':'')} aria-live="polite">{ready?'Đã tải xong nội dung học ngoại tuyến.':'Đang chuẩn bị nội dung ngoại tuyến. Hãy giữ trang mở và có kết nối cho đến khi tải xong.'}</p>;
}

export function Preferences(){
  const {data,updateSettings,exportBackup,importBackup,reset}=useStudyStore();
  const settings=data.settings;
  const [status,setStatus]=useState('');
  const [confirm,setConfirm]=useState<'reset'|File|null>(null);
  async function save(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    const f=new FormData(e.currentTarget);
    try{
      await updateSettings({name:String(f.get('name')).trim(),examDate:String(f.get('examDate')),dailyMinutes:Number(f.get('dailyMinutes')),furigana:f.get('furigana') as typeof settings.furigana,theme:f.get('theme') as typeof settings.theme,motion:f.has('motion'),studyMode:f.get('studyMode') as typeof settings.studyMode,profile:{hometown:String(f.get('hometown')).trim(),residence:String(f.get('residence')).trim(),university:String(f.get('university')).trim(),major:String(f.get('major')).trim(),interests:String(f.get('interests')).trim(),goals:String(f.get('goals')).trim()}});
      setStatus('Đã lưu cài đặt.');
    }catch(error){setStatus(error instanceof Error?error.message:'Chưa lưu được cài đặt.');}
  }
  function download(){
    const url=URL.createObjectURL(new Blob([exportBackup()],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download='kotoba-'+learningDay()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setStatus('Đã tạo tệp sao lưu.');
  }
  return <><PageHead title="Cài đặt" description="Tuỳ chỉnh trải nghiệm học. Tiến độ được lưu trên trình duyệt này."/>
    <form key={JSON.stringify(settings)} className="panel settings-form" onSubmit={save}><h2>Hồ sơ và học tập</h2><div className="form-grid"><label>Tên hiển thị<input name="name" maxLength={48} defaultValue={settings.name} placeholder="Tên của bạn"/></label><label>Ngày thi<input required name="examDate" type="date" defaultValue={settings.examDate}/></label><label>Mục tiêu mỗi ngày (phút)<input required name="dailyMinutes" type="number" min="1" max="360" defaultValue={settings.dailyMinutes}/></label><label>Chế độ học<select name="studyMode" defaultValue={settings.studyMode}><option value="sprint">FSOFT Sprint</option><option value="long-term">Học dài hạn</option></select></label><label>Furigana<select name="furigana" defaultValue={settings.furigana}><option value="always">Hiển thị</option><option value="tap">Hiện khi nhấn</option><option value="off">Ẩn cách đọc phía trên</option></select></label><label>Giao diện<select name="theme" defaultValue={settings.theme}><option value="light">Sáng</option><option value="dark">Tối</option><option value="system">Theo thiết bị</option></select></label></div><details className="profile-fields"><summary>Hồ sơ gợi ý câu tự luận</summary><p>Nhập từ hoặc cụm từ tiếng Nhật nếu bạn muốn chèn vào câu mẫu.</p><div className="form-grid">{([['hometown','Quê quán'],['residence','Nơi sinh sống'],['university','Trường đại học'],['major','Chuyên ngành'],['interests','Sở thích'],['goals','Mục tiêu']] as const).map(([key,label])=><label key={key}>{label}<input name={key} maxLength={100} defaultValue={settings.profile[key]}/></label>)}</div></details><label className="check"><input type="checkbox" name="motion" defaultChecked={settings.motion}/> Bật hiệu ứng chuyển động</label><button className="btn primary">Lưu cài đặt</button></form>
    <section className="panel standalone"><h2>Sao lưu và khôi phục</h2><p>Dùng tệp JSON để chuyển tiến độ giữa laptop và iPhone. Các thiết bị lưu tiến độ riêng.</p><div className="toolbar"><button className="btn secondary" onClick={download}><ArrowDownToLine size={17}/> Xuất JSON</button><label className="btn secondary file-input"><Upload size={17}/> Nhập JSON<input type="file" accept=".json,application/json" onChange={e=>{setConfirm(e.target.files?.[0]||null);e.currentTarget.value='';}}/></label><button className="btn danger" onClick={()=>setConfirm('reset')}>Đặt lại dữ liệu</button></div></section>
    <section className="panel standalone"><h2>Cài KOTOBA trên iPhone</h2><p>Trong Safari, chọn Chia sẻ → Thêm vào màn hình chính. Mở KOTOBA một lần khi có mạng để tải tài nguyên học ngoại tuyến.</p><OfflineStatus/></section>
    {status&&<p className="notice standalone" role="status">{status}</p>}
    {confirm&&<div className="dialog-shade"><section className="panel dialog" role="dialog" aria-modal="true" aria-labelledby="backup-title"><h2 id="backup-title">{confirm==='reset'?'Đặt lại dữ liệu?':'Khôi phục từ bản sao lưu?'}</h2><p>{confirm==='reset'?'Cài đặt, tiến độ và lịch sử học hiện tại sẽ bị xoá.':'Dữ liệu hợp lệ trong tệp sẽ thay thế tiến độ hiện tại.'}</p><div className="toolbar"><button className="btn secondary" onClick={()=>setConfirm(null)}>Hủy</button><button className="btn danger" onClick={async()=>{try{if(confirm==='reset')await reset();else await importBackup(await confirm.text());setStatus(confirm==='reset'?'Đã đặt lại dữ liệu.':'Đã khôi phục bản sao lưu.');}catch(error){setStatus(error instanceof Error?error.message:'Không thể xử lý bản sao lưu.');}setConfirm(null);}}>Xác nhận</button></div></section></div>}
  </>;
}
