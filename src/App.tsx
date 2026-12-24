import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ArrowRight, BarChart3, BookOpen, Bookmark, CalendarDays, ChevronLeft, ChevronRight, ClipboardList, Flame, GraduationCap, House, Languages, Library, Moon, NotebookPen, PanelLeft, RotateCcw, ScrollText, Settings, Sparkles, Sun, Target, Triangle, UserRound, Zap } from 'lucide-react';
import { useStudyStore, hydrateStudyStore } from './core/store';
import { currentStreak } from './core/time';
import { Dashboard, Progress, Sprint, Review, Preferences } from './Overview';
import { Study, ReadingPage, WrittenPage, Conjugation } from './Study';
import { ExamPage, ExamResult } from './Exam';
import { Empty } from './ui';

const groups=[
  {title:'TỔNG QUAN',items:[
    ['/', 'Trang chủ',House],['/lo-trinh','Lộ trình học',CalendarDays],
  ]},
  {title:'HỌC TẬP',items:[
    ['/tu-vung','Từ vựng',BookOpen],['/kanji','Kanji',Languages],['/ngu-phap','Ngữ pháp',Library],['/doc-hieu','Đọc hiểu',ScrollText],
    ['/dich-thuat','Dịch thuật',Languages],['/tu-luan','Tự luận',NotebookPen],
  ]},
  {title:'LUYỆN THI',items:[
    ['/thi-thu','Thi thử FSOFT',ClipboardList],['/on-tap','Ôn tập',RotateCcw],['/so-loi','Sổ lỗi sai',NotebookPen],['/yeu-thich','Yêu thích',Bookmark],
  ]},
  {title:'CÁ NHÂN',items:[
    ['/thong-ke','Thống kê',BarChart3],['/cai-dat','Cài đặt',Settings],
  ]},
] as const;
const bottom=[
  ['/', 'Trang chủ',House],['/hoc','Học tập',BookOpen],['/thi-thu','Thi thử',ClipboardList],['/on-tap','Ôn tập',RotateCcw],['/ca-nhan','Cá nhân',UserRound],
] as const;

