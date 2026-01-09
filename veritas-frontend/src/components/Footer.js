import React from 'react';
import { ShieldCheck, Cloud } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="app-footer">
            <div className="footer-content">
                <div className="footer-left">
                    <p>&copy; 2026 Veritas Medical Systems. All rights reserved.</p>
                    <div className="compliance-badges">
                        <span className="badge-pill"><ShieldCheck size={14} /> HIPAA Compliant</span>
                        <span className="badge-pill"><Cloud size={14} /> Azure Secured</span>
                    </div>
                </div>
                <div className="footer-right">
                    <p>Powered by <strong>Microsoft Azure OpenAI</strong> & <strong>Spring Boot</strong></p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;