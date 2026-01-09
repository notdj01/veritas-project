import React from 'react';
import { Activity, LayoutDashboard, FileClock, Settings, UserCircle } from 'lucide-react';

const Navbar = () => {
    return (
        <nav className="navbar">
            <div className="nav-brand">
                <div className="brand-logo">
                    <Activity size={24} color="white" />
                </div>
                <span className="brand-text">Veritas <span style={{ fontWeight: 300 }}>AI</span></span>
            </div>

            <div className="nav-links">
                <a href="#" className="nav-item active">
                    <LayoutDashboard size={18} />
                    <span>Analyzer</span>
                </a>
                <a href="#" className="nav-item">
                    <FileClock size={18} />
                    <span>Patient History</span>
                </a>
                <a href="#" className="nav-item">
                    <Settings size={18} />
                    <span>Settings</span>
                </a>
            </div>

            <div className="nav-profile">
                <span className="doctor-name">Dr. A. Sharma</span>
                <UserCircle size={28} className="profile-icon" />
            </div>
        </nav>
    );
};

export default Navbar;