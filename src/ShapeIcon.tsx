import type {Shape} from './questions';
export default function ShapeIcon({shape}:{shape:Shape}) {
 return <svg viewBox="0 0 48 48" width="30" height="30" fill="#dce9c6" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
 {shape==='Cylinder'?<><path d="M8 12v24c0 10 32 10 32 0V12"/><ellipse cx="24" cy="12" rx="16" ry="7"/></>:shape==='Cone'?<><path d="M24 5 6 37c0 9 36 9 36 0Z"/><ellipse cx="24" cy="37" rx="18" ry="6" fill="none"/></>:shape==='Sphere'?<><circle cx="24" cy="24" r="18"/><ellipse cx="24" cy="24" rx="18" ry="7" fill="none" strokeDasharray="3 2"/><ellipse cx="24" cy="24" rx="7" ry="18" fill="none"/></>:shape==='Circle'?<circle cx="24" cy="24" r="17"/>:shape==='Triangle'?<path d="M24 6 43 41H5Z"/>:shape==='Parallelogram'?<path d="M14 10H44L34 38H4Z"/>:shape==='Trapezoid'?<path d="M15 10H33L44 38H4Z"/>:shape==='Square'?<rect x="9" y="9" width="30" height="30" rx="1"/>:shape==='Rectangle'?<rect x="4" y="13" width="40" height="23" rx="1"/>:<><path d={shape==='Cube'?'M24 3 43 13V35L24 45 5 35V13Z':'M17 7 44 15V34L31 43 4 34V15Z'}/><path d={shape==='Cube'?'M5 13 24 24 43 13M24 24V45':'M4 15 31 24 44 15M31 24V43'}/></>}
 </svg>;
}
