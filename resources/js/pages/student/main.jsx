import { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import api from "../../shared/appApi.js";

function Dashboard() {
    const [auth, setAuth] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAuth = async () => {
            try {
                const response = await api.get("/auth/me");
                console.log(response)
                setAuth(response);

            } catch (error) {
                console.error("Authentication error:", error);
                setAuth(null);

            } finally {
                setLoading(false);
            }
        };

        fetchAuth();
    }, []);

    if (loading) return <p>Loading...</p>;

    if (!auth) return <p>Please login first.</p>;

    return (
        <div className="p-5">
            <h1 className="text-2xl font-bold">
                Student Dashboard
            </h1>
            <p>{auth.message}</p>
        </div>
    );
}

export default function Main() {
    return (
        <Routes>
            <Route path="/" element={<Dashboard />} />
        </Routes>
    );
}
