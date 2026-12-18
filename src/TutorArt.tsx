import {useId} from 'react';
import type {Question} from './questions';
import type {TutorStep} from './tutorLesson';
import WorksheetDiagram from './WorksheetDiagram';
export const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const lerp=(a:number,b:number,p:number)=>a+(b-a)*p;
const teal='#72b8a6',gold='#edb65e',blue='#9abde3',ink='#36556a';
export function tutorCubeCount(l:number,w:number,h:number,scene:string,part:number,p:number){return scene==='layer'?(part===0?l*p:l+(l*w-l)*p):l*w+(l*w*h-l*w)*p;}
function Prism({q,step,p}:{q:Extract<Question,{model:unknown}>;step:TutorStep;p:number}){
 const {length:l,width:w,height:h}=q.model,s=Math.min(310/(l+.52*w),195/(h+.28*w));
 const pt=(x:number,y:number,z:number,lift=0)=>`${145+s*(x+.52*z)},${265-s*(y+.28*z)-lift}`;
 const poly=(a:number[][],lift=0)=>a.map(([x,y,z])=>pt(x,y,z,lift)).join(' ');
 const count=tutorCubeCount(l,w,h,step.scene,step.part??0,p);
 return <g><path d={`M${pt(0,0,0)}L${pt(l,0,0)}L${pt(l,h,0)}L${pt(0,h,0)}ZM${pt(0,h,0)}L${pt(0,h,w)}L${pt(l,h,w)}L${pt(l,h,0)}M${pt(l,h,w)}L${pt(l,0,w)}L${pt(l,0,0)}`} fill="none" stroke="#839aa8" strokeDasharray="5 4"/>
 {Array.from({length:w},(_,j)=>w-1-j).flatMap(z=>Array.from({length:h},(_,y)=>Array.from({length:l},(_,x)=>{
 const i=y*l*w+z*l+x,amount=clamp(count-i);if(!amount)return null;const lift=(1-amount)*45;
 return <g key={`${x}-${y}-${z}`} className="tutor-unit-cube" opacity={amount}><polygon points={poly([[x,y,z],[x+1,y,z],[x+1,y+1,z],[x,y+1,z]],lift)} fill={y%2?blue:teal}/><polygon points={poly([[x+1,y,z],[x+1,y,z+1],[x+1,y+1,z+1],[x+1,y+1,z]],lift)} fill="#67a08e"/><polygon points={poly([[x,y+1,z],[x+1,y+1,z],[x+1,y+1,z+1],[x,y+1,z+1]],lift)} fill="#d8eadd"/></g>;
 })))}<text x={145+s*l/2} y="293" textAnchor="middle">Length {l} cm</text><text x="115" y={265-s*h/2} textAnchor="middle" transform={`rotate(-90 115 ${265-s*h/2})`}>Height {h} cm</text><text x={145+s*(l+.26*w)+30} y={265-s*.14*w+15} textAnchor="middle">{w} cm wide</text><text x="320" y="335" textAnchor="middle" className="tutor-count">{Math.floor(count+1e-6)} cubes placed</text></g>;
}
function Tiles({q,step,p}:{q:Extract<Question,{model:unknown}>;step:TutorStep;p:number}){
 const {length:l,width:w}=q.model,s=Math.min(320/l,200/w),a=l*s,b=w*s,back=step.part===1;
 const x=(640-a)/2,y=65,count=step.scene==='rows'?l*p:back?l*w:l+(l*w-l)*p;
 return <g>{back&&<g transform={`translate(${lerp(0,65,p)} ${lerp(0,-25,p)})`} opacity={p}><rect x={x} y={y} width={a} height={b} fill={blue}/><text x={x+a/2} y={y-12} textAnchor="middle">Back: {l*w} cm²</text></g>}<rect x={x} y={y} width={a} height={b} fill="#f8fafb"/>{Array.from({length:l*w},(_,i)=>{const part=clamp(count-i);return part>0&&<rect className="tutor-tile" key={i} x={x+i%l*s} y={y+Math.floor(i/l)*s-(1-part)*25} width={s} height={s} fill={teal} opacity={part}/>;})}<text x="320" y={y+b+28} textAnchor="middle">{l} cm across</text><text x={x-22} y={y+b/2} transform={`rotate(-90 ${x-22} ${y+b/2})`} textAnchor="middle">{w} cm tall</text><text x="320" y="335" textAnchor="middle">{back?'Two equal broad faces':`${Math.floor(count+1e-6)} square units · each tile is 1 cm²`}</text></g>;
}
function Faces({q,part,p}:{q:Extract<Question,{model:unknown}>;part:number;p:number}){
 const {length:l,width:w,height:h}=q.model;
 const faces:[string,number,number][]=[['Top',l,w],['Bottom',l,w],['Front',l,h],['Back',l,h],['Left',w,h],['Right',w,h]];
 const s=65/Math.max(l,w,h);
 return <g>{faces.map(([name,a,b],i)=>{const pair=Math.floor(i/2),active=part===3||pair<=part,arrive=pair===part?clamp(p*2-i%2):1;const x=130+pair*190,y=100+(i%2)*145;return <g key={name} transform={`translate(${x} ${y-(active?(1-arrive)*30:0)})`} opacity={active?lerp(.3,1,arrive):.35}><rect x={-a*s/2} y={-b*s/2} width={a*s} height={b*s} fill={active?[teal,blue,gold][pair]:'#fff'}/><text y={-b*s/2-14} textAnchor="middle">{name}</text><text y={b*s/2+23} textAnchor="middle">{a} × {b} = {a*b} cm²</text></g>;})}<text x="320" y="340" textAnchor="middle">Six separate faces · matching colors are equal pairs</text></g>;
}
function Boundary({q,part,p}:{q:Question;part:number;p:number}){
 const fraction=q.shape==='Circle'?(part===0?p:1):part===0?p*.5:.5+p*.5;
 if(q.shape==='Circle')return <g><circle cx="320" cy="170" r="110" fill="#f6f9fb"/><circle cx="320" cy="170" r="110" fill="none" stroke={gold} strokeWidth="8" pathLength="100" strokeDasharray="100" strokeDashoffset={100*(1-fraction)} transform="rotate(-90 320 170)"/><path d="M320 170h110"/><text x="375" y="155" textAnchor="middle">r = {q.radius} cm</text><text x="320" y="325" textAnchor="middle">Distance around the boundary</text></g>;
 if(!('model' in q))return null;
 const {length:l,width:w}=q.model,s=Math.min(320/l,200/w),a=l*s,b=w*s,x=(640-a)/2,y=(320-b)/2;
 return <g><rect x={x} y={y} width={a} height={b} fill="#f6f9fb"/><path d={`M${x} ${y}h${a}v${b}h-${a}Z`} fill="none" stroke={gold} strokeWidth="7" pathLength="100" strokeDasharray="100" strokeDashoffset={100*(1-fraction)}/><text x="320" y={y-18} textAnchor="middle">{l} cm</text><text x="320" y={y+b+28} textAnchor="middle">{l} cm</text><text x={x-15} y="160" textAnchor="end">{w} cm</text><text x={x+a+15} y="160">{w} cm</text><text x="320" y="340" textAnchor="middle">{Math.round(fraction*100)}% of the boundary traced</text></g>;
}
function FlatPieces({q,step,p}:{q:Extract<Question,{altitude:number}>;step:TutorStep;p:number}){
 const b='base' in q?q.base:q.bottomBase,h=q.altitude,s=Math.min((q.shape==='Trapezoid'?200:300)/b,180/h),a=b*s,height=h*s,x=q.shape==='Trapezoid'?85:155,y=80,shift=q.shape==='Triangle'?0:q.shape==='Trapezoid'?(q.bottomBase-q.topBase)*s/2:45;
 const moving=step.part===0?p:1;
 return <g transform={`translate(${x} ${y})`}>{q.shape==='Triangle'?<><path d={`M0 0V${height}H${a}Z`} fill={teal}/><g transform={`translate(${(1-moving)*75} 0)`} opacity={(step.part===1?1-p:moving)}><path d={`M0 0H${a}V${height}Z`} fill={gold}/></g></>:q.shape==='Parallelogram'?<><path d={`M${shift} 0H${a+shift}L${a} ${height}H${shift}Z`} fill={teal}/><g transform={`translate(${moving*a} 0)`}><path d={`M${shift} 0V${height}H0Z`} fill={gold}/></g><path d={`M${shift} 0V${height}`} fill="none" strokeDasharray="5 4"/></>:<><path d={`M${shift} 0H${a-shift}L${a} ${height}H0Z`} fill={teal}/><g transform={`translate(${(1-moving)*60} 0)`} opacity={step.part===2?1-p:moving}><path d={`M${a-shift} 0H${2*a-shift}L${2*a-2*shift} ${height}H${a}Z`} fill={gold}/></g></>}
 <path d={`M${shift} 0V${height}m0 -12h12v12`} fill="none" strokeDasharray="5 4"/><text x={a/2} y={height+30} textAnchor="middle">{q.shape==='Trapezoid'?`Bottom ${b} cm`:`Base ${b} cm`}</text><text x="-25" y={height/2} textAnchor="middle" transform={`rotate(-90 -25 ${height/2})`}>Height {h} cm</text>{q.shape==='Trapezoid'&&<text x={a/2} y="-18" textAnchor="middle">Top {q.topBase} cm</text>}</g>;
}
function Radius({q,p}:{q:Extract<Question,{radius:number}>;p:number}){
 const d=q.shape==='Sphere'?q.givenDiameter:undefined;
 return <g><circle cx="320" cy="175" r="110" fill="#eaf3f5"/>{q.shape==='Sphere'&&<ellipse cx="320" cy="175" rx="110" ry="30" fill="none" strokeDasharray="5 4"/>}<path d="M210 175H430" stroke="#9baebc" strokeDasharray="5 4"/><path d="M320 175H430" stroke={gold} strokeWidth="6" pathLength="100" strokeDasharray="100" strokeDashoffset={100*(1-p)}/><circle cx="320" cy="175" r="4" fill={ink}/><text x="375" y="158" textAnchor="middle">r = {q.radius} cm</text><text x="320" y="220" textAnchor="middle">d = {d??q.radius*2} cm</text><text x="320" y="335" textAnchor="middle">Radius = diameter ÷ 2</text></g>;
}
function Sectors({q,p}:{q:Extract<Question,{shape:'Circle'}>;p:number}){
 const n=20,r=100,d=2*Math.PI/n,move=clamp((p-.25)/.75);
 const x=r*Math.sin(d/2),y=-r*Math.cos(d/2);
 return <g>{Array.from({length:n},(_,i)=>{const final=i%2?180:0;return <g key={i} transform={`translate(${320+(i-(n-1)/2)*x*move} ${175+(i%2?-r/2:r/2)*move}) rotate(${lerp(i*360/n,final,move)})`}><path d={`M0 0L${-x} ${y}A${r} ${r} 0 0 1 ${x} ${y}Z`} fill={i%2?blue:teal}/></g>;})}<text x="320" y="310" textAnchor="middle">{move>.7?`Base approaches π × ${q.radius} · height approaches ${q.radius}`:'Equal sectors still cover the whole circle'}</text><text x="320" y="337" textAnchor="middle">More, thinner wedges make a closer rectangle</text></g>;
}
function CircleArea({q,part,p}:{q:Extract<Question,{shape:'Circle'}>;part:number;p:number}){
 return <g><circle cx="320" cy="165" r="110" fill={teal} opacity={part===0?.35:lerp(.35,1,p)}/><path d="M320 55V165H430" fill="none" stroke={gold} strokeWidth="5"/><text x="375" y="152" textAnchor="middle">{q.radius} cm</text><text x="300" y="110" textAnchor="end">{q.radius} cm</text><text x="320" y="312" textAnchor="middle">{part===0?`${q.radius} × ${q.radius} = ${q.radius*q.radius}`:`π × ${q.radius} × ${q.radius}`}</text><text x="320" y="338" textAnchor="middle">Area covers the face</text></g>;
}
function Curved({q,step,p,id}:{q:Extract<Question,{shape:'Cone'|'Cylinder'|'Sphere'}>;step:TutorStep;p:number;id:string}){
 if(q.shape==='Sphere'){
  const r=105,cy=165,sliceY=cy+r-2*r*p,rx=Math.sqrt(Math.max(0,r*r-(sliceY-cy)**2)),fill=step.part===2?p:step.part===1?1:0;
  return <g><defs><clipPath id={id}><circle cx="320" cy={cy} r={r}/></clipPath></defs><circle cx="320" cy={cy} r={r} fill="#edf4f6"/><g clipPath={`url(#${id})`}><rect x="210" y={cy+r-fill*2*r} width="220" height={fill*2*r} fill={teal} opacity=".8"/>{Array.from({length:9},(_,i)=>{const y=cy-r+(i+1)*r/5;return <ellipse key={i} cx="320" cy={y} rx={Math.sqrt(Math.max(0,r*r-(y-cy)**2))} ry="12" fill="none" opacity={step.part===0?.35:1}/>;})}{step.part===0&&<ellipse cx="320" cy={sliceY} rx={rx} ry="12" fill={gold}/>}</g><path d="M320 165h105" stroke={gold} strokeWidth="4"/><text x="368" y="151" textAnchor="middle">r = {q.radius} cm</text><text x="320" y="313" textAnchor="middle">{step.part===1?`r³ = ${q.radius} × ${q.radius} × ${q.radius}`:'Circular cross-sections change size'}</text><text x="320" y="339" textAnchor="middle">Slices are a schematic view of the inside</text></g>;
 }
 const r=88,top=65,bottom=265,height=bottom-top,cone=step.scene==='cone',topR=cone?r*(1-p):r;
 const shape=`M${320-topR} ${top}H${320+topR}L${320+r} ${bottom}Q320 ${bottom+40} ${320-r} ${bottom}Z`;
 const fill=cone?1:step.part===1?p:0;
 return <g><defs><clipPath id={id}><path d={shape}/></clipPath></defs>{cone&&<path d={`M232 65H408V265H232Z`} fill="none" stroke="#93a8b6" strokeDasharray="5 4"/>}<path d={shape} fill="#eef4f7"/><rect x="230" y={bottom-height*fill} width="180" height={height*fill+30} fill={teal} clipPath={`url(#${id})`} opacity=".8"/><ellipse cx="320" cy={bottom} rx={r} ry="24" fill={step.part===0?gold:'#b2d3ca'}/><ellipse cx="320" cy={top} rx={topR} ry={topR*.27} fill="none"/>{step.part===1&&Array.from({length:8},(_,i)=><ellipse key={i} cx="320" cy={bottom-i*height/8} rx={r} ry="24" fill="none" opacity={fill>i/8?.6:0}/>)}<path d={`M320 ${top}V${bottom}m0 -12h12v12M320 ${bottom}h88`} fill="none" strokeDasharray="5 4"/><text x="360" y="252" textAnchor="middle">r = {q.radius} cm</text><text x="448" y="165" transform="rotate(-90 448 165)" textAnchor="middle">h = {q.height} cm</text><text x="320" y="335" textAnchor="middle">{cone?'Same base and height · cone volume = cylinder volume ÷ 3':step.part===0?'Circular base area':'Equal cross-sections through the height'}</text></g>;
}
function Scaling({q,part,p}:{q:Question;part:number;p:number}){
 if(!q.scaling||!('model' in q))return null;
 const {length:l,width:w,height:h}=q.model,k=q.scaling.factor,s=140/((l+.5*w)*Math.max(1,k)),factor=part===0?1:part===1?lerp(1,k,p):k;
 return <g>{[1,factor].map((f,i)=>{const x=i?385:100,y=245,u=s*f,pt=(a:number,b:number,c:number)=>`${x+u*(a+.5*c)},${y-u*(b+.3*c)}`;return <g key={i}><polygon points={[pt(0,0,0),pt(l,0,0),pt(l,h,0),pt(0,h,0)].join(' ')} fill={part>=3?teal:'#eef4f7'}/><polygon points={[pt(l,0,0),pt(l,0,w),pt(l,h,w),pt(l,h,0)].join(' ')} fill={part>=4?blue:'#e2edf2'}/><polygon points={[pt(0,h,0),pt(l,h,0),pt(l,h,w),pt(0,h,w)].join(' ')} fill={part>=4?gold:'#f6f9fb'}/><path d={`M${pt(0,0,0)}L${pt(l,0,0)}`} stroke={gold} strokeWidth="5"/><text x={x+u*l/2} y="274" textAnchor="middle">{i?'Copy':'Original'}</text></g>;})}<text x="320" y="60" textAnchor="middle">Every edge × {k}</text><text x="320" y="328" textAnchor="middle">{part>=4?'Three directions: length × width × height':part>=3?'Two directions on each face: length × width':'Compare matching edges on one shared scale'}</text></g>;
}
export default function TutorArt({question:q,step,progress}:{question:Question;step:TutorStep;progress:number}){
 const id=useId().replaceAll(':',''),p=clamp(progress);
 if(step.scene==='measure'||step.scene==='result')return <div className={`tutor-static-art ${step.scene==='result'?'tutor-art-result':''}`}><WorksheetDiagram question={q}/>{step.scene==='result'&&<strong>{step.calculation}</strong>}</div>;
 let art;
 if((step.scene==='layer'||step.scene==='stack')&&'model' in q)art=<Prism q={q} step={step} p={p}/>;
 else if((step.scene==='rows'||step.scene==='tiles')&&'model' in q)art=<Tiles q={q} step={step} p={p}/>;
 else if(step.scene==='faces'&&'model' in q)art=<Faces q={q} part={step.part??0} p={p}/>;
 else if(step.scene==='boundary')art=<Boundary q={q} part={step.part??0} p={p}/>;
 else if('altitude' in q)art=<FlatPieces q={q} step={step} p={p}/>;
 else if(step.scene==='radius'&&'radius' in q)art=<Radius q={q} p={p}/>;
 else if(step.scene==='sectors'&&q.shape==='Circle')art=<Sectors q={q} p={p}/>;
 else if(step.scene==='circleArea'&&q.shape==='Circle')art=<CircleArea q={q} part={step.part??0} p={p}/>;
 else if(q.shape==='Sphere'||q.shape==='Cylinder'||q.shape==='Cone')art=<Curved q={q} step={step} p={p} id={id}/>;
 else art=<Scaling q={q} part={step.part??0} p={p}/>;
 return <svg className="tutor-art" viewBox="0 0 640 360" role="img" aria-label={`${step.title}. ${step.calculation}`}>{art}</svg>;
}
