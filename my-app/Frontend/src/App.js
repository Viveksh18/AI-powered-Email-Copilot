import React from "react";
import AnimatedBackground from "./Components/AnimatedBackground";
import Home from "./Components/Home";
import Navbar from "./Components/Navbar";
import "./Styles/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Welcome from "./Components/Welcome";
import About from "./Components/About";
import Account from "./Components/Account";
import History from "./Components/History";
import useMailProcessor from "./hooks/useMailProcessor";

const App = () => {

  useMailProcessor();
  return (
    <BrowserRouter>
        <AnimatedBackground />
        <Navbar />
        <Routes>
          <Route path="/" element={<Welcome />} />
          <Route path="/home" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/account" element={<Account />} />
          <Route path="/history" element={<History />} />
        </Routes>
    </BrowserRouter>
  );
};

export default App;
