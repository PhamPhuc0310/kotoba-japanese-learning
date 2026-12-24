import forms from './fixed-exams.json';
import { examPool } from './index';
import type { ExamQuestion } from '../core/exam';

export const fixedNames=['Khởi động N5–N4','Luyện tổng hợp 2','Luyện tổng hợp 3','Luyện tổng hợp 4','Tổng ôn trước kỳ thi'];
const lookup=new Map(examPool.map(q=>[q.id,q]));
export function fixedExam(index:number):ExamQuestion[]{
  const form=forms[index];
  if(!form)throw new Error('Không tìm thấy đề.');
  return form.map(([id,...order])=>{
    const question=lookup.get(String(id));
    if(!question)throw new Error('Đề chứa mã câu hỏi không hợp lệ: '+id);
    if(!question.options)return question;
    const indexes=order.map(Number);
    const options=question.options;
    if(indexes.length!==options.length||new Set(indexes).size!==options.length||indexes.some(i=>!Number.isInteger(i)||i<0||i>=options.length)||question.answer===undefined)throw new Error('Thứ tự đáp án không hợp lệ: '+id);
    return {...question,options:indexes.map(i=>options[i]),answer:indexes.indexOf(question.answer)};
  });
}
