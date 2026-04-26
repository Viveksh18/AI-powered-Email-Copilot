import React from "react";
import { useNavigate } from "react-router-dom";
import { FaEnvelope, FaPaperPlane, FaBolt } from "react-icons/fa";
import "../Styles/Welcome.css";

const Welcome = () => {
  const navigate = useNavigate();

  return (
    <div className="welcome-page">
      <div className="overlay"></div>

      {/* Floating Icons */}
      <FaEnvelope className="bg-icon icon1" />
      <FaPaperPlane className="bg-icon icon2" />
      <FaEnvelope className="bg-icon icon3" />
      <FaPaperPlane className="bg-icon icon4" />
      <FaEnvelope className="bg-icon icon5" />
      <FaEnvelope className="bg-icon icon6" />
      <FaPaperPlane className="bg-icon icon7" />
      <FaEnvelope className="bg-icon icon8" />
      <FaPaperPlane className="bg-icon icon9" />
      <FaEnvelope className="bg-icon icon10" />

      <div className="welcome-content">
        <p className="tagline">Smart • Fast • Professional</p>
        <h1 className="welcome-title">
          Welcome to <span>Email Co-Pilot</span>
        </h1>
        <p className="welcome-text">
          Generate professional email replies instantly with AI. Save time,
          improve communication, and respond smarter.
        </p>

        <div className="welcome-buttons">
          <button
            onClick={() => navigate("/home")}
            className="welcome-btn primary-btn"
          >
            Get Started
          </button>
          <button
            onClick={() => navigate("/about")}
            className="welcome-btn secondary-btn"
          >
            Learn More
          </button>
        </div>
      </div>
    </div>
  );
};

export default Welcome;
