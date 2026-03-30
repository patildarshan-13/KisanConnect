import React from 'react';
import './About.css';

const About = () => {
  return (
    <section className="about-section">
      <div className="container">
        <div className="about-content">
          <h2 className="about-title">About US!</h2>
          <div className="divider"></div>
          <p className="about-description">
            Welcome to KisanConnect. We are providing Fertilizer Recommendation and direct reach to the farmers.
          </p>
        </div>
      </div>
    </section>
  );
};

export default About;