// src/App.jsx
import React from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import Cookies from "js-cookie";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import KYC from "./pages/KYC";
import Account from "./pages/Account";
import CropRecommendation from "./pages/CropRecommendation";
import FertilizerRecommendation from "./pages/FertilizerRecommendation";
import YieldPrediction from "./pages/YieldPrediction";
import AddProduct from "./pages/AddProduct";
import Marketplace from "./pages/Marketplace";
import Chatbot from "./pages/Chatbot";

import Navbar from "./components/Navbar";
import About from "./components/About";
import "./App.css";

const PrivateRoute = ({ isAuth, children }) => {
  if (!isAuth) return <Navigate to="/login" replace />;
  return children;
};

function App() {
  const location = useLocation();
  const token = Cookies.get("token");
  const isAuth = !!token;

  // ✅ Navbar ONLY on Home page
  const showNavbar = location.pathname === "/";

  return (
    <div className="App">
      {/* ✅ Only show navbar on '/' */}
      {showNavbar && <Navbar isAuth={isAuth} />}

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />

          <Route
            path="/login"
            element={!isAuth ? <Login /> : <Navigate to="/account" replace />}
          />
          <Route
            path="/register"
            element={!isAuth ? <Register /> : <Navigate to="/account" replace />}
          />
          <Route path="/kyc" element={<KYC />} />

          <Route
            path="/account"
            element={
              <PrivateRoute isAuth={isAuth}>
                <Account />
              </PrivateRoute>
            }
          />
          <Route
            path="/chatbot"
            element={
              <PrivateRoute isAuth={isAuth}>
                <Chatbot />
              </PrivateRoute>
            }
          />

          <Route
            path="/crop-recommendation"
            element={
              <PrivateRoute isAuth={isAuth}>
                <CropRecommendation />
              </PrivateRoute>
            }
          />
          <Route
            path="/fertilizer-recommendation"
            element={
              <PrivateRoute isAuth={isAuth}>
                <FertilizerRecommendation />
              </PrivateRoute>
            }
          />
          <Route
            path="/yield-prediction"
            element={
              <PrivateRoute isAuth={isAuth}>
                <YieldPrediction />
              </PrivateRoute>
            }
          />
          <Route
            path="/add-product"
            element={
              <PrivateRoute isAuth={isAuth}>
                <AddProduct />
              </PrivateRoute>
            }
          />
          <Route path="/marketplace" element={<Marketplace />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
