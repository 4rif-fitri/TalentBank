
import { Routes, Route } from "react-router-dom";

import RecuiterLayout from "./layouts/mainLayout.jsx";

import {
    RecuiterProvider,
} from "@/pages/recruiter/context/RecuiterContext.jsx";

import Dashboard from "@/pages/recruiter/Pages/Dashboard.jsx";
import Talent from "@/pages/recruiter/Pages/Talent.jsx";
import LikeTalent from "@/pages/recruiter/Pages/LikeTalent.jsx";
import Position from "@/pages/recruiter/Pages/Position.jsx";
import Invitations from "@/pages/recruiter/Pages/Invitations.jsx";
import Interviews from "@/pages/recruiter/Pages/Interviews.jsx";
import JobOffers from "@/pages/recruiter/Pages/JobOffers.jsx";

export default function Main() {

    return (
        <RecuiterProvider>

            <Routes>

                <Route element={<RecuiterLayout />}>

                    <Route index element={<Dashboard />} />

                    <Route
                        path="talent"
                        element={<Talent />}
                    />

                    <Route
                        path="likeTalent"
                        element={<LikeTalent />}
                    />

                    <Route
                        path="position"
                        element={<Position />}
                    />

                    <Route
                        path="invitations"
                        element={<Invitations />}
                    />

                    <Route
                        path="interviews"
                        element={<Interviews />}
                    />

                    <Route
                        path="jobOffers"
                        element={<JobOffers />}
                    />

                </Route>

            </Routes>

        </RecuiterProvider>
    );
}
