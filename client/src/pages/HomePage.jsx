import { useCallback, useEffect, useState } from 'react';
import BookGrid from '../components/BookGrid';
import SearchBar from '../components/SearchBar';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function HomePage() {
  const [genres, setGenres] = useState([]);
  const [genreId, setGenreId] = useState('');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('title');

  useEffect(() => {
    let active = true;

    async function loadGenres() {
      try {
        const response = await fetch(`${API_URL}/genres`);
        if (!response.ok) return;
        const data = await response.json();
        if (active && Array.isArray(data)) {
          setGenres(data);
        }
      } catch {
        // Genre filter remains functional with "All Genres" if offline
      }
    }

    loadGenres();
    return () => {
      active = false;
    };
  }, []);

  const handleSearch = useCallback((value) => {
    setSearch(value);
  }, []);

  return (
    <section>
      <div className="page-header">
        <h1>Library Catalog</h1>
        <p>Browse books, filter by genre, or search by title and author.</p>
      </div>

      <div className="controls-bar">
        <SearchBar initialValue={search} onSearch={handleSearch} />

        <select
          className="select"
          aria-label="Filter by genre"
          value={genreId}
          onChange={(e) => setGenreId(e.target.value)}
        >
          <option value="">All Genres</option>
          {genres.map((genre) => (
            <option key={genre.id} value={genre.id}>
              {genre.name}
            </option>
          ))}
        </select>

        <select
          className="select"
          aria-label="Sort books"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="title">Sort: Title (A–Z)</option>
          <option value="author">Sort: Author (A–Z)</option>
        </select>
      </div>

      <BookGrid genreId={genreId} search={search} sortBy={sortBy} />
    </section>
  );
}