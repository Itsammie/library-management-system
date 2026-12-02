import { useEffect, useState } from 'react';

export default function SearchBar({ initialValue = '', onSearch, delay = 350 }) {
  const [term, setTerm] = useState(initialValue);

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(term);
    }, delay);

    return () => clearTimeout(timer);
  }, [term, delay, onSearch]);

  return (
    <input
      type="search"
      className="input"
      placeholder="Search by book title or author..."
      aria-label="Search books by title or author"
      value={term}
      onChange={(e) => setTerm(e.target.value)}
    />
  );
}