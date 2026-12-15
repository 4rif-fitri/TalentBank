
import { useState } from "react";
import { Outlet } from "react-router-dom";
import api from "@/shared/appApi.js";
import Sidebar from "@/components/molecules/Sidebar/index.jsx";
import Header from "@/components/molecules/Header/index.jsx";

const menuItems = [
    { name: "Dashboard", path: "/" },
    { name: "Talent", path: "/Talent" },
    { name: "like Talent", path: "/likeTalent" },
    { name: "Position", path: "/position" },
    { name: "Invitations", path: "/invitations" },
    { name: "Interviews", path: "/interviews" },
    { name: "Job Offers", path: "/jobOffers" },
];
export default function RecuiterLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const closeSidebar = () => setSidebarOpen(false);

    const handleLogout = async () => {
        try {

            await api.post("/logout");
            window.location.href = "/login";

        } catch (error) {
            console.error("Logout error:", error);
        }
    };

    return (
        <div className="min-h-screen flex bg-[#f3f2f7] text-[#111]" data-theme="light">

            {sidebarOpen && (
                <div className="fixed inset-0 z-50 bg-black/45 lg:hidden" onClick={closeSidebar}/>
            )}

            <Sidebar
                sidebarOpen={sidebarOpen}
                closeSidebar={closeSidebar}
                menuItems={menuItems}
            />

            <div className="flex-1 min-w-0 border">

                <Header
                    setSidebarOpen={setSidebarOpen}
                    setProfileOpen={setProfileOpen}
                    profileOpen={profileOpen}
                    handleLogout={handleLogout}
                />

                <main className="p-4 md:p-6 lg:p-7 max-w-[1600px] mx-auto">
                    <Outlet />
                </main>

            </div>
        </div>
    );
}
