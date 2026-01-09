import api from '../services/api';
import { useState } from 'react';
import { submitMedicalCase } from '../services/api';

export const useDebate = () => {
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);

    const startAnalysis = async (file, age, symptoms) => {
        setLoading(true);
        setError(null);
        setResult(null);

        try {
            // Create FormData to send file + text fields together
            const formData = new FormData();
            formData.append('file', file);
            formData.append('age', age || "Unknown");         // <--- NEW
            formData.append('symptoms', symptoms || "None");  // <--- NEW

            // Send to your Java Backend
            const response = await api.post('/submit', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            setResult(response.data);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to connect to the Veritas Medical Council.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return { loading, result, error, startAnalysis };
};