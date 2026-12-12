
import axios from "axios";

const api = axios.create({
    baseURL: "/",
    withCredentials: true,
    withXSRFToken: true,
    headers: {
        Accept: "application/json",
        "X-Requested-With": "XMLHttpRequest",
    },
});

api.interceptors.request.use(
    (config) => {
        const token = document
            .querySelector('meta[name="csrf-token"]')
            ?.getAttribute("content");

        if (token) {
            config.headers["X-CSRF-TOKEN"] = token;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response) => response.data.data,
    (error) => Promise.reject(error)
);

export default api;
