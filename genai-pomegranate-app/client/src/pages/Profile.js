import React, { useState } from 'react';
import LoginOtp from '../components/LoginOtp';
import './Profile.css';

function Profile() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userData, setUserData] = useState({
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+1234567890',
    location: 'California, USA',
    farmSize: '10 acres',
    joinDate: 'January 2024'
  });

  const handleLogin = (userInfo) => {
    setIsLoggedIn(true);
    if (userInfo) {
      setUserData(prev => ({ ...prev, ...userInfo }));
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
  };

  if (!isLoggedIn) {
    return (
      <div className="profile">
        <div className="profile-container">
          <h1>Profile</h1>
          <p className="page-description">Please login to view your profile</p>
          <LoginOtp onLogin={handleLogin} />
        </div>
      </div>
    );
  }

  return (
    <div className="profile">
      <div className="profile-container">
        <h1>My Profile</h1>
        
        <div className="profile-content">
          <div className="profile-header">
            <div className="profile-avatar">
              {userData.name.charAt(0)}
            </div>
            <h2>{userData.name}</h2>
            <button className="logout-button" onClick={handleLogout}>
              Logout
            </button>
          </div>

          <div className="profile-details">
            <div className="detail-section">
              <h3>Personal Information</h3>
              <div className="detail-item">
                <strong>Email:</strong> {userData.email}
              </div>
              <div className="detail-item">
                <strong>Phone:</strong> {userData.phone}
              </div>
              <div className="detail-item">
                <strong>Location:</strong> {userData.location}
              </div>
            </div>

            <div className="detail-section">
              <h3>Farm Information</h3>
              <div className="detail-item">
                <strong>Farm Size:</strong> {userData.farmSize}
              </div>
              <div className="detail-item">
                <strong>Member Since:</strong> {userData.joinDate}
              </div>
            </div>

            <div className="detail-section">
              <h3>Activity History</h3>
              <div className="activity-list">
                <div className="activity-item">
                  <span className="activity-date">Today</span>
                  <span className="activity-text">Viewed disease detection results</span>
                </div>
                <div className="activity-item">
                  <span className="activity-date">Yesterday</span>
                  <span className="activity-text">Requested farming advisory</span>
                </div>
                <div className="activity-item">
                  <span className="activity-date">2 days ago</span>
                  <span className="activity-text">Uploaded plant images</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;


