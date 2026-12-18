import {expectedAnswer,expectedUnit,type Question} from './questions';
import {likelyMistake} from './answerDiagnosis';
export default function WrongAnswerHint({question:q,value,unit,number}:{question:Question;value:string;unit:string;number:number}){
 const correctUnit=expectedUnit(q),numericCorrect=Number(value)===expectedAnswer(q);
 const unitHint=correctUnit==='times'?'Choose times: this answer compares a new quantity with the original.':correctUnit==='cm'?'Use centimeters for the distance around a boundary.':correctUnit==='cm²'?'Use square centimeters for area: it covers a surface.':'Use cubic centimeters for volume: it fills space inside a solid.';
 return <div className="wrong-answer-hint"><strong>Hint {number} · Let’s take another look</strong><p>You entered <b>{value} {unit}</b>.</p>{numericCorrect?<p>Your number is correct! Check your units. {unitHint}</p>:<><p>{likelyMistake(q,Number(value))}</p>{unit!==correctUnit&&<p>Check your units, too. {unitHint}</p>}</>}<p className="attempt-hint">{numericCorrect?`Keep your number and choose ${correctUnit}.`:q.hints[Math.min(number-1,1)]}</p>{number>=3&&<p>A narrated explanation is now available. Work through it at your own pace, then try again.</p>}</div>;
}
