import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

export default function ReadingListPage() {
  const { items, removeBook, clearList } = useReadingList();
  const [submittedMessage, setSubmittedMessage] = useState('');

  const handleBorrowSubmit = () => {
    const count = items.length;
    clearList();
    setSubmittedMessage(`Borrow request submitted for ${count} book(s)!`);
  };

  return (
    <section>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1>My Reading List</h1>
          <p>Review selected books, remove items, or submit a borrow request.</p>
        </div>
        {items.length > 0 && (
          <div style={{ display: 'flex', gap: '0.65rem' }}>
            <button type="button" className="btn" onClick={clearList}>
              Clear List
            </button>
            <button type="button" className="btn btn-primary" style={{ marginTop: 0 }} onClick={handleBorrowSubmit}>
              Submit Borrow Request ({items.length})
            </button>
          </div>
        )}
      </div>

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