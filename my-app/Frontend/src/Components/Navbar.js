import React from "react";
import "../Styles/Navbar.css";
import { NavLink, useLocation } from "react-router-dom";
import Welcome from "./Welcome";

const Navbar = () => {
  const location = useLocation();
  const isWelcomepage = location.pathname=="/";
  return (
    <div className="navbar">
      <div className="logo">Email Co-Pilot</div>

      {!isWelcomepage && (<div className="nav-links">
        <NavLink to="/home" end className={({ isActive }) => isActive ? "active" : ""}>
          Home
        </NavLink>
        <NavLink to="/history" className={({ isActive }) => isActive ? "active" : ""}>
          History
        </NavLink>
        <NavLink to="/account" className={({ isActive }) => isActive ? "active" : ""}>
          Account
        </NavLink>
      </div>
      )}
    </div>
  );
};

export default Navbar;