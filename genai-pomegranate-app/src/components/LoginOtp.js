import React, { useState } from 'react';
import './LoginOtp.css';

function LoginOtp({ onLogin }) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('phone'); // 'phone' or 'otp'
  const [isLoading, setIsLoading] = useState(false);

  const handlePhoneSubmit = (e) => {
    e.preventDefault();
    if (phoneNumber.trim() && phoneNumber.length >= 10) {
      setIsLoading(true);
      // Simulate OTP sending
      setTimeout(() => {
        setIsLoading(false);
        setStep('otp');
        alert(`OTP sent to ${phoneNumber}. Use 123456 for demo.`);
      }, 1500);
    } else {
      alert('Please enter a valid phone number');
    }
  };

  const handleOtpSubmit = (e) => {
    e.preventDefault();
    if (otp === '123456' || otp.length === 6) {
      setIsLoading(true);
      // Simulate OTP verification
      setTimeout(() => {
        setIsLoading(false);
        onLogin({
          phone: phoneNumber,
          name: 'User',
          email: `${phoneNumber}@example.com`
        });
      }, 1000);
    } else {
      alert('Invalid OTP. Use 123456 for demo.');
    }
  };

  const handleBack = () => {
    setStep('phone');
    setOtp('');
  };

  return (
    <div className="login-otp">
      <div className="login-card">
        <h2>Login with OTP</h2>
        
        {step === 'phone' ? (
          <form onSubmit={handlePhoneSubmit} className="login-form">
            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="Enter your phone number"
                required
                disabled={isLoading}
              />
            </div>
            <button 
              type="submit" 
              className="submit-button"
              disabled={isLoading}
            >
              {isLoading ? 'Sending OTP...' : 'Send OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleOtpSubmit} className="login-form">
            <div className="form-group">
              <label htmlFor="otp">Enter OTP</label>
              <input
                id="otp"
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="Enter 6-digit OTP"
                maxLength="6"
                required
                disabled={isLoading}
              />
              <p className="otp-hint">OTP sent to {phoneNumber}</p>
              <p className="demo-hint">Demo OTP: 123456</p>
            </div>
            <div className="button-group">
              <button 
                type="button" 
                className="back-button"
                onClick={handleBack}
                disabled={isLoading}
              >
                Back
              </button>
              <button 
                type="submit" 
                className="submit-button"
                disabled={isLoading}
              >
                {isLoading ? 'Verifying...' : 'Verify OTP'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default LoginOtp;

