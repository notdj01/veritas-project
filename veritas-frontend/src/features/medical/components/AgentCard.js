import React from 'react';
import { AlertTriangle, BrainCircuit, BookOpen } from 'lucide-react';

const AgentCard = ({ type, title, content, confidence }) => {
    const isSkeptic = type === 'skeptic';
    const Icon = isSkeptic ? AlertTriangle : BrainCircuit;
    // Define theme colors based on type
    const themeColor = isSkeptic ? 'var(--warning)' : 'var(--success)';
    const headerBg = isSkeptic ? 'rgba(245, 158, 11, 0.1)' : 'rgba(16, 185, 129, 0.1)';

    return (
        <div className="glass-card" style={{ borderTop: `4px solid ${themeColor}` }}>
            <div className="card-header" style={{ background: headerBg, borderBottom: '1px solid var(--glass-border)' }}>
                <div className="agent-identity">
                    <div className="agent-icon-box" style={{ background: themeColor, color: 'white' }}>
                        <Icon size={24} />
                    </div>
                    <div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--text-bright)' }}>{title}</h3>
                    </div>
                </div>
            </div>

            <div className="card-body">
                {!isSkeptic && confidence && (
                    <div style={{ marginBottom: '20px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-dim)' }}>
                            <span>Confidence Score</span><span>{(confidence * 100).toFixed(1)}%</span>
                        </div>
                        <div style={{ height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                            <div style={{ width: `${confidence * 100}%`, height: '100%', background: themeColor, borderRadius: '4px' }}></div>
                        </div>
                    </div>
                )}
                <p style={{ fontSize: '1rem', lineHeight: '1.6', color: 'var(--text-bright)' }}>{content}</p>
                {isSkeptic && (
                    <div className="citation-box" style={{ marginTop: '20px', padding: '12px', background: 'rgba(0,0,0,0.2)', borderRadius: '8px', fontSize: '0.85rem', color: 'var(--text-dim)', display: 'flex', gap: '8px', border: '1px solid var(--glass-border)' }}>
                        <BookOpen size={16} color={themeColor} /><span>Cross-referenced against adversarial patterns.</span>
                    </div>
                )}
            </div>
        </div>
    );
};
export default AgentCard;