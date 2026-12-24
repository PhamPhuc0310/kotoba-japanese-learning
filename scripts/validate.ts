import { content, inventory, examPool, plain } from '../src/content';
import { fixedExam, fixedNames } from '../src/content/forms';
import { readFileSync } from 'node:fs';
import { DEFAULT_EXAM_CONFIG, EXAM_SECTIONS, generateExam, isExamQuestion } from '../src/core/exam';

const errors:string[]=[];
const assert=(test:unknown,message:string)=>{if(!test)errors.push(message);};
const required=(...values:string[])=>values.every(value=>typeof value==='string'&&value.trim());
const unique=(ids:string[],name:string)=>assert(new Set(ids).size===ids.length,'Trùng '+name);
const examples=(rows:{jp:string;reading:string;vi:string}[])=>rows.every(row=>required(row.jp,row.reading,row.vi));
const options=(rows:{id:string;options:string[];answer:number;prompt:string;explanation:string}[])=>rows.forEach(row=>{
  assert(row.options.length===4&&new Set(row.options.map(s=>s.trim())).size===4&&Number.isInteger(row.answer)&&row.answer>=0&&row.answer<4&&required(row.id,row.prompt,row.explanation,...row.options),row.id+' thiếu trường hoặc đáp án sai định dạng');
});
unique(inventory.map(row=>row.id),'ID bài học');
unique(content.vocab.map(i=>i.jp+'|'+i.reading),'từ và cách đọc');
unique(content.kanji.map(i=>i.jp),'Kanji');
unique(content.grammar.map(i=>i.title),'tiêu đề ngữ pháp');
unique(content.reading.map(i=>i.paragraphs.map(plain).join('\n')),'văn bản đọc');
unique(content.translation.map(i=>plain(i.sentence.jp)),'câu dịch');
unique(content.writing.map(i=>plain(i.prompt.jp)),'câu tự luận');
for(const row of content.vocab)assert(required(row.jp,row.reading,row.vi,row.pos,row.topic)&&examples([row.example]),row.id+' thiếu thông tin từ vựng');
for(const row of content.kanji)assert(required(row.jp,row.vi,row.hanViet,row.mnemonic)&&Boolean(row.on||row.kun)&&row.compounds.length>=2&&examples(row.compounds),row.id+' thiếu thông tin Kanji');
for(const row of content.grammar)assert(required(row.title,row.formula,row.meaning,row.usage,row.mistake)&&row.examples.length>=2&&examples(row.examples),row.id+' thiếu thông tin ngữ pháp');
for(const row of content.reading)assert(required(row.title,row.translation,...row.paragraphs)&&row.questions.length>=2&&row.questions.length<=5&&row.questions.every(q=>Number.isInteger(q.evidence)&&q.evidence>=0&&q.evidence<row.paragraphs.length)&&row.words.length>0&&examples(row.words),row.id+' thiếu thông tin đọc hoặc tham chiếu bằng chứng sai');
for(const row of content.translation)assert(examples([row.sentence])&&required(row.grammar,...row.checklist)&&row.checklist.length>=2&&row.words.length>0&&examples(row.words),row.id+' thiếu thông tin dịch');
for(const row of content.writing)assert(examples([row.prompt,...row.samples])&&row.samples.length>=2&&required(row.grammar,...row.keywords,...row.checklist)&&row.keywords.length>0&&row.checklist.length>=2,row.id+' thiếu thông tin tự luận');
options([...content.grammar.map(row=>row.exercise),...content.reading.flatMap(row=>row.questions)]);
unique(examPool.map(row=>row.id),'ID câu hỏi');
for(const row of content.kanji){
  const code=row.jp.codePointAt(0)?.toString(16).padStart(5,'0');
  const svg=readFileSync(new URL('../src/content/strokes/'+code+'.svg',import.meta.url),'utf8');
  const paths=svg.match(/<path\s+id="kvg:[^"]+-s\d+"/g)||[];
  assert(paths.length===row.strokes,row.id+' thứ tự nét không khớp số nét');
}
const fixtures=fixedNames.map((_,index)=>fixedExam(index));
unique(fixtures.map(form=>form.map(q=>q.id).sort().join('|')),'bộ câu hỏi đề cố định');
for(const form of fixtures){
  assert(EXAM_SECTIONS.every(section=>form.filter(q=>q.section===section).length===DEFAULT_EXAM_CONFIG.counts[section]),'Cơ cấu đề cố định');
  unique(form.map(q=>q.id),'câu hỏi trong đề cố định');
  form.forEach(q=>{const original=examPool.find(item=>item.id===q.id);assert(isExamQuestion(q)&&(q.answer===undefined||q.options?.[q.answer]===original?.options?.[original.answer??0]),'Ánh xạ đáp án: '+q.id);});
}
console.log('Đề cố định: '+fixtures.length);
const sourceIds=new Set(inventory.map(row=>row.id));
examPool.forEach(row=>assert(isExamQuestion(row)&&row.sourceId&&sourceIds.has(row.sourceId),row.id+' sai định dạng hoặc tham chiếu bài'));
if(!errors.length){
  for(const level of ['mixed','N5','N4'] as const){
    const exam=generateExam(examPool,{...DEFAULT_EXAM_CONFIG,level});
    assert(EXAM_SECTIONS.every(section=>exam.filter(q=>q.section===section).length===DEFAULT_EXAM_CONFIG.counts[section]),'Cơ cấu đề '+level);
  }
}
for(const [section,rows] of Object.entries(content))console.log(section+': '+rows.length+' ('+rows.filter(r=>r.level==='N5').length+' N5, '+rows.filter(r=>r.level==='N4').length+' N4)');
console.log('Ngân hàng câu hỏi: '+examPool.length);
if(errors.length){console.error(errors.join('\n'));process.exitCode=1;}else console.log('Kiểm tra cấu trúc, trùng lặp và tham chiếu đạt.');
