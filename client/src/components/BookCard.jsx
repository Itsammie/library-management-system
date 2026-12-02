import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

export default function BookCard({ book }) {
  const { items, addBook, removeBook } = useReadingList();
  const isSaved = items.some((item) => item.id === book.id);

  const handleToggleList = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isSaved) {
      removeBook(book.id);
    } else {
      addBook(book);
    }
  };

  return (
    <Link to={`/books/${book.id}`} className="book-card">
      <div>
        {book.genre?.name && <span className="genre-tag">{book.genre.name}</span>}
        <h2 className="book-title">{book.title}</h2>
        <p className="book-author">by {book.author}</p>
      </div>

      <div>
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

        <button
          type="button"
          className={`btn ${isSaved ? '' : 'btn-primary'}`}
          style={{ width: '100%', marginTop: '0.75rem' }}
          onClick={handleToggleList}
        >
          {isSaved ? 'Remove from Reading List' : '+ Add to Reading List'}
        </button>
      </div>
    </Link>
  );
}