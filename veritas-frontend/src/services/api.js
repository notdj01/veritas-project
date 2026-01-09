import axios from 'axios';

// Automatically switches between localhost and Azure based on where it's running
const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8080/api/medical";

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        //'Content-Type': 'multipart/form-data',
    },
});

export const submitMedicalCase = (file) => {
    const formData = new FormData();
    formData.append("file", file);
    return api.post("/submit", formData);
};

export const translateText = (text, targetLang) => {
    // Explicitly set the header for this request
    return api.post("/translate", {
        text: text,
        target_language: targetLang
    }, {
        headers: {
            'Content-Type': 'application/json'
        }
    });
};
export default api;