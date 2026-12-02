import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    async function fetchBook() {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(`${API_URL}/books/${id}`);
        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? 'Book not found.'
              : `Failed to load book details (${response.status})`,
          );
        }
        const data = await response.json();
        if (active) setBook(data);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load book details.');
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchBook();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div>
        <Link to="/" className="btn">
          ← Back to Catalog
        </Link>
        <div className="detail-card skeleton-card" aria-busy="true">
          <div className="skeleton-line short" />
          <div className="skeleton-line title" />
          <div className="skeleton-line medium" />
        </div>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div>
        <Link to="/" className="btn">
          ← Back to Catalog
        </Link>
        <div className="state-box state-error" style={{ marginTop: '1.25rem' }}>
          <p>{error || 'Book not found.'}</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Link to="/" className="btn">
        ← Back to Catalog
      </Link>

      <article className="detail-card">
        {book.genre?.name && <span className="genre-tag">{book.genre.name}</span>}
        <h1 style={{ margin: '0.25rem 0' }}>{book.title}</h1>
        <p className="book-author" style={{ fontSize: '1.05rem' }}>
          by {book.author}
        </p>

        {book.genre?.description && <p>{book.genre.description}</p>}

        <div className="detail-meta">
          <div>
            <span className="meta-label">ISBN</span>
            <span className="meta-value">{book.isbn}</span>
          </div>
          <div>
            <span className="meta-label">Genre</span>
            <span className="meta-value">{book.genre?.name ?? 'Uncategorized'}</span>
          </div>
          <div>
            <span className="meta-label">Total Copies</span>
            <span className="meta-value">{book.totalCopies ?? 1}</span>
          </div>
          <div>
            <span className="meta-label">Status</span>
            <span
              className={`badge ${
                book.available ? 'badge-available' : 'badge-unavailable'
              }`}
            >
              {book.available ? 'Available' : 'Checked Out'}
            </span>
          </div>
        </div>
      </article>
    </div>
  );
}