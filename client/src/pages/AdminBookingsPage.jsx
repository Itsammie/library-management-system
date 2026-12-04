import { useCallback, useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/bookings`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to load bookings.');
      setBookings(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleCancel = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/bookings/${id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to cancel booking.');
      setBookings((prev) => prev.map((item) => (item.id === id ? data : item)));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section>
      <div className="page-header">
        <h1>Manage Space Bookings</h1>
        <p>View all study pod and collaborative room reservations.</p>
      </div>

      {error && (
        <div className="state-box state-error" role="alert" style={{ marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div className="state-box">Loading bookings...</div>
      ) : bookings.length === 0 ? (
        <div className="state-box">No space bookings found.</div>
      ) : (
        <div className="book-grid">
          {bookings.map((booking) => (
            <div key={booking.id} className="book-card">
              <div>
                <span className="genre-tag">{booking.status}</span>
                <h2 className="book-title">{booking.space?.name}</h2>
                <p className="book-author">
                  Reserved by: {booking.user?.name} ({booking.user?.email})
                </p>
                <p style={{ fontSize: '0.88rem', margin: '0.25rem 0' }}>
                  Date: <strong>{new Date(booking.date).toISOString().slice(0, 10)}</strong>
                </p>
                <p style={{ fontSize: '0.88rem', margin: '0.25rem 0' }}>
                  Time: <strong>{booking.startTime} – {booking.endTime}</strong>
                </p>
              </div>

              {booking.status === 'CONFIRMED' && (
                <button
                  type="button"
                  className="btn"
                  style={{ marginTop: '0.85rem' }}
                  onClick={() => handleCancel(booking.id)}
                >
                  Cancel Booking
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}