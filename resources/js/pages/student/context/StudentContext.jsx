
import {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

import api from "@/shared/appApi.js";

const StudentContext = createContext(null);

export function StudentProvider({ children }) {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchProfile = async () => {
        const id = window.appConfig?.id;

        if (!id) {
            setError("User profile ID not found.");
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError(null);

            const response = await api.get(
                `/api/profile/getProfileDataByProfileId/${id}`
            );

            setProfile(response.data);

        } catch (err) {
            console.error("Fetch profile error:", err);
            setError(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    return (
        <StudentContext.Provider
            value={{
                profile,
                setProfile,
                loading,
                error,
                fetchProfile,
            }}
        >
            {children}
        </StudentContext.Provider>
    );
}

export function useStudent() {
    const context = useContext(StudentContext);

    if (!context) {
        throw new Error(
            "useStudent must be used inside StudentProvider"
        );
    }

    return context;
}
