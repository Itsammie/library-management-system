import { useCallback, useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function AdminBorrowRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/borrow-requests`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to load borrow requests.');
      setRequests(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleStatusUpdate = async (id, status) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/borrow-requests/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update status.');
      setRequests((prev) => prev.map((item) => (item.id === id ? data : item)));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section>
      <div className="page-header">
        <h1>Manage Borrow Requests</h1>
        <p>Approve, reject, or mark borrowed books as returned (late fines calculate automatically).</p>
      </div>

      {error && (
        <div className="state-box state-error" role="alert" style={{ marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div className="state-box">Loading borrow requests...</div>
      ) : requests.length === 0 ? (
        <div className="state-box">No borrow requests found.</div>
      ) : (
        <div className="book-grid">
          {requests.map((req) => (
            <div key={req.id} className="book-card">
              <div>
                <span className="genre-tag">{req.status}</span>
                <h2 className="book-title">{req.book?.title}</h2>
                <p className="book-author">
                  Patron: {req.user?.name} ({req.user?.email})
                </p>
                <p style={{ fontSize: '0.88rem', margin: '0.25rem 0' }}>
                  Due: <strong>{new Date(req.dueDate).toLocaleDateString()}</strong>
                </p>
                <p style={{ fontSize: '0.88rem', margin: '0.25rem 0' }}>
                  Fine Amount: <strong>${Number(req.fineAmount || 0).toFixed(2)}</strong>
                </p>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.85rem' }}>
                {req.status === 'PENDING' && (
                  <>
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ marginTop: 0 }}
                      onClick={() => handleStatusUpdate(req.id, 'APPROVED')}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="btn"
                      onClick={() => handleStatusUpdate(req.id, 'REJECTED')}
                    >
                      Reject
                    </button>
                  </>
                )}
                {req.status === 'APPROVED' && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ marginTop: 0 }}
                    onClick={() => handleStatusUpdate(req.id, 'RETURNED')}
                  >
                    Mark Returned
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}