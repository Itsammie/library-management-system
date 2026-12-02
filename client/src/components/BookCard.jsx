import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
  return (
    <Link to={`/books/${book.id}`} className="book-card">
      <div>
        {book.genre?.name && <span className="genre-tag">{book.genre.name}</span>}
        <h2 className="book-title">{book.title}</h2>
        <p className="book-author">by {book.author}</p>
      </div>

      <div className="card-footer">
        <span>ISBN: {book.isbn}</span>
        <span
          className={`badge ${
            book.available ? 'badge-available' : 'badge-unavailable'
          }`}
        >
          {book.available ? `${book.totalCopies ?? 1} available` : 'Checked out'}
        </span>
      </div>
    </Link>
  );
}