import { kanji, vocabulary } from './lexicon';
import { grammar, readings, translations, writings } from './lessons';
import type { ExamQuestion, ExamSection } from '../core/exam';
import type { Level } from './types';

export { kanji, vocabulary, grammar, readings, translations, writings };
export const content = { vocab:vocabulary, kanji, grammar, reading:readings, translation:translations, writing:writings };
export const labels:Record<ExamSection,string> = { vocab:'Từ vựng', kanji:'Kanji', grammar:'Ngữ pháp', reading:'Đọc hiểu', translation:'Dịch thuật', writing:'Tự luận' };
export const paths:Record<ExamSection,string> = { vocab:'/tu-vung', kanji:'/kanji', grammar:'/ngu-phap', reading:'/doc-hieu', translation:'/dich-thuat', writing:'/tu-luan' };
export const plain = (s:string) => s.replace(/\{([^{}|]+)\|[^{}]+\}/g, '$1');
export const kana = (s:string) => s.replace(/\{[^{}|]+\|([^{}]+)\}/g, '$1');

export const inventory = Object.entries(content).flatMap(([section, rows]) => rows.map(row => ({
  id:row.id, level:row.level, section:section as ExamSection,
  label:'jp' in row ? row.jp : 'title' in row ? row.title : plain('sentence' in row ? row.sentence.jp : row.prompt.jp),
})));

function alternatives(correct:string, candidates:string[], offset:number) {
  const unique = [...new Set(candidates)].filter(value=>value && value!==correct);
  if(unique.length<3) return [];
  const index=offset%unique.length;
  return [correct,...[...unique.slice(index),...unique.slice(0,index)].slice(0,3)];
}
export const examPool:ExamQuestion[] = [
  ...vocabulary.map((row,index):ExamQuestion=>({
    id:'ev-'+row.id,section:'vocab',level:row.level,sourceId:row.id,
    prompt:'Từ 「'+row.jp+'」 có nghĩa là gì?',
    options:alternatives(row.vi,vocabulary.filter(other=>other.level===row.level && other.pos===row.pos && other.vi!==row.vi).concat(vocabulary.filter(other=>other.level===row.level)).map(other=>other.vi),index),
    answer:0, explanation:row.jp+' ('+row.reading+') nghĩa là '+row.vi+'. Ví dụ: '+plain(row.example.jp)+' – '+row.example.vi,
  })),
  ...kanji.map((row,index):ExamQuestion=>({
    id:'ek-'+row.id,section:'kanji',level:row.level,sourceId:row.id,
    prompt:'Chữ 「'+row.jp+'」 có nghĩa cơ bản là gì?',
    options:alternatives(row.vi,kanji.filter(other=>other.level===row.level).map(other=>other.vi),index),
    answer:0, explanation:row.jp+' ('+row.hanViet+') mang nghĩa '+row.vi+'. On: '+row.on+' • Kun: '+row.kun,
  })),
  ...grammar.map((row):ExamQuestion=>({...row.exercise,section:'grammar',level:row.level,sourceId:row.id})),
  ...readings.flatMap(row=>row.questions.map((q):ExamQuestion=>({...q,section:'reading',level:row.level,sourceId:row.id,passage:row.paragraphs.join('\n'),explanation:q.explanation+'\n\nBằng chứng: '+row.paragraphs[q.evidence]+'\n\nBản dịch: '+row.translation}))),
  ...translations.map((row):ExamQuestion=>({
    id:row.id,section:'translation',level:row.level,sourceId:row.id,prompt:row.sentence.jp,
    explanation:row.grammar,models:[row.sentence.vi],checklist:row.checklist,
  })),
  ...writings.map((row):ExamQuestion=>({
    id:row.id,section:'writing',level:row.level,sourceId:row.id,prompt:row.prompt.jp,
    explanation:row.prompt.vi+' '+row.grammar,models:row.samples.map(s=>s.jp+'\n'+s.reading+'\n'+s.vi),checklist:row.checklist,
  })),
];

export function matchesLevel(level:Level, filter:'mixed'|Level) {
  return filter==='mixed' || filter===level;
}

export const conjugations = [
  { id:'conj-1',group:'Nhóm 1',word:'書く',form:'thể て',answer:'かいて',display:'書いて',rule:'Động từ nhóm 1 kết thúc bằng く đổi thành いて. 行く là ngoại lệ → 行って.' },
  { id:'conj-2',group:'Nhóm 1',word:'読む',form:'thể て',answer:'よんで',display:'読んで',rule:'Đuôi む, ぶ, ぬ đổi thành んで.' },
  { id:'conj-3',group:'Nhóm 1',word:'待つ',form:'thể た',answer:'まった',display:'待った',rule:'Đuôi う, つ, る đổi thành った.' },
  { id:'conj-4',group:'Nhóm 1',word:'話す',form:'thể ない',answer:'はなさない',display:'話さない',rule:'Đổi す sang さ rồi thêm ない.' },
  { id:'conj-5',group:'Nhóm 2',word:'食べる',form:'thể て',answer:'たべて',display:'食べて',rule:'Bỏ る, thêm て.' },
  { id:'conj-6',group:'Nhóm 2',word:'見る',form:'thể ない',answer:'みない',display:'見ない',rule:'Bỏ る, thêm ない.' },
  { id:'conj-7',group:'Nhóm 2',word:'起きる',form:'thể た',answer:'おきた',display:'起きた',rule:'Bỏ る, thêm た.' },
  { id:'conj-8',group:'Nhóm 3',word:'する',form:'thể て',answer:'して',display:'して',rule:'する đổi bất quy tắc thành して.' },
  { id:'conj-9',group:'Nhóm 3',word:'来る',form:'thể ない',answer:'こない',display:'来ない',rule:'来る (くる) đổi bất quy tắc thành 来ない (こない).' },
  { id:'conj-10',group:'Nhóm 3',word:'勉強する',form:'thể た',answer:'べんきょうした',display:'勉強した',rule:'Giữ nguyên danh từ 勉強, đổi する thành した.' },
];
export const conjugationTable = [
  ['1','書く','書きます','書いて','書かない','書いた','書ける'],
  ['1','読む','読みます','読んで','読まない','読んだ','読める'],
  ['2','食べる','食べます','食べて','食べない','食べた','食べられる'],
  ['3','する','します','して','しない','した','できる'],
  ['3','来る','来ます','来て','来ない','来た','来られる'],
];
