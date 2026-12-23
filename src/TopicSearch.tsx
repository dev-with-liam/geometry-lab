import { useState } from 'react';
import { Search } from 'lucide-react';
import { questions, questionHref, gradeLabel } from './questions';

export default function TopicSearch() {
  const [query, setQuery] = useState('');
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = terms.length ? questions.filter(q => {
    const text = `${q.topic} ${q.shape} ${q.title} ${q.prompt} ${gradeLabel(q.grade)}`.toLowerCase();
    return terms.every(term => text.includes(term));
  }) : [];
  return <section className="topic-search" aria-label="Find geometry practice">
    <form role="search" onSubmit={e => e.preventDefault()}>
      <label htmlFor="topic-search-input"><Search size={18} aria-hidden="true"/>Search topics</label>
      <div className="topic-search-field"><input id="topic-search-input" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Try triangle area, volume, or grade 7" autoComplete="off" aria-controls="topic-search-results"/>{query && <button type="button" onClick={() => {setQuery('');document.getElementById('topic-search-input')?.focus();}}>Clear search</button>}</div>
    </form>
    <div id="topic-search-results">
      {terms.length > 0 && <><p role="status">{matches.length} {matches.length === 1 ? 'question' : 'questions'} found across all grades and shapes.</p>
        {matches.length ? <ul>{matches.map(q => <li key={q.id}><a href={questionHref(q)} onClick={() => setQuery('')}><strong>{q.title}</strong><span>{q.topic} · {q.shape} · {gradeLabel(q.grade)}</span></a></li>)}</ul> : <p>Try a topic like area, perimeter, circumference, volume, surface area, or scaling.</p>}
      </>}
    </div>
  </section>;
}
