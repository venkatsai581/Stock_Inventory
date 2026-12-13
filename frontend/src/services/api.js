import axios from "axios";

export const TOKEN_KEY = "stockpilot_token";

const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "/api",
    timeout: 20000
});

// Automatically attach the JWT to every request
API.interceptors.request.use((config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// An expired or revoked token sends the user back to the login screen
API.interceptors.response.use(undefined, (error) => {
    if (error.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
        window.dispatchEvent(new Event("stockpilot:unauthorized"));
    }
    return Promise.reject(error);
});

export const errorMessage = (error, fallback = "Something went wrong. Please try again.") =>
    error.response?.data?.message ||
    (error.response ? fallback : "Cannot reach the server. Check that the backend is running.");

export default API;
