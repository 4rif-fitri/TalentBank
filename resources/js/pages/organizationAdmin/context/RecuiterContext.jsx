
import {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

import api from "@/shared/appApi.js";

const RecuiterContext = createContext(null);

export function RecuiterProvider({ children }) {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchProfile = async () => {
        const id = window.appConfig?.id;

        console.log("Profile ID:", id);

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

            console.log("Profile API Response:", response);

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

    useEffect(() => {
        console.log("Updated Profile:", profile);
    }, [profile]);

    return (
        <RecuiterContext.Provider
            value={{
                profile,
                setProfile,
                loading,
                error,
                fetchProfile,
            }}
        >
            {children}
        </RecuiterContext.Provider>
    );
}

export function useRecuiter() {
    const context = useContext(RecuiterContext);

    if (!context) {
        throw new Error(
            "useRecuiter must be used inside RecuiterProvider"
        );
    }

    return context;
}
