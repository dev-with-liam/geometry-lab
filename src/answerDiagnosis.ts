import {expectedAnswer,usesPi,type Question} from './questions';

// A matching result suggests a possible method; it cannot prove a learner's reasoning.
export function likelyMistake(q:Question,value:number):string {
 const matches=(candidate:number)=>Math.abs(value-candidate)<0.005;
 const possible=(reason:string)=>`Your answer matches ${reason}`;
 if(q.scaling){
  const {factor:k,measure}=q.scaling;
  if(measure!=='length'&&matches(k))return possible(`the length scale factor, ${k}. You may have scaled only one direction. Area changes in two directions and volume in three, so use the factor twice or three times.`);
  if(measure==='volume'&&matches(k*k))return possible('the area multiplier. You may have squared the scale factor; volume needs it multiplied three times because a solid grows in three directions.');
  if(measure==='area'&&matches(k*k*k))return possible('the volume multiplier. Surface area grows in two directions, so square the scale factor instead of cubing it.');
 }
 if(q.shape==='Triangle'&&matches(q.base*q.altitude))return possible('the whole matching rectangle’s area. You may have forgotten to divide by 2: the triangle covers only half that rectangle.');
 if(q.shape==='Parallelogram'&&matches(q.base*q.altitude/2))return possible('half of base × height. You may have used the triangle rule. A parallelogram rearranges into a whole rectangle, so do not divide by 2.');
 if(q.shape==='Trapezoid'&&matches((q.topBase+q.bottomBase)*q.altitude))return possible('the sum of both bases multiplied by height. You may have skipped dividing the base sum by 2 to find the average base.');
 if('radius' in q){
  const r=q.radius;
  if(q.shape==='Circle'){
   if(q.topic==='Area'&&matches(2*3.14*r))return possible('the circumference. You may have found the distance around the circle instead of the area inside it. Area uses radius × radius.');
   if(q.topic==='Circumference'&&matches(3.14*r*r))return possible('the circle’s area. You may have measured the space inside instead of the distance around. Circumference uses 2 × 3.14 × radius.');
   if(q.topic==='Area'&&matches(3.14*r))return possible('π × radius. Area needs the radius twice, so square it before multiplying by π.');
   if(q.topic==='Circumference'&&matches(3.14*r))return possible('π × radius. You may have missed the factor of 2: circumference is π × diameter, and the diameter is twice the radius.');
  }
  if(q.shape==='Cone'&&matches(3.14*r*r*q.height))return possible('the volume of a cylinder with the same base and height. A cone fills one third of that cylinder, so divide by 3.');
  if(q.shape==='Cylinder'&&matches(3.14*r*r))return possible('the circular base area. You may have stopped before multiplying by the height to include the whole solid.');
  if(q.shape==='Sphere'){
   if(q.givenDiameter&&matches((4/3)*3.14*q.givenDiameter**3))return possible('using the diameter as the radius. The radius reaches only halfway across the sphere, so divide the diameter by 2 before cubing it.');
   if(matches((4/3)*3.14*r*r))return possible('using radius squared in the sphere formula. Volume needs radius cubed: radius × radius × radius.');
  }
 }
 if('model' in q&&!q.scaling){
  const {length:l,width:w,height:h}=q.model;
  if(q.paintSides&&matches(l*w))return possible('the area of just one broad face. This problem asks for both broad faces, so double that area.');
  if(q.topic==='Area'&&matches(2*(l+w)))return possible('the perimeter. Adding the edges measures the boundary; multiply length by width to cover the face with square units.');
  if(q.topic==='Perimeter'&&matches(l*w))return possible('the area. Multiplying length by width counts square tiles; perimeter adds all four outside edges.');
  if(q.topic==='Perimeter'&&matches(l+w))return possible('just one length plus one width. You may have counted only two sides; the opposite two sides also belong to the boundary.');
  if(q.topic==='Volume'&&matches(l*w))return possible('one layer of cubes. You may have counted only the bottom layer; multiply by the number of layers, including cubes hidden at the back.');
  if(q.topic==='Volume'&&matches(l+w+h))return possible('adding the three dimensions. Volume counts rows, columns, and layers together, so multiply the dimensions.');
  if(q.topic==='Surface area'&&matches(l*w+l*h+w*h))return possible('one face from each pair. A closed box has six faces; each of these three faces has an equal opposite face, so double the sum.');
  if(q.topic==='Surface area'&&matches(l*w*h))return possible('the volume. Surface area measures the outside faces, so calculate each face’s area and add all six.');
 }
 if(usesPi(q)&&Math.abs(value-expectedAnswer(q))<0.1)return 'Your answer is close. Check that you used π = 3.14 and kept all intermediate digits, then round only the final result to two decimal places.';
 return `Your number is ${value<expectedAnswer(q)?'smaller':'larger'} than the correct result. A final number alone does not tell us exactly which step went wrong. Check your formula, measurements, and arithmetic using this hint.`;
}
