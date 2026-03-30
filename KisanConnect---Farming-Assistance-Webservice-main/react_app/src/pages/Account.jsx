import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import NotificationBell from '../components/NotificationBell';
import './Account.css';

const Account = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      const token = Cookies.get('token');
      if (!token) {
        navigate('/login');
        return;
      }
      try {
        const response = await axios.get(`${API_BASE_URL}/auth/users/me/`, {
          headers: { 'Authorization': `Token ${token}` }
        });
        setUser(response.data);
      } catch (error) {
        console.error("Failed to fetch user", error);
        try {
            const res = await axios.get(`${API_BASE_URL}/user/`, {
                headers: { 'Authorization': `Token ${token}` }
            });
            if (res.data && res.data.length > 0) {
                 setUser(res.data[0]);
            }
        } catch (err) {
            Cookies.remove('token');
            navigate('/login');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [navigate]);

  const handleLogout = () => {
    Cookies.remove('token');
    navigate('/login');
  };

  if (loading) return <div className="account-page"><div className="container">Loading...</div></div>;

  const role = user?.role?.toLowerCase();
  const isFarmer = role === 'farmer';
  const isCustomer = role === 'customer';

  return (
    <div className="account-page">
      <div className="container">
        <div className="account-header">
          <div className="header-left">
             <h1 className="account-title">My Dashboard</h1>
             <p className="account-subtitle">Welcome back, {user?.name || user?.email}!</p>
          </div>
          
          <div className="header-right">
             <NotificationBell />
             
             <div className="profile-menu-container" onClick={() => setShowProfileMenu(!showProfileMenu)}>
                <div className="profile-avatar">
                   {user?.name ? user.name[0].toUpperCase() : 'U'}
                </div>
                <span className="profile-name">{user?.name || 'User'}</span>
                <span className="dropdown-arrow">▼</span>
                
                {showProfileMenu && (
                   <div className="profile-dropdown">
                      <div className="dropdown-item">Profile</div>
                      <div className="dropdown-item logout" onClick={handleLogout}>Logout</div>
                   </div>
                )}
             </div>
          </div>
        </div>
        
        <div className="dashboard-content">
          
          {/* FARMER DASHBOARD */}
          {isFarmer && (
            <>
              <div className="dashboard-section">
                <h2 className="section-title">🌱 Farm Intelligence</h2>
                <div className="dashboard-grid">
                  <div className="dashboard-card green-card" onClick={() => navigate('/crop-recommendation')}>
                    <div className="card-icon">🌾</div>
                    <h3>Crop Recommendation</h3>
                    <p>AI-powered suggestions for best crops.</p>
                  </div>

                  <div className="dashboard-card green-card" onClick={() => navigate('/fertilizer-recommendation')}>
                    <div className="card-icon">🧪</div>
                    <h3>Fertilizer Recommendation</h3>
                    <p>Optimize crop yield with right fertilizers.</p>
                  </div>

                  <div className="dashboard-card green-card" onClick={() => navigate('/yield-prediction')}>
                    <div className="card-icon">📈</div>
                    <h3>Yield & Disease</h3>
                    <p>Detect diseases and estimate yield.</p>
                  </div>
                </div>
              </div>

              <div className="dashboard-section">
                <h2 className="section-title">🏪 Marketplace Tools</h2>
                <div className="dashboard-grid">
                  <div className="dashboard-card orange-card" onClick={() => navigate('/add-product')}>
                    <div className="card-icon">📦</div>
                    <h3>Sell Your Crops</h3>
                    <p>List your produce on the marketplace.</p>
                  </div>
                  {/* Placeholder for future tools like "My Orders" */}
                </div>
              </div>
            </>
          )}

          {/* CUSTOMER DASHBOARD */}
          {isCustomer && (
            <div className="dashboard-section">
               <h2 className="section-title">🛒 Shopping</h2>
               <div className="dashboard-grid">
                  <div className="dashboard-card highlight" onClick={() => navigate('/marketplace')}>
                    <div className="card-icon">🥦</div>
                    <h3>Marketplace</h3>
                    <p>Buy fresh crops directly from farmers.</p>
                  </div>
               </div>
            </div>
          )}
          
          {/* Fallback */}
          {!isFarmer && !isCustomer && (
             <div className="dashboard-card">
                <h3>Account Status</h3>
                <p>Your account role is undefined.</p>
             </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default Account;
