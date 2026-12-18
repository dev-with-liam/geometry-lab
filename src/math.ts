export interface Prism { length:number; width:number; height:number }
export function validDimension(value:number) { return Number.isInteger(value) && value >= 1 && value <= 8; }
export function prism(length:number,width:number,height:number):Prism {
 if (![length,width,height].every(validDimension)) throw new Error('Use whole-number dimensions from 1 to 8 cm.');
 return {length,width,height};
}
export const baseArea = (p:Prism) => p.length*p.width;
export const volume = (p:Prism) => baseArea(p)*p.height;
export const faces = (p:Prism) => [{id:'top',area:p.length*p.width},{id:'bottom',area:p.length*p.width},{id:'front',area:p.length*p.height},{id:'back',area:p.length*p.height},{id:'left',area:p.width*p.height},{id:'right',area:p.width*p.height}];
export const surfaceArea = (p:Prism) => faces(p).reduce((sum,f)=>sum+f.area,0);
export function cubes(p:Prism) { return Array.from({length:volume(p)},(_,i)=>({id:i,x:i%p.length,y:Math.floor(i/(p.length*p.width)),z:Math.floor(i/p.length)%p.width})); }
export function scaleFactors(k:number) { if (!Number.isFinite(k)||k<=0) throw new Error('Scale must be positive.'); return {length:k,area:k*k,volume:k*k*k}; }
export const challengePrism = prism(2,2,2);
export function checkAnswer(raw:string,unit:string) {
 if (!/^\d+(\.\d+)?$/.test(raw.trim()) || !Number.isFinite(Number(raw))) return {valid:false,correct:false,message:'Enter a number, such as 3. Expressions and blank answers cannot be checked.'};
 if(unit !== 'cm³') return {valid:true,correct:false,message:'Check your units. Centimeters measure length; square centimeters cover a face. Cubic centimeters measure the space inside.'};
 if(Number(raw)!==volume(challengePrism)) return {valid:true,correct:false,message:'Not quite yet. Some cubes can hide behind others. Separate the layers, count each layer, and try again.'};
 return {valid:true,correct:true,message:'That’s it! You counted all the cubes, including the hidden ones.'};
}
