import { useCallback, useEffect, useMemo, useState } from 'react';
import BookCard from './BookCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookGrid({ genreId, search, sortBy }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (genreId) params.set('genreId', genreId);
      if (search && search.trim()) params.set('search', search.trim());
      params.set('limit', '50');

      const queryString = params.toString();
      const url = `${API_URL}/books${queryString ? `?${queryString}` : ''}`;

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch books (${response.status})`);
      }

      const payload = await response.json();
      const list = Array.isArray(payload) ? payload : payload.data ?? [];
      setBooks(list);
    } catch (err) {
      setError(err.message || 'Unable to load catalog books.');
    } finally {
      setLoading(false);
    }
  }, [genreId, search]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  const sortedBooks = useMemo(() => {
    if (!sortBy) return books;
    return [...books].sort((a, b) => {
      if (sortBy === 'author') {
        return a.author.localeCompare(b.author);
      }
      return a.title.localeCompare(b.title);
    });
  }, [books, sortBy]);

  if (loading) {
    return (
      <div className="book-grid" aria-busy="true" aria-label="Loading books">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div key={idx} className="skeleton-card">
            <div className="skeleton-line short" />
            <div className="skeleton-line title" />
            <div className="skeleton-line medium" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-box state-error" role="alert">
        <p>
          <strong>Could not load books:</strong> {error}
        </p>
        <button type="button" className="btn btn-primary" onClick={fetchBooks}>
          Try Again
        </button>
      </div>
    );
  }

  if (sortedBooks.length === 0) {
    return (
      <div className="state-box">
        <p>No books matched your current search or genre filter.</p>
      </div>
    );
  }

  return (
    <div className="book-grid">
      {sortedBooks.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}