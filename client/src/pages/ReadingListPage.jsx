import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function ReadingListPage() {
  const { items, removeBook, clearList } = useReadingList();
  const [submittedMessage, setSubmittedMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleBorrowSubmit = async () => {
    setError('');
    setSubmittedMessage('');
    setSubmitting(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/borrow-requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          bookIds: items.map((book) => book.id),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to submit borrow request.');
      }

      const count = items.length;
      clearList();
      setSubmittedMessage(`Borrow request submitted for ${count} book(s)!`);
    } catch (err) {
      setError(Array.isArray(err.message) ? err.message.join(', ') : err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section>
      <div
        className="page-header"
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}
      >
        <div>
          <h1>My Reading List</h1>
          <p>Review selected books, remove items, or submit a borrow request.</p>
        </div>
        {items.length > 0 && (
          <div style={{ display: 'flex', gap: '0.65rem' }}>
            <button type="button" className="btn" onClick={clearList} disabled={submitting}>
              Clear List
            </button>
            <button
              type="button"
              className="btn btn-primary"
              style={{ marginTop: 0 }}
              onClick={handleBorrowSubmit}
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : `Submit Borrow Request (${items.length})`}
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="state-box state-error" role="alert" style={{ marginBottom: '1.25rem' }}>
          {error}
        </div>
      )}

      {submittedMessage && (
        <div className="state-box state-success" role="status" style={{ marginBottom: '1.25rem' }}>
          <strong>{submittedMessage}</strong>
        </div>
      )}

      {items.length === 0 ? (
        <div className="state-box">
          <p>Your reading list is currently empty.</p>
          <Link to="/" className="btn btn-primary">
            Browse Catalog
          </Link>
        </div>
      ) : (
        <div className="book-grid">
          {items.map((book) => (
            <div key={book.id} className="book-card">
              <div>
                {book.genre?.name && <span className="genre-tag">{book.genre.name}</span>}
                <h2 className="book-title">{book.title}</h2>
                <p className="book-author">by {book.author}</p>
              </div>
              <div className="card-footer">
                <Link to={`/books/${book.id}`}>Details</Link>
                <button type="button" className="btn" onClick={() => removeBook(book.id)}>
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}