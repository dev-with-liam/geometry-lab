import type {Question} from './questions';
import {questionMeasurements} from './measurements';

type BoxProps={length:number;width:number;height:number;x?:number;y?:number;scale?:number;labels?:boolean};
function Box({length:l,width:w,height:h,x=95,y=235,scale,labels=true}:BoxProps){
 const s=scale??Math.min(240/(l+.55*w),155/(h+.3*w));
 const p=(a:number,b:number,c:number)=>`${x+s*(a+.55*c)},${y-s*(b+.3*c)}`;
 const face=(points:number[][])=>points.map(([a,b,c])=>p(a,b,c)).join(' ');
 return <g className="worksheet-box"><path d={`M${p(0,0,0)}L${p(0,0,w)}L${p(l,0,w)}M${p(0,0,w)}L${p(0,h,w)}`} fill="none" stroke="#81919d" strokeDasharray="5 4"/>
 <polygon points={face([[0,0,0],[l,0,0],[l,h,0],[0,h,0]])} fill="#f0f5f8"/><polygon points={face([[l,0,0],[l,0,w],[l,h,w],[l,h,0]])} fill="#e1ebf1"/><polygon points={face([[0,h,0],[l,h,0],[l,h,w],[0,h,w]])} fill="#f8fafc"/>
 {labels&&<><text x={x+s*l/2} y={y+24} textAnchor="middle">{l} cm</text><text x={x-18} y={y-s*h/2} textAnchor="middle" transform={`rotate(-90 ${x-18} ${y-s*h/2})`}>{h} cm</text><text x={x+s*(l+.55*w/2)+16} y={y-s*.3*w/2+9} transform={`rotate(-29 ${x+s*(l+.55*w/2)+16} ${y-s*.3*w/2+9})`} textAnchor="middle">{w} cm</text></>}
 </g>;
}
export default function WorksheetDiagram({question:q}:{question:Question}){
 const content=()=>{
  if(q.scaling&&'model' in q){const {length:l,width:w,height:h}=q.model,k=q.scaling.factor,s=Math.min(145/(l+.55*w),125/(h+.3*w))/Math.max(1,k);return <><Box length={l} width={w} height={h} x={55} y={205} scale={s} labels={false}/><Box length={l*k} width={w*k} height={h*k} x={275} y={205} scale={s} labels={false}/><text x="125" y="245" textAnchor="middle">Original</text><text x="345" y="245" textAnchor="middle">Scaled copy</text><text x="240" y="45" textAnchor="middle">Every matching edge × {k}</text><text x="240" y="280" textAnchor="middle">Compare {q.scaling.measure==='area'?'total surface area':q.scaling.measure}</text></>;}
  if('model' in q){
   if(q.topic==='Volume'||q.topic==='Surface area')return <Box {...q.model}/>;
   const {length:l,width:w}=q.model,s=Math.min(280/l,170/w),a=l*s,b=w*s,x=(480-a)/2,y=(285-b)/2;
   return <><rect x={x} y={y} width={a} height={b} fill="#f0f5f8"/><text x="240" y={y-15} textAnchor="middle">{l} cm</text><text x={x-18} y={y+b/2} textAnchor="middle" transform={`rotate(-90 ${x-18} ${y+b/2})`}>{w} cm</text>{q.paintSides&&<text x="240" y="285" textAnchor="middle">Paint both broad faces</text>}</>;
  }
  if(q.shape==='Circle'||q.shape==='Sphere'){
   const diameter=q.shape==='Sphere'?q.givenDiameter:undefined;
   return <><circle cx="240" cy="145" r="100" fill="#f0f5f8"/>{q.shape==='Sphere'&&<><ellipse cx="240" cy="145" rx="100" ry="28" fill="none" strokeDasharray="5 4"/><ellipse cx="240" cy="145" rx="37" ry="100" fill="none" stroke="#9caeb9"/></>}<path d={diameter?'M140 145H340':'M240 145H340'} fill="none"/><circle cx="240" cy="145" r="3" fill="#38576a"/><text x={diameter?240:290} y="132" textAnchor="middle">{diameter?`d = ${diameter} cm`:`r = ${q.radius} cm`}</text></>;
  }
  if(q.shape==='Cylinder'||q.shape==='Cone'){
   const s=Math.min(85/q.radius,185/q.height),r=q.radius*s,h=q.height*s,top=(280-h)/2,bottom=top+h;
   return <>{q.shape==='Cylinder'?<><path d={`M${240-r} ${top}V${bottom}Q240 ${bottom+r*.5} ${240+r} ${bottom}V${top}Z`} fill="#f0f5f8"/><ellipse cx="240" cy={top} rx={r} ry={r*.25} fill="#f8fafc"/></>:<path d={`M240 ${top}L${240-r} ${bottom}Q240 ${bottom+r*.5} ${240+r} ${bottom}Z`} fill="#f0f5f8"/>}<ellipse cx="240" cy={bottom} rx={r} ry={r*.25} fill="none" strokeDasharray="5 4"/><path d={`M240 ${bottom}H${240+r}`} fill="none"/><text x={240+r/2} y={bottom-12} textAnchor="middle">r = {q.radius} cm</text><path d={`M240 ${top}V${bottom}m0 -12h12v12`} fill="none" strokeDasharray="5 4"/><path d={`M${240+r+25} ${top}h12m-6 0V${bottom}m-6 0h12`} fill="none"/><text x={240+r+53} y={top+h/2} textAnchor="middle" transform={`rotate(-90 ${240+r+53} ${top+h/2})`}>h = {q.height} cm</text></>;
  }
  const base='base' in q?q.base:q.bottomBase,h=q.altitude,s=Math.min(265/base,170/h),b=base*s,height=h*s,x=(480-b)/2,y=230-height;
  const shift=q.shape==='Triangle'?0:q.shape==='Trapezoid'?(base-q.topBase)*s/2:38;
  return <>{q.shape==='Triangle'?<path d={`M${x} ${y}V230H${x+b}Z`} fill="#f0f5f8"/>:q.shape==='Parallelogram'?<path d={`M${x+shift} ${y}h${b}l-${shift} ${height}h-${b}Z`} fill="#f0f5f8"/>:<path d={`M${x+shift} ${y}H${x+b-shift}L${x+b} 230H${x}Z`} fill="#f0f5f8"/>}<path d={`M${x+shift} ${y}V230m0 -12h12v12`} fill="none" strokeDasharray="5 4"/><text x={x+b/2} y="257" textAnchor="middle">{q.shape==='Trapezoid'?'Bottom base':'Base'} = {base} cm</text><text x={x-18} y={y+height/2} textAnchor="middle" transform={`rotate(-90 ${x-18} ${y+height/2})`}>h = {h} cm</text>{q.shape==='Trapezoid'&&<text x="240" y={y-15} textAnchor="middle">Top base = {q.topBase} cm</text>}</>;
 };
 return <figure className="worksheet-diagram"><svg viewBox="0 0 480 310" role="img" aria-label={`${q.shape}. ${questionMeasurements(q)}`}>{content()}</svg><figcaption>{q.scaling?'Both models use the same scale.':'Diagram for reference. Use the labeled measurements.'}</figcaption></figure>;
}
