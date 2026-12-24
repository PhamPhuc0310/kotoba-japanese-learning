import { writeFile } from 'node:fs/promises';
import { examPool } from '../src/content';
import { generateExam } from '../src/core/exam';

function seeded(value:number){
  return ()=>{value=(Math.imul(value,1664525)+1013904223)>>>0;return value/4294967296;};
}
const forms=Array.from({length:5},(_,index)=>generateExam(examPool,undefined,seeded(6809+index*3691)).map(q=>{
  const original=examPool.find(item=>item.id===q.id)!;
  return q.options&&original.options?[q.id,...q.options.map(option=>original.options!.indexOf(option))]:[q.id];
}));
await writeFile('src/content/fixed-exams.json', '[\n'+forms.map(form=>'  [\n'+form.map(row=>'    '+JSON.stringify(row)).join(',\n')+'\n  ]').join(',\n')+'\n]\n');
