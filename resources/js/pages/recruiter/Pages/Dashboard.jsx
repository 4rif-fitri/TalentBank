
import { useEffect } from "react";

import {
    useRecuiter,
} from "@/pages/recruiter/context/RecuiterContext.jsx";

const Dashboard = () => {

    const {
        profile,
        loading,
        error,
    } = useRecuiter();

    useEffect(() => {

        if (profile) {
            console.log("Recruiter Profile:", profile);
        }

    }, [profile]);

    if (loading) {
        return <div>Loading profile...</div>;
    }

    if (error) {
        return <div>{error.message || error}</div>;
    }

    return (
        <div>

            <h1>
                Welcome, {profile?.name}
            </h1>

        </div>
    );
};

export default Dashboard;
