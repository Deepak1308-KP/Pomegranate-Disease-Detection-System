import React, { useState, useEffect } from 'react';
import { uploadsAPI } from '../api/uploads';
import './UploadHistory.css';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

function UploadHistory() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  useEffect(() => {
    loadHistory();
  }, [page]);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const data = await uploadsAPI.getHistory(page, 20);
      setImages(data.images);
      setPagination(data.pagination);
    } catch (error) {
      console.error('Error loading history:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      verified: { className: 'status-verified', text: '✅ Verified' },
      rejected: { className: 'status-rejected', text: '❌ Rejected' },
      needs_review: { className: 'status-review', text: '⏳ Needs Review' }
    };
    return badges[status] || badges.needs_review;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  if (loading) {
    return (
      <div className="upload-history">
        <div className="loading">Loading history...</div>
      </div>
    );
  }

  return (
    <div className="upload-history">
      <div className="history-container">
        <h1>📸 Upload History</h1>

        {images.length === 0 ? (
          <div className="empty-state">
            <p>No uploads yet. Start by uploading a pomegranate image!</p>
          </div>
        ) : (
          <>
            <div className="images-grid">
              {images.map((image) => {
                const statusBadge = getStatusBadge(image.status);
                return (
                  <div key={image.id} className="image-card">
                    <div className="image-preview">
                      <img 
                        src={`${API_BASE_URL}${image.filePath}`} 
                        alt={image.originalName}
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/300x200?text=Image+Not+Found';
                        }}
                      />
                    </div>
                    <div className="image-info">
                      <div className="image-header">
                        <span className={`status-badge ${statusBadge.className}`}>
                          {statusBadge.text}
                        </span>
                        <span className="confidence">
                          {image.frontendClassification?.confidence || 0}%
                        </span>
                      </div>
                      <p className="image-name">{image.originalName}</p>
                      <p className="image-date">{formatDate(image.uploadedAt)}</p>
                      
                      {image.diseaseDetection?.detected && (
                        <div className="disease-info">
                          <strong>Disease:</strong> {image.diseaseDetection.disease}
                          <br />
                          <strong>Severity:</strong> {image.diseaseDetection.severity}
                        </div>
                      )}

                      {image.backendVerification && (
                        <div className="backend-verification">
                          <strong>Backend:</strong> {image.backendVerification.verified ? '✅' : '❌'}
                          ({image.backendVerification.confidence}%)
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {pagination.pages > 1 && (
              <div className="pagination">
                <button 
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  Previous
                </button>
                <span>Page {page} of {pagination.pages}</span>
                <button 
                  onClick={() => setPage(p => Math.min(pagination.pages, p + 1))}
                  disabled={page === pagination.pages}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default UploadHistory;

