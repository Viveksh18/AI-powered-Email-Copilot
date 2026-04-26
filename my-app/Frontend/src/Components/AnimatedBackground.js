import React from "react";
import { FaEnvelope, FaPaperPlane } from "react-icons/fa";
import "../Styles/AnimatedBackground.css";

const AnimatedBackground = () => {
  return (
    <div className="animated-bg">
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
    </div>
  );
};

export default AnimatedBackground;