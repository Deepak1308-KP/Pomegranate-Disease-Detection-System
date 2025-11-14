import React, { useState, useEffect } from 'react';
import { adminAPI } from '../api/admin';
import './AdminDashboard.css';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recentUploads, setRecentUploads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const data = await adminAPI.getStats();
      setStats(data.stats);
      setRecentUploads(data.recentUploads);
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (imageId, status) => {
    try {
      await adminAPI.updateReview(imageId, status, 'Updated by admin');
      loadStats(); // Reload data
    } catch (err) {
      alert('Failed to update status');
      console.error(err);
    }
  };

  const handleDelete = async (imageId) => {
    if (!window.confirm('Are you sure you want to delete this image?')) {
      return;
    }

    try {
      await adminAPI.deleteImage(imageId);
      loadStats(); // Reload data
    } catch (err) {
      alert('Failed to delete image');
      console.error(err);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      verified: { className: 'status-verified', text: 'Verified' },
      rejected: { className: 'status-rejected', text: 'Rejected' },
      needs_review: { className: 'status-review', text: 'Needs Review' }
    };
    return badges[status] || badges.needs_review;
  };

  if (loading) {
    return (
      <div className="admin-dashboard">
        <div className="loading">Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-dashboard">
        <div className="error">{error}</div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="dashboard-container">
        <h1>👨‍💼 Admin Dashboard</h1>

        {stats && (
          <div className="stats-grid">
            <div className="stat-card">
              <h3>Total Images</h3>
              <p className="stat-value">{stats.totalImages}</p>
            </div>
            <div className="stat-card verified">
              <h3>Verified</h3>
              <p className="stat-value">{stats.verifiedImages}</p>
            </div>
            <div className="stat-card rejected">
              <h3>Rejected</h3>
              <p className="stat-value">{stats.rejectedImages}</p>
            </div>
            <div className="stat-card review">
              <h3>Needs Review</h3>
              <p className="stat-value">{stats.needsReviewImages}</p>
            </div>
            <div className="stat-card disease">
              <h3>Disease Detected</h3>
              <p className="stat-value">{stats.diseaseDetectedCount}</p>
            </div>
            <div className="stat-card rate">
              <h3>Verification Rate</h3>
              <p className="stat-value">{stats.verificationRate}%</p>
            </div>
          </div>
        )}

        <div className="recent-uploads">
          <h2>Recent Uploads (Last 20)</h2>
          <div className="uploads-table">
            <table>
              <thead>
                <tr>
                  <th>Image</th>
                  <th>User</th>
                  <th>Status</th>
                  <th>Confidence</th>
                  <th>Disease</th>
                  <th>Uploaded</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentUploads.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="empty">No uploads yet</td>
                  </tr>
                ) : (
                  recentUploads.map((upload) => {
                    const statusBadge = getStatusBadge(upload.status);
                    return (
                      <tr key={upload.id}>
                        <td>
                          <img 
                            src={`${API_BASE_URL}${upload.filePath}`}
                            alt={upload.originalName}
                            className="thumbnail"
                            onError={(e) => {
                              e.target.src = 'https://via.placeholder.com/50x50?text=Image';
                            }}
                          />
                        </td>
                        <td>
                          <div className="user-info">
                            <strong>{upload.userName}</strong>
                            <span>{upload.userEmail}</span>
                          </div>
                        </td>
                        <td>
                          <span className={`status-badge ${statusBadge.className}`}>
                            {statusBadge.text}
                          </span>
                        </td>
                        <td>{upload.frontendClassification?.confidence || 0}%</td>
                        <td>
                          {upload.diseaseDetection?.detected ? (
                            <>
                              {upload.diseaseDetection.disease}
                              <br />
                              <small>{upload.diseaseDetection.severity}</small>
                            </>
                          ) : (
                            '-'
                          )}
                        </td>
                        <td>{new Date(upload.uploadedAt).toLocaleString()}</td>
                        <td>
                          <div className="actions">
                            <select
                              value={upload.status}
                              onChange={(e) => handleUpdateStatus(upload.id, e.target.value)}
                            >
                              <option value="verified">Verified</option>
                              <option value="rejected">Rejected</option>
                              <option value="needs_review">Needs Review</option>
                            </select>
                            <button
                              onClick={() => handleDelete(upload.id)}
                              className="delete-btn"
                            >
                              🗑️
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;

