import React from 'react';
import './AuthCard.css';

const AuthCard = ({ title, subtitle, children }) => {
  return (
    <div className="auth-card">
      <div className="auth-card-content">
        <h2 className="auth-title">{title}</h2>
        {subtitle && <p className="auth-subtitle">{subtitle}</p>}
        {children}
      </div>
    </div>
  );
};

export default AuthCard;