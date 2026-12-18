import {useState} from 'react';
import type {Point} from './studyBank';
const pixelX=(x:number)=>180+x*22,pixelY=(y:number)=>180-y*22;
export default function CoordinateGrid({points,connect=false,showSteps=false}:{points:Point[];connect?:boolean;showSteps?:boolean}){
 const ticks=Array.from({length:15},(_,i)=>i-7);
 const a=points[0],b=points[1];
 return <figure className="coordinate-figure"><svg viewBox="0 0 360 360" role="img" aria-label={`Coordinate grid. ${points.map(p=>`${p.label}: ${p.x<0?`${-p.x} left`:`${p.x} right`} and ${p.y<0?`${-p.y} down`:`${p.y} up`} from the origin`).join('. ')}`}>
 <rect x="18" y="18" width="324" height="324" rx="12" fill="#f8fbfc"/>
 {ticks.map(n=><g key={n}><path d={`M ${pixelX(n)} 26 V 334 M 26 ${pixelY(n)} H 334`} stroke={n===0?'#486577':'#dce7ec'} strokeWidth={n===0?1.6:0.7}/>{n!==0&&n%2===0&&<><text x={pixelX(n)} y="196" textAnchor="middle">{n}</text><text x="168" y={pixelY(n)+4} textAnchor="end">{n}</text></>}</g>)}
 <text x="337" y="175">x</text><text x="187" y="24">y</text><text x="168" y="196">0</text>
 {connect&&points.length>1&&<polyline points={points.map(p=>`${pixelX(p.x)},${pixelY(p.y)}`).join(' ')} fill="none" stroke="#326b9b" strokeWidth="3"/>}
 {showSteps&&b&&<path d={`M ${pixelX(a.x)} ${pixelY(a.y)} H ${pixelX(b.x)} V ${pixelY(b.y)}`} fill="none" stroke="#b35a24" strokeWidth="2" strokeDasharray="5 4"/>}
 {points.map(p=><g key={p.label}><circle cx={pixelX(p.x)} cy={pixelY(p.y)} r="5" fill="#235c7a" stroke="white" strokeWidth="2"/><text className="point-label" x={pixelX(p.x)+9} y={pixelY(p.y)-10}>{p.label}</text></g>)}
 </svg><figcaption>Each grid square is 1 unit. Horizontal axis: x. Vertical axis: y.</figcaption></figure>;
}
export function SlopeExplorer(){
 const [x,setX]=useState(3),[y,setY]=useState(2);const rise=y+1,run=x+2;
 return <details className="slope-explorer"><summary>Explore slope: move a point</summary><div className="explorer-layout"><CoordinateGrid points={[{x:-2,y:-1,label:'A'},{x,y,label:'B'}]} connect showSteps/><div><h3>What changes when B moves?</h3><p>A stays at (−2, −1). Move B and compare the vertical rise with the horizontal run.</p><label>B’s x-coordinate: {x}<input aria-label="B x-coordinate" type="range" min="-6" max="6" value={x} onChange={e=>setX(Number(e.target.value))}/></label><label>B’s y-coordinate: {y}<input aria-label="B y-coordinate" type="range" min="-6" max="6" value={y} onChange={e=>setY(Number(e.target.value))}/></label><output aria-live="polite"><strong>Rise = {rise} · Run = {run}</strong><br/>{run===0?(rise===0?'Choose two distinct points to define a line.':'Slope is undefined: this line is vertical.'):`Slope = ${rise}/${run} ${Number((rise/run).toFixed(3))===rise/run?'=':'≈'} ${Number((rise/run).toFixed(3))}`}</output><p>Try making a horizontal line, a vertical line, and a line with negative slope.</p></div></div></details>;
}
