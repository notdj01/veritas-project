import React from 'react';

const Loader = ({ text }) => {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '40px 0' }}>
            {/* CSS Pulse Animation */}
            <div style={{ position: 'relative', width: '60px', height: '60px' }}>
                <div style={{
                    position: 'absolute', width: '100%', height: '100%',
                    borderRadius: '50%', background: 'var(--primary)',
                    opacity: '0.2', animation: 'ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite'
                }}></div>
                <div style={{
                    position: 'absolute', top: '15px', left: '15px',
                    width: '30px', height: '30px', borderRadius: '50%',
                    background: 'var(--primary)'
                }}></div>
            </div>

            <p style={{ marginTop: '16px', color: '#64748b', fontWeight: '500' }}>
                {text || "AI Agents are analyzing..."}
            </p>

            <style>{`
        @keyframes ping {
            75%, 100% { transform: scale(2); opacity: 0; }
        }
      `}</style>
        </div>
    );
};

export default Loader;