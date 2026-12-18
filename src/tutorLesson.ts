import {displayAnswer,expectedUnit,type Question} from './questions';
import {questionMeasurements} from './measurements';

export type TutorScene='measure'|'rows'|'tiles'|'boundary'|'layer'|'stack'|'faces'|'triangle'|'parallelogram'|'trapezoid'|'radius'|'sectors'|'circleArea'|'cylinder'|'cone'|'sphere'|'scale'|'result';
export interface TutorStep {title:string;narration:string;calculation:string;scene:TutorScene;part?:number}
export interface TutorLesson {steps:TutorStep[];answer:string;unit:string}
const fmt=(n:number)=>String(Number(n.toFixed(6)));
const words=(unit:string)=>unit==='cm³'?'cubic centimeters':unit==='cm²'?'square centimeters':unit==='cm'?'centimeters':'times';
export function tutorLesson(q:Question):TutorLesson {
 const steps:TutorStep[]=[];
 const add=(title:string,narration:string,calculation:string,scene:TutorScene,part?:number)=>steps.push({title,narration,calculation,scene,part});
 const answer=displayAnswer(q),unit=expectedUnit(q);
 if(q.scaling){
  const {factor:k,measure}=q.scaling,n=measure==='length'?1:measure==='area'?2:3;
  add('Identify what changes',`Every edge is multiplied by ${k}. This question asks about ${measure==='area'?'total surface area':measure}. We need a multiplier, not a measurement in centimeters.`,`Edge scale factor = ${k}`,'scale',0);
  add('Compare matching lengths',`Watch the copy ${k<1?'shrink':'grow'}. The original and copy use the same visual scale. Every matching edge changes by ${k}.`,`New length = original length × ${k}`,'scale',1);
  add(`Count ${n===1?'one direction':n===2?'two directions':'three directions'}`,n===1?`Length changes in one direction, so the length multiplier is simply ${k}.`:n===2?`A face changes along its length and width. Multiply ${k} by ${k}. The same rule applies to each face, so total surface area has this multiplier too.`:`Volume changes along length, width, and height. Multiply ${k}, by ${k}, by ${k}. Scaling only one or two directions would miss part of the change.`,`Multiplier = ${Array(n).fill(k).join(' × ')} = ${answer}`,'scale',n+1);
 }else if('model' in q){
  const {length:l,width:w,height:h}=q.model;
  if(q.topic==='Volume'){
   add('Read the three measurements',`The box is ${l} centimeters long, ${w} centimeters wide, and ${h} centimeters high. Volume measures all the space inside. Imagine filling it with cubes that each take up one cubic centimeter.`,`${l} cm × ${w} cm × ${h} cm`,'measure');
   add('Build one row',`Place ${l} unit cubes along the length. That gives us one row. Each cube fills one cubic centimeter.`,`One row: ${l} cubes`,'layer',0);
   add('Complete one layer',`Now make ${w} rows like that. ${l} times ${w} equals ${l*w}. One complete layer contains ${l*w} cubes, including the ones at the back.`,`Cubes in one layer = ${l} × ${w} = ${l*w}`,'layer',1);
   add('Stack every layer',`The height tells us how many layers we need: ${h}. ${h===1?'This box has just one layer.':`Keep the bottom layer and stack ${h-1} more on top.`} ${l*w} times ${h} equals ${l*w*h}.`,`Volume = ${l*w} × ${h} = ${l*w*h} cm³`,'stack');
  }else if(q.topic==='Surface area'){
   add('Count the outside faces',`We are covering the outside of a closed box. There are six faces. Opposite faces have equal areas. We will calculate three pairs, including the hidden back and bottom.`,`Length ${l} cm · Width ${w} cm · Height ${h} cm`,'measure');
   add('Top and bottom',`The top is ${l} centimeters by ${w} centimeters. ${l} times ${w} equals ${l*w} square centimeters. The bottom matches, so this pair covers ${2*l*w} square centimeters.`,`2 × (${l} × ${w}) = ${2*l*w} cm²`,'faces',0);
   add('Front and back',`The front is ${l} centimeters by ${h} centimeters. Its area is ${l*h} square centimeters. Count the matching back too. This pair covers ${2*l*h} square centimeters.`,`2 × (${l} × ${h}) = ${2*l*h} cm²`,'faces',1);
   add('Left and right',`The side faces are ${w} centimeters by ${h} centimeters. Each has area ${w*h}. Together they cover ${2*w*h} square centimeters.`,`2 × (${w} × ${h}) = ${2*w*h} cm²`,'faces',2);
   add('Add the three pairs',`Add the areas of all three pairs. ${2*l*w}, plus ${2*l*h}, plus ${2*w*h}, equals ${answer}. We counted all six faces exactly once.`,`${2*l*w} + ${2*l*h} + ${2*w*h} = ${answer} cm²`,'faces',3);
  }else if(q.topic==='Perimeter'){
   add('Find the outside boundary',`Perimeter measures the distance around the shape. There are two sides of ${l} centimeters and two sides of ${w} centimeters. We add the sides instead of multiplying them.`,`Sides: ${l}, ${w}, ${l}, ${w} cm`,'measure');
   add('Follow the first two sides',`Follow one length, then one width. ${l} plus ${w} equals ${l+w} centimeters. We are halfway around the boundary.`,`${l} + ${w} = ${l+w} cm`,'boundary',0);
   add('Return to the starting point',`Continue along the other length and width. Add another ${l} and another ${w}. The whole boundary is ${answer} centimeters long.`,`${l} + ${w} + ${l} + ${w} = ${answer} cm`,'boundary',1);
  }else{
   add('Read length and width',`We need the area of this ${q.theme==='fence'?'fence panel':'flat shape'}. It is ${l} centimeters across and ${w} centimeters tall. Area counts square centimeters covering the face.`,`${l} cm × ${w} cm`,'measure');
   add('Cover one row',`Each small square covers one square centimeter. Place ${l} squares in the first row, one for each centimeter of length.`,`One row: ${l} square units`,'rows');
   add('Fill all the rows',`Make ${w} rows with ${l} squares in each. ${l} times ${w} equals ${l*w}. This covers one face without gaps or overlaps.`,`One face = ${l} × ${w} = ${l*w} cm²`,'tiles',0);
   if(q.paintSides)add('Include the back face',`This question asks for both broad faces. The back has the same area as the front. Add ${l*w} and ${l*w}, or multiply by two. Ignore the thin edges, as the problem says.`,`Both faces = 2 × ${l*w} = ${answer} cm²`,'tiles',1);
  }
 }else if(q.shape==='Triangle'||q.shape==='Parallelogram'){
  const {base:b,altitude:h}=q;
  add('Use the perpendicular height',`The base is ${b} centimeters. The perpendicular height is ${h} centimeters. The small square marks a right angle. Use this height, not a sloping side.`,`Base = ${b} cm · Height = ${h} cm`,'measure');
  if(q.shape==='Triangle'){
   add('Make a matching rectangle',`A second copy of this triangle fits beside the first. Together they make a rectangle with the same base and height. The rectangle has area ${b} times ${h}, which is ${b*h} square centimeters.`,`Rectangle area = ${b} × ${h} = ${b*h} cm²`,'triangle',0);
   add('Take half',`We only need one of the two equal triangles. Divide the rectangle's area by two. ${b*h} divided by two equals ${answer}.`,`Triangle area = ${b*h} ÷ 2 = ${answer} cm²`,'triangle',1);
  }else{
   add('Move the end piece',`Cut the small triangle off one end and slide it to the other. The pieces now form a rectangle. Nothing was added or removed, so the area stayed the same.`,`Area = base × perpendicular height`,'parallelogram',0);
   add('Multiply base by height',`The rectangle has base ${b} and height ${h}. ${b} times ${h} equals ${answer} square centimeters. Do not divide by two: this is the whole rectangle.`,`${b} × ${h} = ${answer} cm²`,'parallelogram',1);
  }
 }else if(q.shape==='Trapezoid'){
  const a=q.topBase,b=q.bottomBase,h=q.altitude;
  add('Identify the two parallel bases',`The top base is ${a} centimeters and the bottom base is ${b} centimeters. Both are needed. The perpendicular height between them is ${h} centimeters.`,`Bases ${a} cm and ${b} cm · Height ${h} cm`,'measure');
  add('Pair two matching trapezoids',`Place a rotated copy beside the original. Together they make a parallelogram. Its base is ${a} plus ${b}, or ${a+b} centimeters. Its height is still ${h}.`,`Combined base = ${a} + ${b} = ${a+b} cm`,'trapezoid',0);
  add('Find the combined area',`Multiply the combined base by the perpendicular height. ${a+b} times ${h} equals ${(a+b)*h}. This is the area of two trapezoids together.`,`Combined area = ${a+b} × ${h} = ${(a+b)*h} cm²`,'trapezoid',1);
  add('Keep one trapezoid',`Divide by two because the two copies have equal areas. ${(a+b)*h} divided by two equals ${answer} square centimeters.`,`Area = (${a} + ${b}) × ${h} ÷ 2 = ${answer} cm²`,'trapezoid',2);
 }else if(q.shape==='Circle'){
  const r=q.radius;
  add('Locate the radius',`The radius goes from the center to the edge. Here it is ${r} centimeters. A diameter goes all the way across and is twice the radius.`,`r = ${r} cm · d = 2 × ${r} = ${2*r} cm`,'radius');
  if(q.topic==='Circumference'){
   add('Trace around the circle',`We need the distance around the outside. That is the circumference. One complete trip around is pi times the diameter. Use three point one four for pi.`,`Circumference = π × diameter`,'boundary',0);
   add('Multiply pi by the diameter',`The diameter is ${2*r} centimeters. Multiply three point one four by ${2*r}. The circumference is ${answer} centimeters.`,`3.14 × ${2*r} = ${answer} cm`,'boundary',1);
  }else{
   add('Rearrange the circular face',`Imagine cutting the circle into equal wedges. Alternate the wedges to make a shape close to a rectangle. More, thinner wedges make the match closer. Its base approaches pi times the radius, and its height approaches the radius.`,`Area = π × radius × radius`,'sectors');
   add('Square the radius',`Use the radius twice. ${r} times ${r} equals ${fmt(r*r)}. Squaring is multiplication by itself, not doubling.`,`r² = ${r} × ${r} = ${fmt(r*r)}`,'circleArea',0);
   add('Multiply by pi',`Multiply ${fmt(r*r)} by three point one four. The area is ${answer} square centimeters. Area covers the inside, so its unit is square centimeters.`,`Area = 3.14 × ${fmt(r*r)} = ${answer} cm²`,'circleArea',1);
  }
 }else{
  const r=q.radius;
  if(q.shape==='Sphere'){
   if(q.givenDiameter)add('Convert diameter to radius',`The given diameter is ${q.givenDiameter} centimeters. It goes all the way across. Divide by two to get the radius: ${q.givenDiameter} divided by two is ${r} centimeters.`,`r = ${q.givenDiameter} ÷ 2 = ${r} cm`,'radius');
   else add('Read the radius',`The radius reaches from the center to the surface. It is ${r} centimeters. We need the space inside the sphere, so we will use the volume formula.`,`r = ${r} cm`,'radius');
   add('Understand the sphere formula',`Imagine thin circular slices filling the sphere. Slices are widest at the middle and smaller near the top and bottom. The sphere formula accounts for these changing sizes: four thirds, times pi, times radius cubed.`,`Volume = (4 ÷ 3) × π × r³`,'sphere',0);
   add('Cube the radius',`Multiply the radius by itself three times. ${r}, times ${r}, times ${r}, equals ${fmt(r**3)}. Volume involves three dimensions, so do not stop at radius squared.`,`r³ = ${r} × ${r} × ${r} = ${fmt(r**3)}`,'sphere',1);
   add('Multiply and round once',`Use three point one four for pi. Multiply four, times three point one four, times ${fmt(r**3)}, then divide by three. Keep all the digits until the end. Rounded to two decimal places, the volume is ${answer} cubic centimeters.`,`V = 4 × 3.14 × ${fmt(r**3)} ÷ 3 ≈ ${answer} cm³`,'sphere',2);
  }else{
   const h=q.height;
   add('Identify radius and height',`The radius of the circular base is ${r} centimeters. The perpendicular height is ${h} centimeters.${q.shape==='Cone'?' The sloping side is not the height.':''}`,`r = ${r} cm · h = ${h} cm`,'measure');
   add('Find the circular base area',`Square the radius first: ${r} times ${r} equals ${fmt(r*r)}. Then multiply by three point one four. The base area is ${fmt(3.14*r*r)} square centimeters.`,`Base area = 3.14 × ${r}² = ${fmt(3.14*r*r)} cm²`,'cylinder',0);
   add('Multiply by height',`Imagine stacking equal circular slices through a height of ${h} centimeters. Base area times height gives the volume of ${q.shape==='Cone'?'a matching cylinder':'the cylinder'}. ${fmt(3.14*r*r)} times ${h} is ${fmt(3.14*r*r*h)}.`,`Cylinder volume = ${fmt(3.14*r*r)} × ${h} = ${fmt(3.14*r*r*h)} cm³`,'cylinder',1);
   if(q.shape==='Cone')add('Take one third for the cone',`A cone with this base and height holds one third as much as the matching cylinder. Divide ${fmt(3.14*r*r*h)} by three. The cone is not one third of the height: it tapers all the way to its tip. Round only the final answer, giving ${answer} cubic centimeters.`,`Cone volume = ${fmt(3.14*r*r*h)} ÷ 3 ≈ ${answer} cm³`,'cone');
  }
 }
 add('Check the answer and unit',`The answer is ${answer} ${words(unit)}. ${unit==='cm³'?'Cubic centimeters measure space inside a solid.':unit==='cm²'?'Square centimeters measure how much surface is covered.':unit==='cm'?'Centimeters measure distance around the boundary.':'Times compares the new quantity with the original.'} Return to the worksheet and try entering this answer yourself.`,`${answer} ${unit}`,'result');
 return {steps,answer,unit};
}
export function spokenMeasurements(q:Question){return questionMeasurements(q).replaceAll('cm','centimeters');}
