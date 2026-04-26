import React, { useEffect, useRef } from "react";
import {
  FaEnvelopeOpenText,
  FaShieldAlt,
  FaTrashAlt,
  FaPenNib,
  FaPaperPlane,
  FaBrain,
} from "react-icons/fa";
import "../Styles/About.css";

const About = () => {
  const sectionsRef = useRef([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("show");
          }
        });
      },
      { threshold: 0.2 }
    );

    sectionsRef.current.forEach((section) => {
      if (section) observer.observe(section);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div className="about-page">
      {/* Hero Section */}
      <div className="about-hero">
        <h1>About Email Co-pilot</h1>
        <p>
          Email Reply AI is an intelligent assistant that helps users read,
          analyze, classify, and draft professional email replies with the
          power of <span>LangChain</span>, <span>LangGraph</span>, and{" "}
          <span>Groq LLM</span>.
        </p>
      </div>

      {/* Technology */}
      <div
        className="about-card hidden"
        ref={(el) => (sectionsRef.current[0] = el)}
      >
        <div className="about-icon">
          <FaBrain />
        </div>
        <h2>Our Technology</h2>
        <p>
          Our system is built using <strong>LangChain</strong> for structured AI
          pipelines, <strong>LangGraph</strong> for workflow orchestration, and{" "}
          <strong>Groq LLM</strong> for fast and efficient response generation.
          MongoDB is used to store email history and user data, while React
          provides a fast and responsive user interface.
        </p>
      </div>

      {/* Workflow */}
      <div
        className="about-card hidden"
        ref={(el) => (sectionsRef.current[1] = el)}
      >
        <h2>How It Works</h2>

        <div className="workflow-line">
          Read Mail → Analyze → Spam Detection → Generate Reply → User Approval → Send
        </div>

        <div className="workflow">
          <div className="workflow-step">
            <FaEnvelopeOpenText className="workflow-icon" />
            <h3>1. Read Mail</h3>
            <p>The system reads incoming email and understands context and tone.</p>
          </div>

          <div className="workflow-step">
            <FaShieldAlt className="workflow-icon" />
            <h3>2. Check Mail</h3>
            <p>The AI analyzes whether the email is spam, normal, or important.</p>
          </div>

          <div className="workflow-step">
            <FaTrashAlt className="workflow-icon" />
            <h3>3. Spam Detection</h3>
            <p>If spam is detected, the email is ignored or deleted.</p>
          </div>

          <div className="workflow-step">
            <FaPenNib className="workflow-icon" />
            <h3>4. Write Reply</h3>
            <p>The AI generates a professional reply for valid emails.</p>
          </div>

          <div className="workflow-step">
            <FaPaperPlane className="workflow-icon" />
            <h3>5. Final Send</h3>
            <p>The system waits for your approval before sending important emails.</p>
          </div>
        </div>
      </div>

      {/* Why This Matters */}
      <div
        className="about-card hidden"
        ref={(el) => (sectionsRef.current[2] = el)}
      >
        <h2>Why This Matters</h2>
        <p>
          Email Reply AI saves time, improves response quality, reduces manual
          effort, and gives users full control before sending important emails.
          It combines automation with human approval for a safer and smarter
          email experience.
        </p>
      </div>

      <div
        className="about-card hidden"
        ref={(el) => (sectionsRef.current[3] = el)}
      >
        <h2>Technology Stack</h2>

        <div className="tech-stack">
          <div className="tech-item">
            <h3>Frontend</h3>
            <p>React.js</p>
          </div>

          <div className="tech-item">
            <h3>Backend</h3>
            <p>LangChain + LangGraph</p>
          </div>

          <div className="tech-item">
            <h3>LLM</h3>
            <p>Groq API</p>
          </div>

          <div className="tech-item">
            <h3>Database</h3>
            <p>MongoDB</p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="footer">
        <p>Email Co-pilot © 2026</p>
        <p>Built by Vivek Sharma</p>
        <p className="footer-note">
          AI can make mistakes. Please review important emails before sending.
        </p>
      </footer>
    </div>
  );
};

export default About;