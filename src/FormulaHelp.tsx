import {useId,useState} from 'react';
import {usesPi,type Question} from './questions';

function formula(q:Question):string {
 if(q.scaling)return `Multiplier = scale factor${q.scaling.measure==='area'?'²':q.scaling.measure==='volume'?'³':''}`;
 if(q.theme==='fence')return `Painted area = ${q.paintSides?'2 × ':''}width × height`;
 if(q.topic==='Perimeter')return q.shape==='Square'?'Perimeter = 4 × side':'Perimeter = 2 × (length + width)';
 if(q.topic==='Circumference')return 'Circumference = 2 × π × radius';
 if(q.topic==='Surface area')return q.shape==='Cube'?'Surface area = 6 × side²':'Surface area = 2 × (length × width + length × height + width × height)';
 if(q.topic==='Volume') {
  if(q.shape==='Sphere')return 'Volume = (4 ÷ 3) × π × radius³';
  if(q.shape==='Cone')return 'Volume = π × radius² × height ÷ 3';
  if(q.shape==='Cylinder')return 'Volume = π × radius² × height';
  return q.shape==='Cube'?'Volume = side³':'Volume = length × width × height';
 }
 if(q.shape==='Triangle')return 'Area = base × perpendicular height ÷ 2';
 if(q.shape==='Parallelogram')return 'Area = base × perpendicular height';
 if(q.shape==='Trapezoid')return 'Area = (top base + bottom base) × perpendicular height ÷ 2';
 if(q.shape==='Circle')return 'Area = π × radius²';
 return q.shape==='Square'?'Area = side²':'Area = length × width';
}

export default function FormulaHelp({question:q}:{question:Question}) {
 const [open,setOpen]=useState(false),id=useId();
 return <div className="formula-help"><button aria-expanded={open} aria-controls={id} onClick={()=>setOpen(!open)}>{open?'Hide formula':'Show formula'}</button><div id={id} hidden={!open} className="formula-content"><strong>{formula(q)}</strong><p>Use the measurements labeled on the shape. A squared number (²) means multiply it by itself; cubed (³) means use it three times.</p>{usesPi(q)&&<p>Use π = 3.14. Round only your final answer to two decimal places.</p>}{q.shape==='Sphere'&&q.givenDiameter&&<p>Radius = diameter ÷ 2.</p>}{q.scaling&&<p>The scale factor is {q.scaling.factor}. Compare the new measurement with the original; answer in times.</p>}</div></div>;
}
