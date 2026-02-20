import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

// Page Imports
import Welcome from './Welcome';
// Placeholders for the next steps
import About from "./About"
import Simulation from './Simulation';

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Welcome />} />
        <Route path="/about" element={<About />} />
        <Route path="/simulation" element={<Simulation />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <div className="bg-[#020617] min-h-screen font-sans overflow-x-hidden selection:bg-amber-500 selection:text-white">
      <Router>
        <AnimatedRoutes />
      </Router>
    </div>
  );
}