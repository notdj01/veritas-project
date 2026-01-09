import React, { useState } from 'react';
import { useDebate } from '../../hooks/useDebate';
import AgentCard from './components/AgentCard';
import Loader from '../../components/Loader';
import { UploadCloud, Activity, ScanLine, User, FileText, Globe, Sparkles } from 'lucide-react';
import { translateText } from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import ChatWidget from '../../components/ChatWidget';

const MedicalAnalyzer = () => {
    const [file, setFile] = useState(null);
    const [patientDetails, setPatientDetails] = useState({ age: '', symptoms: '' });
    const { loading, result, error, startAnalysis } = useDebate();
    const [language, setLanguage] = useState('en');
    const [translatedResult, setTranslatedResult] = useState(null);

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) setFile(e.target.files[0]);
    };

    const handleAnalyzeClick = () => {
        if (file) startAnalysis(file, patientDetails.age, patientDetails.symptoms);
    };

    const handleTranslate = async (langCode) => {
        setLanguage(langCode);
        if (langCode === 'en') {
            setTranslatedResult(null);
            return;
        }

        if (!result) return;

        try {
            // SAFEGUARD: Ensure we don't send undefined/null values
            const diagText = result.diagnosis || "No diagnosis available.";
            const skepticText = result.skeptic_rebuttal || "No rebuttal available.";
            const verdictText = result.final_verdict || "No verdict available.";

            const [diag, skeptic, verdict] = await Promise.all([
                translateText(diagText, langCode),
                translateText(skepticText, langCode),
                translateText(verdictText, langCode)
            ]);

            setTranslatedResult({
                ...result,
                diagnosis: diag.data.translated_text,
                skeptic_rebuttal: skeptic.data.translated_text,
                final_verdict: verdict.data.translated_text
            });
        } catch (err) {
            console.error("Translation failed", err);
        }
    };

    const displayResult = translatedResult || result;

    // Animation variants for staggered entrance
    const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.15 } } };
    const itemVariants = { hidden: { y: 20, opacity: 0 }, visible: { y: 0, opacity: 1 } };

    return (
        // 2. The New Split Layout Structure
        <div className="analyzer-layout">

            {/* LEFT COLUMN: INPUTS */}
            <motion.div initial={{ x: -50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.5 }}>
                <div style={{ marginBottom: '32px' }}>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Sparkles color="var(--accent)" /> New Session
                    </h2>
                    <p style={{ color: 'var(--text-dim)' }}>Initialize multi-agent diagnostic protocol.</p>
                </div>

                <div className="glass-card" style={{ padding: '24px', marginBottom: '24px' }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', color: 'var(--accent)' }}>
                        <User size={20} /> Patient Context
                    </h3>
                    <div style={{ display: 'grid', gap: '16px' }}>
                        <div>
                            <label>Patient Age</label>
                            <input type="number" className="dark-input" placeholder="e.g. 72" value={patientDetails.age} onChange={(e) => setPatientDetails({ ...patientDetails, age: e.target.value })} />
                        </div>
                        <div>
                            <label>Key Symptoms</label>
                            <textarea className="dark-input" rows="3" placeholder="e.g. Memory loss, gait disturbance..." value={patientDetails.symptoms} onChange={(e) => setPatientDetails({ ...patientDetails, symptoms: e.target.value })} />
                        </div>
                    </div>
                </div>

                <div className={`glass-card ${loading ? 'upload-active' : ''}`} style={{ padding: '30px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
                    {loading && <div className="scan-line" style={{ background: 'linear-gradient(to right, transparent, var(--accent), transparent)', boxShadow: '0 0 10px var(--accent)' }}></div>}
                    <div style={{ marginBottom: '20px' }}>
                        {loading ? <Activity size={48} color="var(--accent)" className="animate-pulse" /> : <UploadCloud size={48} color={file ? "var(--success)" : "var(--text-dim)"} />}
                    </div>
                    <h3 style={{ color: 'var(--text-bright)' }}>{file ? file.name : "Upload Neuroimaging Data (DICOM/JPG)"}</h3>

                    <div className="file-input-wrapper" style={{ flexDirection: 'column', gap: '16px', marginTop: '24px' }}>
                        <label className="custom-file-btn" style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-bright)', border: '1px solid var(--glass-border)', width: '100%', justifyContent: 'center' }}>
                            <UploadCloud size={18} /> Select Scan Data
                            <input type="file" accept="image/*" onChange={handleFileChange} />
                        </label>
                        <button className="analyze-btn" onClick={handleAnalyzeClick} disabled={!file || loading}>
                            {loading ? <><ScanLine size={18} /> Initiating Agents...</> : <><Activity size={18} /> Run Protocol</>}
                        </button>
                    </div>
                </div>
            </motion.div>

            {/* RIGHT COLUMN: RESULTS (Animated) */}
            <div style={{ position: 'relative', minHeight: '400px' }}>
                <AnimatePresence mode="wait">
                    {loading && (
                        <motion.div key="loader" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}>
                            <Loader text="AI Agents are debating clinical evidence..." />
                        </motion.div>
                    )}

                    {error && (
                        <motion.div key="error" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="glass-card" style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#fca5a5', padding: '16px', border: '1px solid var(--danger)' }}>
                            ⚠️ {error}
                        </motion.div>
                    )}

                    {!loading && !result && !error && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} style={{ textAlign: 'center', marginTop: '100px', color: 'var(--text-dim)' }}>
                            <Activity size={64} style={{ marginBottom: '20px', opacity: 0.3 }} />
                            <p>Awaiting data input for analysis.</p>
                        </motion.div>
                    )}

                    {result && (
                        <motion.div key="results" variants={containerVariants} initial="hidden" animate="visible">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                                <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Activity color="var(--success)" /> Analysis Results
                                </h3>
                                {/* Translation Dropdown - Styled for Dark Mode */}
                                <div style={{ position: 'relative', display: 'inline-block' }}>
                                    <Globe size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-dim)', zIndex: 10 }} />
                                    <select value={language} onChange={(e) => handleTranslate(e.target.value)} className="dark-input" style={{ paddingLeft: '40px', appearance: 'none', cursor: 'pointer', background: 'var(--glass-bg)' }}>
                                        <option value="en">🇺🇸 English</option>
                                        <option value="es">🇪🇸 Spanish</option>
                                        <option value="fr">🇫🇷 French</option>
                                        <option value="hi">🇮🇳 Hindi</option>
                                        <option value="zh-Hans">🇨🇳 Chinese</option>
                                    </select>
                                </div>
                            </div>

                            <div className="results-grid">
                                <motion.div variants={itemVariants}><AgentCard type="diagnosis" title="Agent A: Vision Model" content={displayResult.diagnosis} confidence={result.confidence} /></motion.div>
                                <motion.div variants={itemVariants}><AgentCard type="skeptic" title="Agent B: Clinical Auditor" content={displayResult.skeptic_rebuttal} /></motion.div>
                                {displayResult.final_verdict && (
                                    <motion.div variants={itemVariants} style={{ gridColumn: '1 / -1' }}> {/* Spans full width */}
                                        <div className="glass-card" style={{ borderTop: '4px solid var(--accent)' }}>
                                            <div className="card-header" style={{ background: 'rgba(6, 182, 212, 0.1)' }}>
                                                <div className="agent-identity">
                                                    <div className="agent-icon-box" style={{ background: 'var(--accent)', color: 'white' }}>
                                                        <FileText size={24} /> {/* Import FileText from lucide-react */}
                                                    </div>
                                                    <div>
                                                        <h3 style={{ color: 'var(--text-bright)' }}>Final Clinical Synthesis</h3>
                                                        <span style={{ color: 'var(--text-dim)' }}>Agent C: Chief Medical Officer</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="card-body">
                                                <p style={{ fontSize: '1.1rem', fontWeight: '500', color: 'var(--text-main)' }}>
                                                    {displayResult.final_verdict}
                                                </p>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
            <ChatWidget contextData={result} />
        </div>
    );
};

export default MedicalAnalyzer;