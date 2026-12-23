import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import TopicSearch from './TopicSearch';
afterEach(cleanup);
it('finds combined topic and shape terms regardless of case and links to lessons', () => {
  render(<TopicSearch/>);
  fireEvent.change(screen.getByRole('searchbox'), {target:{value:'  TRIANGLE area  '}});
  const links = screen.getAllByRole('link');
  expect(links.length).toBeGreaterThan(0);
  for (const link of links) { expect(link).toHaveTextContent('Area · Triangle'); expect(link.getAttribute('href')).toMatch(/^#\/practice\//); }
  fireEvent.click(links[0]);
  expect(screen.getByRole('searchbox')).toHaveValue('');
});
it('handles empty results and clearing a search', () => {
  render(<TopicSearch/>);
  fireEvent.change(screen.getByRole('searchbox'), {target:{value:'no-such-topic'}});
  expect(screen.getByRole('status')).toHaveTextContent('0 questions');
  fireEvent.click(screen.getByRole('button', {name:'Clear search'}));
  expect(screen.queryByRole('status')).toBeNull();
  expect(screen.getByRole('searchbox')).toHaveFocus();
});
