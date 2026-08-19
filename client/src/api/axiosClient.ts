// client/src/api/axiosClient.ts
import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
});

// Auto-attach JWT Token to every outgoing request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("springfi_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Intercept 401/403 unauthorized or forbidden errors to clear bad tokens automatically
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      const existingToken = localStorage.getItem("springfi_token");
      if (existingToken) {
        localStorage.removeItem("springfi_token");
        window.dispatchEvent(new Event("storage"));
      }
    }
    return Promise.reject(error);
  }
);

export default API;