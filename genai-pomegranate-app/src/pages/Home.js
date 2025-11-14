import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';


function Home() {
  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-background">
          <div className="hero-overlay"></div>
        </div>
        <div className="hero-content">
          <div className="hero-text">
            <h1 className="hero-title">
              <span className="title-main">Pomegranate</span>
              <span className="title-ai">AI</span>
              <span className="title-sub">Assistant</span>
            </h1>
            <p className="hero-description">
              Revolutionizing pomegranate farming with artificial intelligence. 
              Detect diseases early, get expert advice, and maximize your harvest potential.
            </p>
            <div className="hero-buttons">
              <Link to="/disease-detect" className="btn btn-primary">
                <span className="btn-icon">🔍</span>
                Start Detection
              </Link>
              <Link to="/advisory" className="btn btn-secondary">
                <span className="btn-icon">💡</span>
                Get Expert Advice
              </Link>
            </div>
            <div className="hero-stats">
              <div className="stat">
                <div className="stat-number">95%</div>
                <div className="stat-label">Accuracy</div>
              </div>
              <div className="stat">
                <div className="stat-number">24/7</div>
                <div className="stat-label">Support</div>
              </div>
              <div className="stat">
                <div className="stat-number">1000+</div>
                <div className="stat-label">Farmers</div>
              </div>
            </div>
          </div>
          <div className="hero-visual">
            <div className="floating-cards">
              <div className="card card-1">
                <div className="card-image healthy-fruit"></div>
                <div className="card-label">Healthy Fruit</div>
              </div>
              <div className="card card-2">
                <div className="card-image disease-detected"></div>
                <div className="card-label">Disease Detected</div>
              </div>
              <div className="card card-3">
                <div className="card-image treatment-plan"></div>
                <div className="card-label">Treatment Plan</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <div className="section-header">
            <h2>Why Choose Pomegranate AI?</h2>
            <p>Comprehensive solutions for modern pomegranate farming</p>
          </div>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <div className="feature-icon">🤖</div>
              </div>
              <h3>AI-Powered Detection</h3>
              <p>Advanced machine learning algorithms accurately identify diseases from plant images with 95%+ accuracy</p>
              <ul className="feature-list">
                <li>Instant disease identification</li>
                <li>Multiple disease recognition</li>
                <li>Early infection detection</li>
              </ul>
              <Link to="/disease-detect" className="feature-link">
                Try Detection →
              </Link>
            </div>

            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <div className="feature-icon">🌱</div>
              </div>
              <h3>Smart Advisory</h3>
              <p>Personalized farming recommendations based on your specific conditions and crop health</p>
              <ul className="feature-list">
                <li>Custom treatment plans</li>
                <li>Seasonal recommendations</li>
                <li>Preventive measures</li>
              </ul>
              <Link to="/advisory" className="feature-link">
                Get Advice →
              </Link>
            </div>

            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <div className="feature-icon">📊</div>
              </div>
              <h3>Growth Analytics</h3>
              <p>Track your farm's performance with detailed analytics and progress monitoring</p>
              <ul className="feature-list">
                <li>Health progress tracking</li>
                <li>Yield predictions</li>
                <li>Historical data</li>
              </ul>
              <Link to="/profile" className="feature-link">
                View Analytics →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works">
        <div className="container">
          <div className="section-header">
            <h2>How It Works</h2>
            <p>Simple steps to protect your pomegranate farm</p>
          </div>
          <div className="steps-container">
            <div className="step">
              <div className="step-number">1</div>
              <div className="step-content">
                <h3>Upload Image</h3>
                <p>Take a clear photo of your pomegranate plant or fruit</p>
              </div>
            </div>
            <div className="step">
              <div className="step-number">2</div>
              <div className="step-content">
                <h3>AI Analysis</h3>
                <p>Our AI analyzes the image for disease patterns</p>
              </div>
            </div>
            <div className="step">
              <div className="step-number">3</div>
              <div className="step-content">
                <h3>Get Results</h3>
                <p>Receive detailed diagnosis and treatment plan</p>
              </div>
            </div>
            <div className="step">
              <div className="step-number">4</div>
              <div className="step-content">
                <h3>Take Action</h3>
                <p>Implement recommended solutions</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to Protect Your Harvest?</h2>
            <p>Join thousands of farmers using AI to improve their pomegranate yield</p>
            <div className="cta-buttons">
              <Link to="/disease-detect" className="btn btn-large btn-primary">
                Start Free Detection
              </Link>
              <Link to="/advisory" className="btn btn-large btn-outline">
                Learn More
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;