import { useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const FALLBACK_SPACES = [
  { id: 1, name: 'Quiet Study Pod 1' },
  { id: 2, name: 'Quiet Study Pod 2' },
  { id: 3, name: 'Collaborative Room A' },
  { id: 4, name: 'Collaborative Room B' },
  { id: 5, name: 'Digital Media & Research Lab' },
];

export default function SpaceBookingPage() {
  const [spaces, setSpaces] = useState(FALLBACK_SPACES);
  const [spaceId, setSpaceId] = useState(1);
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('11:00');
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/bookings/spaces`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setSpaces(data);
          setSpaceId(data[0].id);
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setConfirmation(null);

    if (!date) {
      setError('Please select a booking date.');
      return;
    }

    if (endTime <= startTime) {
      setError('End time must be later than start time.');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          spaceId: Number(spaceId),
          date,
          startTime,
          endTime,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Unable to reserve space.');
      }

      const selectedSpace = spaces.find((s) => s.id === Number(spaceId));
      setConfirmation({
        spaceName: data.space?.name || selectedSpace?.name || `Space #${spaceId}`,
        date,
        startTime,
        endTime,
      });
    } catch (err) {
      setError(Array.isArray(err.message) ? err.message.join(', ') : err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-card" style={{ maxWidth: '540px' }}>
      <h1>Book a Library Space</h1>
      <p className="book-author">Reserve a quiet study pod or group collaboration room.</p>

      {error && (
        <div className="state-box state-error" role="alert" style={{ marginBottom: '1rem', padding: '0.85rem' }}>
          {error}
        </div>
      )}

      {confirmation && (
        <div className="state-box state-success" role="status" style={{ marginBottom: '1rem', padding: '1rem' }}>
          <strong>Reservation Confirmed!</strong>
          <p style={{ margin: '0.35rem 0 0' }}>
            {confirmation.spaceName} on <strong>{confirmation.date}</strong> from{' '}
            <strong>{confirmation.startTime}</strong> to <strong>{confirmation.endTime}</strong>.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="form-stack">
        <label className="form-field">
          <span>Select Space</span>
          <select
            className="select"
            value={spaceId}
            onChange={(e) => setSpaceId(Number(e.target.value))}
          >
            {spaces.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>

        <label className="form-field">
          <span>Date</span>
          <input
            type="date"
            className="input"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>

        <div className="time-row">
          <label className="form-field">
            <span>Start Time</span>
            <input
              type="time"
              className="input"
              required
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
            />
          </label>

          <label className="form-field">
            <span>End Time</span>
            <input
              type="time"
              className="input"
              required
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
            />
          </label>
        </div>

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Booking...' : 'Confirm Space Booking'}
        </button>
      </form>
    </div>
  );
}