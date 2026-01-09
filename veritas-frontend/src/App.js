import React from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import MedicalAnalyzer from './features/medical/MedicalAnalyzer';
import ChatWidget from './components/ChatWidget'; // <--- Import

function App() {
  return (
    <div className="app-wrapper">
      <Navbar />

      <main className="main-content">
        <MedicalAnalyzer />
      </main>

      <Footer />

      <ChatWidget /> {/* <--- Add here (outside main-content) */}
    </div>
  );
}

export default App;