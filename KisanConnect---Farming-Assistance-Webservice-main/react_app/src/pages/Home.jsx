import React from 'react';
import About from '../components/About';
import './Home.css';

const Home = () => {
  return (
    <div className="home">
      <div className="hero-banner">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1 className="hero-title">Make your life healthier</h1>
          <p className="hero-subtitle">Now directly purchase from farmers & eat organic!</p>
        </div>
      </div>
      <About />
    </div>
  );
};

export default Home;