import {displayAnswer,expectedAnswer,expectedUnit,explanation,type Question} from './questions';
import {questionMeasurements} from './measurements';
import {likelyMistake} from './answerDiagnosis';

export default function MistakeFeedback({question:q,value,unit}:{question:Question;value:string;unit:string}) {
 const numberCorrect=Number(value)===expectedAnswer(q),correctUnit=expectedUnit(q);
 const unitReason=correctUnit==='times'?'A multiplier compares the new measurement with the original. Use times, rather than a length, area, or volume unit.':correctUnit==='cm'?'This is a distance around a boundary, measured in centimeters (cm).':correctUnit==='cm²'?'Area counts square units covering a surface, so use square centimeters (cm²).':'Volume counts cubic units filling a solid, so use cubic centimeters (cm³).';
 return <div className="mistake-feedback"><strong>Let’s look at your answer</strong><p>You entered <b>{value} {unit}</b>.</p>{numberCorrect?<p>Your number is correct! Check your units. {unitReason} Keep your number and change the unit to {correctUnit}.</p>:<><p>{likelyMistake(q,Number(value))}</p>{unit!==correctUnit&&<p><b>Check your units, too.</b> {unitReason}</p>}<h3>Work through it step by step</h3><ol><li><b>Read the measurements.</b> {questionMeasurements(q)}</li><li><b>Choose the method and calculate.</b> {explanation(q)}</li><li><b>Check the result and unit.</b> {unitReason} The answer is <b>{displayAnswer(q)} {correctUnit}</b>.</li></ol><p>Compare each step with your work, then try again in the answer box. This worked solution counts as help in your progress.</p></>}</div>;
}
