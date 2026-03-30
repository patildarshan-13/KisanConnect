// src/components/Navbar.jsx
import React, { useEffect, useState } from "react";
import {
  AppBar,
  Toolbar,
  Box,
  Typography,
  Button,
} from "@mui/material";
import { NavLink, useLocation, useNavigate } from "react-router-dom";

const ACCENT = "#2E7D32";

const Navbar = ({ isAuth }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const [scrolled, setScrolled] = useState(false);

  const isHomePage = location.pathname === "/";

  // ✅ Shadow on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // ✅ Active style
  const linkSx = ({ isActive }) => ({
    position: "relative",
    fontWeight: 800,
    textTransform: "none",
    color: isActive ? ACCENT : "rgba(0,0,0,0.75)",
    px: 1.3,
    borderRadius: 2,
    transition: "all 200ms ease",
    "&:hover": {
      bgcolor: "rgba(46,125,50,0.08)",
      color: ACCENT,
      transform: "translateY(-1px)",
    },
    "&:after": {
      content: '""',
      position: "absolute",
      left: "18%",
      bottom: 4,
      width: isActive ? "64%" : "0%",
      height: 3,
      borderRadius: 999,
      bgcolor: ACCENT,
      transition: "width 240ms ease",
    },
    "&:hover:after": { width: "64%" },
  });

  // ✅ IMPORTANT: If user is logged in → Navbar should not show at all
  if (isAuth) return null;

  // ✅ Navbar only for Home page when NOT logged in
  if (!isHomePage) return null;

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: "#fff",
        color: "#111",
        height: 64,
        justifyContent: "center",
        borderBottom: "1px solid rgba(0,0,0,0.06)",
        boxShadow: scrolled
          ? "0 10px 25px rgba(0,0,0,0.08)"
          : "0 2px 10px rgba(0,0,0,0.05)",
        transition: "box-shadow 250ms ease",
      }}
    >
      <Toolbar sx={{ minHeight: 64 }}>
        {/* ✅ Left: KisanConnect */}
        <Typography
          onClick={() => navigate("/")}
          sx={{
            fontWeight: 1000,
            letterSpacing: 0.3,
            fontSize: 20,
            cursor: "pointer",
            userSelect: "none",
          }}
        >
          <span style={{ color: ACCENT }}>Kisan</span>
          <span style={{ color: "#111" }}>Connect</span>
        </Typography>

        <Box sx={{ flex: 1 }} />

        {/* ✅ Right: Home About Login */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.6 }}>
          <Button component={NavLink} to="/" sx={linkSx}>
            Home
          </Button>

          <Button component={NavLink} to="/about" sx={linkSx}>
            About
          </Button>

          <Button
            variant="outlined"
            onClick={() => navigate("/login")}
            sx={{
              borderRadius: 999,
              textTransform: "none",
              fontWeight: 900,
              borderColor: "rgba(46,125,50,0.35)",
              color: ACCENT,
              px: 2.2,
              ml: 0.8,
              "&:hover": {
                borderColor: ACCENT,
                bgcolor: "rgba(46,125,50,0.08)",
              },
            }}
          >
            Login
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
