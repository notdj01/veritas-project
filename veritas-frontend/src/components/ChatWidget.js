import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot } from 'lucide-react';
import api from '../services/api'; // Ensure this points to your api helper

const ChatWidget = ({ contextData }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'bot', text: "Hello! I have reviewed the current scan. How can I assist?" }
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const toggleChat = () => setIsOpen(!isOpen);

    // Auto-scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim()) return;
        const userMsg = input;

        // UI Update
        setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
        setInput("");
        setLoading(true);

        // 2. Format the Context String
        // We package the entire diagnosis into a string for the AI to read
        let medicalContext = "No scan loaded.";
        if (contextData) {
            medicalContext = `
        Diagnosis: ${contextData.diagnosis || "Pending"}
        Confidence: ${contextData.confidence ? (contextData.confidence * 100) + "%" : "N/A"}
        Skeptic Argument: ${contextData.skeptic_rebuttal || "None"}
        Final Verdict: ${contextData.final_verdict || "None"}
      `;
        }

        try {
            // 3. Send Message + Context
            const response = await api.post('/chat', {
                message: userMsg,
                context: medicalContext
            });

            setMessages(prev => [...prev, { role: 'bot', text: response.data.reply }]);
        } catch (error) {
            setMessages(prev => [...prev, { role: 'bot', text: "Connection error." }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ position: 'fixed', bottom: '30px', right: '30px', zIndex: 1000, fontFamily: 'Inter, sans-serif' }}>

            {/* 1. The Chat Window (Only visible when open) */}
            {isOpen && (
                <div className="glass-card" style={{
                    width: '350px',
                    height: '500px',
                    marginBottom: '20px',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                    animation: 'slideUp 0.3s ease-out',
                    boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
                    border: '1px solid var(--glass-border)'
                }}>
                    {/* Header */}
                    <div style={{ padding: '16px', background: 'rgba(59, 130, 246, 0.2)', borderBottom: '1px solid var(--glass-border)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ background: 'var(--primary)', padding: '6px', borderRadius: '50%', display: 'flex' }}><Bot size={18} color="white" /></div>
                        <h4 style={{ margin: 0, color: 'white' }}>Veritas Copilot</h4>
                    </div>

                    {/* Messages Area */}
                    <div style={{ flex: 1, padding: '16px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {messages.map((msg, idx) => (
                            <div key={idx} style={{ alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '85%' }}>
                                <div style={{
                                    padding: '10px 14px',
                                    borderRadius: '12px',
                                    fontSize: '0.9rem',
                                    lineHeight: '1.4',
                                    background: msg.role === 'user' ? 'var(--primary)' : 'rgba(255,255,255,0.1)',
                                    color: 'white',
                                    borderBottomRightRadius: msg.role === 'user' ? '2px' : '12px',
                                    borderBottomLeftRadius: msg.role === 'bot' ? '2px' : '12px'
                                }}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                        {loading && <div style={{ alignSelf: 'flex-start', color: '#94a3b8', fontSize: '0.8rem', marginLeft: '10px' }}>Typing...</div>}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div style={{ padding: '16px', borderTop: '1px solid var(--glass-border)', display: 'flex', gap: '8px' }}>
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                            placeholder="Describe your symptoms..."
                            style={{
                                flex: 1, padding: '10px', borderRadius: '8px', border: 'none', outline: 'none',
                                background: 'rgba(0,0,0,0.3)', color: 'white'
                            }}
                        />
                        <button onClick={handleSend} style={{ background: 'var(--primary)', border: 'none', borderRadius: '8px', padding: '0 12px', cursor: 'pointer', color: 'white' }}>
                            <Send size={18} />
                        </button>
                    </div>
                </div>
            )}

            {/* 2. The Floating Button (FAB) */}
            <button
                onClick={toggleChat}
                style={{
                    width: '60px', height: '60px',
                    borderRadius: '50%',
                    background: 'var(--primary)',
                    border: 'none',
                    boxShadow: '0 4px 20px rgba(59, 130, 246, 0.6)',
                    cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'transform 0.2s'
                }}
                onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
            >
                {isOpen ? <X size={28} color="white" /> : <MessageCircle size={28} color="white" />}
            </button>

            {/* Animation Style */}
            <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
        </div>
    );
};

export default ChatWidget;