import { useState } from 'react';

const LIBRARY_SPACES = [
  { id: 'quiet-pod-1', name: 'Quiet Study Pod 1 (1 Person)' },
  { id: 'quiet-pod-2', name: 'Quiet Study Pod 2 (1 Person)' },
  { id: 'collab-room-a', name: 'Collaborative Room A (Up to 6 People)' },
  { id: 'collab-room-b', name: 'Collaborative Room B (Up to 8 People)' },
  { id: 'media-lab', name: 'Digital Media & Research Lab' },
];

export default function SpaceBookingPage() {
  const [space, setSpace] = useState(LIBRARY_SPACES[0].id);
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('11:00');
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  const handleSubmit = (e) => {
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

    const selectedSpace = LIBRARY_SPACES.find((s) => s.id === space);
    setConfirmation({
      spaceName: selectedSpace ? selectedSpace.name : space,
      date,
      startTime,
      endTime,
    });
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
            value={space}
            onChange={(e) => setSpace(e.target.value)}
          >
            {LIBRARY_SPACES.map((item) => (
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

        <button type="submit" className="btn btn-primary">
          Confirm Space Booking
        </button>
      </form>
    </div>
  );
}