export function App(){
  const location=useLocation();
  const {ready,error,data,updateSettings}=useStudyStore();
  const [collapsed,setCollapsed]=useState(false);
  const [systemDark,setSystemDark]=useState(()=>matchMedia('(prefers-color-scheme: dark)').matches);
  const dark=data.settings.theme==='dark'||(data.settings.theme==='system'&&systemDark);
  useEffect(()=>{void hydrateStudyStore();},[]);
  useEffect(()=>{
    const m=matchMedia('(prefers-color-scheme: dark)');
    const handle=()=>setSystemDark(m.matches);
    m.addEventListener('change',handle);
    return ()=>m.removeEventListener('change',handle);
  },[]);
  useEffect(()=>{
    document.documentElement.dataset.theme=dark?'dark':'light';
    document.documentElement.dataset.motion=data.settings.motion?'on':'off';
  },[dark,data.settings.motion]);
  useEffect(()=>{window.scrollTo(0,0);},[location.pathname]);
  const page=groups.flatMap(group=>[...group.items]).find(item=>item[0]!=='/'&&location.pathname.startsWith(item[0]))?.[1] || (location.pathname==='/'?'Tổng quan':location.pathname==='/hoc'?'Học tập':'Cá nhân');
  const learningRoutes=groups[1].items.map(item=>String(item[0]));
  const activeMobile=(target:string)=>target==='/hoc'&&learningRoutes.includes(location.pathname)||target==='/on-tap'&&['/so-loi','/yeu-thich'].includes(location.pathname)||target==='/ca-nhan'&&['/cai-dat','/thong-ke','/lo-trinh'].includes(location.pathname);
  return <MotionConfig reducedMotion={data.settings.motion?'user':'always'}><div className={'shell'+(collapsed?' collapsed':'')}>
    <aside className="sidebar">
      <Link to="/" className="brand" aria-label="KOTOBA – Trang chủ"><span className="brand-icon"><Triangle size={20} strokeWidth={2.5}/><i/></span><span><b>KOTOBA<span>.</span></b><small lang="ja">ことば</small></span></Link>
      <nav aria-label="Menu chính" className="main-menu">{groups.map(group=><div className="nav-group" key={group.title}><p>{group.title}</p>{group.items.map(([to,label,Icon])=><NavLink key={to} to={to} end={to==='/'} title={label}><Icon size={17}/><span>{label}</span></NavLink>)}</div>)}</nav>
      <button className="collapse-btn" onClick={()=>setCollapsed(!collapsed)} aria-label={collapsed?'Mở rộng menu':'Thu gọn menu'}>{collapsed?<ChevronRight size={17}/>:<><ChevronLeft size={17}/><span>Thu gọn</span></>}</button>
    </aside>
    <div className="workspace">
      <header className="topbar"><div className="desktop-crumb"><PanelLeft size={17}/><span>KOTOBA</span><ChevronRight size={13}/><b>{page}</b></div><Link to="/" className="mobile-brand"><span className="brand-icon"><Triangle size={18}/><i/></span><b>KOTOBA<span>.</span></b></Link>
      <div className="top-actions"><Link to="/thong-ke" className="top-stat" title="Chuỗi ngày học"><Flame size={17}/><b>{currentStreak(data.daily)}</b><span>ngày</span></Link><Link to="/thong-ke" className="top-stat xp" title="Điểm kinh nghiệm"><Zap size={16}/><b>{data.xp}</b><span>XP</span></Link><Link to="/cai-dat" className="top-stat goal" title="Mục tiêu ngày"><Target size={16}/><span>{data.settings.dailyMinutes} phút/ngày</span></Link><div className="top-rule"/><button className="icon-button" aria-label={dark?'Chuyển sang giao diện sáng':'Chuyển sang giao diện tối'} onClick={()=>void updateSettings({theme:dark?'light':'dark'}).catch(()=>{})}>{dark?<Sun size={19}/>:<Moon size={19}/>}</button><Link className="avatar" to="/cai-dat" aria-label="Hồ sơ học tập">{(data.settings.name.trim()||'K')[0].toUpperCase()}</Link></div></header>
      {!!error&&<div className="notice storage-error" role="alert">{error}</div>}
      <main id="main" className="main"><AnimatePresence mode="wait" initial={false}><motion.div key={location.pathname} initial={{opacity:data.settings.motion ? .85 : 1}} animate={{opacity:1}} transition={{duration:data.settings.motion ? .16 : 0}}>
        {!ready&&!error?<div className="panel loading" aria-live="polite">Đang tải tiến độ học tập…</div>:<Routes location={location}>
          <Route index element={<Dashboard/>}/><Route path="lo-trinh" element={<Sprint/>}/><Route path="hoc" element={<MobileHub type="study"/>}/>
          <Route path="tu-vung" element={<Study skill="vocab"/>}/><Route path="kanji" element={<Study skill="kanji"/>}/><Route path="ngu-phap" element={<Study skill="grammar"/>}/><Route path="chia-dong-tu" element={<Conjugation/>}/>
          <Route path="doc-hieu" element={<ReadingPage/>}/><Route path="dich-thuat" element={<WrittenPage skill="translation"/>}/><Route path="tu-luan" element={<WrittenPage skill="writing"/>}/>
          <Route path="thi-thu" element={<ExamPage/>}/><Route path="thi-thu/ket-qua/:id" element={<ExamResult/>}/><Route path="on-tap" element={<Review mode="due"/>}/><Route path="so-loi" element={<Review mode="mistakes"/>}/><Route path="yeu-thich" element={<Review mode="bookmarks"/>}/>
          <Route path="thong-ke" element={<Progress/>}/><Route path="cai-dat" element={<Preferences/>}/><Route path="ca-nhan" element={<MobileHub type="profile"/>}/>
          <Route path="*" element={<Empty title="Không tìm thấy trang" description="Bạn có thể tiếp tục học từ trang chủ." to="/" label="Về trang chủ"/>}/>
        </Routes>}
      </motion.div></AnimatePresence></main>
    </div>
    <nav className="bottom-nav" aria-label="Menu di động">{bottom.map(([to,label,Icon])=><NavLink className={({isActive})=>isActive||activeMobile(to)?'current':''} to={to} end={to==='/'} key={to}><Icon size={20}/><span>{label}</span></NavLink>)}</nav>
  </div></MotionConfig>;
}

function MobileHub({type}:{type:'study'|'profile'}) {
  const entries=type==='study'?[...groups[1].items,groups[0].items[1],['/chia-dong-tu','Chia động từ',Sparkles] as const]:[...groups[3].items,groups[0].items[1],groups[2].items[2],groups[2].items[3]];
  return <><div className="page-head"><div><h1>{type==='study'?'Học tập':'Cá nhân'}</h1><p>{type==='study'?'Luyện tiếng Nhật theo từng kỹ năng.':'Quản lý lộ trình và tiến độ học.'}</p></div><GraduationCap/></div><div className="panel link-list">{entries.map(([to,label,Icon])=><Link to={to} key={to}><Icon size={20}/><b>{label}</b><ArrowRight size={17}/></Link>)}</div></>;
}
