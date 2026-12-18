import type {Question} from './questions';
export function questionMeasurements(q:Question):string {
 if(q.scaling)return `Every matching edge × ${q.scaling.factor}. Compare ${q.scaling.measure==='area'?'total surface area':q.scaling.measure}.`;
 if(q.theme==='fence'&&'model' in q)return `Panel: ${q.model.length} cm wide × ${q.model.width} cm tall. Paint ${q.paintSides?'both broad faces':'one broad face'}.`;
 if(q.shape==='Sphere')return `${q.givenDiameter?`Diameter ${q.givenDiameter} cm`:`Radius ${q.radius} cm`}. Use π = 3.14.`;
 if(q.shape==='Cylinder'||q.shape==='Cone')return `Radius ${q.radius} cm · Perpendicular height ${q.height} cm. Use π = 3.14.`;
 if(q.shape==='Circle')return `Radius ${q.radius} cm. Use π = 3.14.`;
 if(q.shape==='Triangle'||q.shape==='Parallelogram')return `Base ${q.base} cm · Perpendicular height ${q.altitude} cm.`;
 if(q.shape==='Trapezoid')return `Parallel bases ${q.topBase} cm and ${q.bottomBase} cm · Height ${q.altitude} cm.`;
 return q.topic==='Volume'||q.topic==='Surface area'?`Length ${q.model.length} cm · Width ${q.model.width} cm · Height ${q.model.height} cm.`:`Length ${q.model.length} cm · Width ${q.model.width} cm.`;
}
