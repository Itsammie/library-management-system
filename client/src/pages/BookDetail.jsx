import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function renderStars(rating) {
  const rounded = Math.round(rating);
  return '★'.repeat(rounded) + '☆'.repeat(5 - rounded);
}

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [reviewData, setReviewData] = useState({
    averageRating: 0,
    totalReviews: 0,
    reviews: [],
  });
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { items, addBook, removeBook } = useReadingList();

  const token = localStorage.getItem('token');
  let currentUser = null;
  try {
    currentUser = JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    currentUser = null;
  }

  const loadReviews = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/books/${id}/reviews`);
      if (res.ok) {
        const data = await res.json();
        setReviewData(data);
      }
    } catch {
      // Keep default empty state if reviews fail to load
    }
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    fetch(`${API_URL}/books/${id}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Book not found.');
        return res.json();
      })
      .then((data) => {
        if (!cancelled) setBook(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    loadReviews();

    return () => {
      cancelled = true;
    };
  }, [id, loadReviews]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    setSubmittingReview(true);

    try {
      const res = await fetch(`${API_URL}/books/${id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rating: Number(rating), comment: comment.trim() }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Could not submit review.');
      }

      setComment('');
      await loadReviews();
    } catch (err) {
      setReviewError(Array.isArray(err.message) ? err.message.join(', ') : err.message);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      const res = await fetch(`${API_URL}/reviews/${reviewId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        await loadReviews();
      }
    } catch {
      // Ignore transient delete errors
    }
  };

  if (loading) return <div className="state-box">Loading book details...</div>;
  if (error) return <div className="state-box state-error">{error}</div>;
  if (!book) return null;

  const isSaved = items.some((item) => item.id === book.id);

  return (
    <div style={{ maxWidth: '760px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <article className="detail-card" style={{ margin: 0 }}>
        <Link to="/" className="back-link">
          &larr; Back to Catalog
        </Link>

        {book.genre?.name && <span className="genre-tag">{book.genre.name}</span>}
        <h1>{book.title}</h1>
        <p className="book-author">by {book.author}</p>

        <p style={{ margin: '0.5rem 0 1rem', fontWeight: 600, color: '#b45309' }}>
          {renderStars(reviewData.averageRating)}{' '}
          <span style={{ color: 'var(--muted)', fontWeight: 500 }}>
            ({reviewData.averageRating} / 5 across {reviewData.totalReviews} review
            {reviewData.totalReviews === 1 ? '' : 's'})
          </span>
        </p>

        <div className="detail-meta">
          <span>
            <strong>ISBN:</strong> {book.isbn}
          </span>
          <span>
            <strong>Copies:</strong> {book.totalCopies ?? 1}
          </span>
          <span className={`badge ${book.available ? 'badge-available' : 'badge-unavailable'}`}>
            {book.available ? 'Available' : 'Checked out'}
          </span>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn ${isSaved ? '' : 'btn-primary'}`}
            style={{ marginTop: 0 }}
            onClick={() => (isSaved ? removeBook(book.id) : addBook(book))}
          >
            {isSaved ? 'Remove from Reading List' : '+ Add to Reading List'}
          </button>

          <Link to="/reading-list" className="btn">
            Go to Reading List ({items.length})
          </Link>
        </div>
      </article>

      <section className="detail-card" style={{ margin: 0 }}>
        <h2 style={{ marginTop: 0 }}>Patron Reviews &amp; Ratings</h2>

        {token ? (
          <form onSubmit={handleReviewSubmit} className="form-stack" style={{ marginBottom: '1.5rem' }}>
            {reviewError && (
              <div className="state-box state-error" role="alert" style={{ padding: '0.75rem' }}>
                {reviewError}
              </div>
            )}

            <label className="form-field">
              <span>Star Rating</span>
              <select
                className="select"
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
              >
                <option value={5}>★★★★★ (5 - Excellent)</option>
                <option value={4}>★★★★☆ (4 - Very Good)</option>
                <option value={3}>★★★☆☆ (3 - Good)</option>
                <option value={2}>★★☆☆☆ (2 - Fair)</option>
                <option value={1}>★☆☆☆☆ (1 - Poor)</option>
              </select>
            </label>

            <label className="form-field">
              <span>Review Comment</span>
              <textarea
                className="input"
                rows={3}
                placeholder="Share what you liked or who would enjoy this book..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </label>

            <button type="submit" className="btn btn-primary" disabled={submittingReview}>
              {submittingReview ? 'Posting Review...' : 'Submit Review'}
            </button>
          </form>
        ) : (
          <p className="book-author" style={{ marginBottom: '1.25rem' }}>
            <Link to="/login">Sign in</Link> to rate this book and leave a review.
          </p>
        )}

        {reviewData.reviews.length === 0 ? (
          <p className="book-author">No reviews yet. Be the first to rate this book!</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {reviewData.reviews.map((rev) => (
              <div
                key={rev.id}
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  padding: '0.9rem 1rem',
                  background: '#f8fafc',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>{rev.user?.name || 'Library Patron'}</strong>
                  <span style={{ color: '#b45309', fontWeight: 600 }}>{renderStars(rev.rating)}</span>
                </div>
                {rev.comment && <p style={{ margin: '0.4rem 0 0' }}>{rev.comment}</p>}
                {(currentUser?.id === rev.userId || currentUser?.role === 'LIBRARIAN') && (
                  <button
                    type="button"
                    className="btn"
                    style={{ marginTop: '0.5rem', padding: '0.3rem 0.65rem', fontSize: '0.8rem' }}
                    onClick={() => handleDeleteReview(rev.id)}
                  >
                    Delete
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}