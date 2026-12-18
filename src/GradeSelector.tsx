import { GraduationCap } from 'lucide-react';
import {questions} from './questions';

// Topic scope follows the grade roadmap in Geometry_Lab_PRD.html, section 4.
export const gradeOptions = [
  { id: 'all', label: 'All grade levels', title: 'Explore at your own pace', description: 'Choose from area, perimeter, circumference, volume, and surface-area questions. Grade levels are guidance, so everyone can try any question.' },
  { id: '4', label: 'Grade 4', title: 'From rectangles to layers', description: '10 adventures: paint a model fence, cover a rug, design stickers, and measure frames. Compare covering the inside with measuring the boundary.' },
  { id: '5', label: 'Grade 5', title: 'Build an understanding of volume', description: '10 adventures: tissue boxes, toy aquariums, gifts, lunchboxes, and block towers. Count unit cubes, uncover hidden layers, and measure volume in cubic centimeters.' },
  { id: '6', label: 'Grade 6', title: 'Measure the outside of a box', description: '10 adventures: triangle flags, slanted tiles, banners, box surfaces, and painting both sides of a fence. Connected nets, folding, and fractional-edge volume remain planned.' },
  { id: '7', label: 'Grade 7', title: 'Explore circles inside and out', description: '10 adventures: pizza, stickers, clocks, bracelets, and toy wheels. Practice circle area and circumference using π = 3.14. Cross-sections and composed objects remain planned.' },
  { id: '8', label: 'Grade 8', title: 'Explore curved solids', description: '10 adventures: a model Earth, candles, sand piles, juice cans, plant pots, cones, and clay balls. Explore cylinders, cones, and spheres using π = 3.14.' },
  { id: 'geometry', label: 'High school geometry', title: 'Discover how scaling changes a solid', description: '10 similarity adventures: enlarge and shrink model boxes, compare edge lengths, and discover how area and volume scale. This is focused practice, not a complete high-school course.' },
] as const;
export type Grade = typeof gradeOptions[number]['id'];
export function hasAvailableLesson(grade: Grade) { return questions.some(q=>grade==='all'||q.grade===grade); }

export default function GradeSelector({ grade, onChange }: { grade: Grade; onChange: (grade: Grade) => void }) {
  const selected = gradeOptions.find(option => option.id === grade)!;
  const available = hasAvailableLesson(grade);
  return <div className="grade-browser">
    <div className="grade-picker">
      <div><GraduationCap size={22} aria-hidden="true"/><label htmlFor="grade-level">Choose a grade level</label></div>
      <select id="grade-level" value={grade} onChange={event => onChange(event.target.value as Grade)} aria-describedby="grade-guidance">
        {gradeOptions.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
      </select>
    </div>
    <div className="grade-guidance" id="grade-guidance" role="status" aria-live="polite" aria-atomic="true">
      <h3>{selected.title}</h3>
      <p>{selected.description}</p>
      {grade==='geometry'&&<p><a href="#/practice">Practice slope and coordinate geometry</a> · <a href="#/assessments">Take an assessment</a> · <a href="#/mock-tests">Try a mock test</a></p>}
      <span className="grade-availability">{available ? `${questions.filter(q=>grade==='all'||q.grade===grade).length} questions available` : 'No lessons available for this level yet'}</span>
    </div>
    {!available && <div className="grade-alternative"><p>You can still explore the available questions at any grade.</p><button onClick={() => onChange('5')}>Explore grade 5 volume</button></div>}
  </div>;
}
