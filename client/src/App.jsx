import { Link, Route, Routes } from 'react-router-dom';
import BookDetail from './pages/BookDetail';
import HomePage from './pages/HomePage';

export default function App() {
  return (
    <div>
      <header className="navbar">
        <div className="navbar-inner">
          <Link to="/" className="brand">
            Library Catalog
          </Link>
        </div>
      </header>

      <main className="container">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetail />} />
        </Routes>
      </main>
    </div>
  );
}