import { Routes, Route } from "react-router-dom";
import StudentLayout from "./layouts/mainLayout.jsx";

import { StudentProvider } from "./context/StudentContext.jsx";

import Invitations from "@/pages/student/pages/Invitations.jsx";
import Dashboard from "@/pages/student/pages/Dashboard.jsx";
import Interviews from "@/pages/student/pages/Interviews.jsx";
import JobOffers from "@/pages/student/pages/JobOffers.jsx";
import Profile from "@/pages/student/pages/Profile.jsx";
import Resume from "@/pages/student/pages/Resume.jsx";
import Settings from "@/pages/student/pages/Settings.jsx";

export default function Main() {
    return (
        <StudentProvider>
            <Routes>
                <Route element={<StudentLayout />}>
                    <Route index element={<Dashboard />} />
                    <Route path="resume" element={<Resume />} />
                    <Route path="invitations" element={<Invitations />} />
                    <Route path="interviews" element={<Interviews />} />
                    <Route path="jobOffers" element={<JobOffers />} />
                    <Route path="profile" element={<Profile />} />
                    <Route path="settings" element={<Settings />} />
                </Route>
            </Routes>
        </StudentProvider>
    );
}
