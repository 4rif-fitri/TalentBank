import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStudent } from "@/pages/student/context/StudentContext.jsx";
import ProfileTabs from "@/components/Tabs/ProfileTabs/Index.jsx";

export default function Profile() {
    const { profile, loading, error } = useStudent();
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState("main");

    const tabs = [
        { id: "main", label: "Main" },
        { id: "resume", label: "Resume" },
        { id: "education", label: "Education" },
        { id: "experience", label: "Experience" },
        { id: "skills", label: "Skills" },
        { id: "certifications", label: "Certifications" },
    ];

    if (loading) {
        return (
            <div className="p-6 border border-black bg-white">
                Loading profile...
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6 border border-black bg-white text-red-500">
                Failed to load profile.
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="p-6 border border-black bg-white">
                Profile not found.
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <section className="border border-black bg-white brutal-shadow">

                <div className="relative h-[190px] md:h-[220px] overflow-hidden bg-[#c5f36a] border-b border-black"></div>

                <div className="p-5 flex flex-col md:flex-row md:items-end gap-4">

                    {/* PROFILE IMAGE */}
                    <div className="w-30 h-30 md:w-24 md:h-24 shrink-0 border border-black bg-[#f3f2f7] flex items-center justify-center text-3xl font-black -mt-12 relative overflow-hidden">

                        {profile.profile_image ? (
                            <img
                                src={profile.profile_image}
                                alt={profile.name}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            profile.name.charAt(0).toUpperCase()
                        )}

                    </div>

                    <div className="flex-1 min-w-0">
                        <h2 className="text-xl font-black">
                            {profile.name}
                        </h2>

                        <p className="text-sm text-gray-500 mt-1">
                            {profile.active_programmes[0].programme_name} - {profile.active_programmes[0].organization.company_name}
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">

                        <button type="button"
                            onClick={() => navigate("/profile/edit")}
                            className="brutal-button px-4 py-2 text-sm font-bold"
                        >
                            Edit Profile Image
                        </button>

                        <button type="button"
                            onClick={() => setActiveTab("resume")}
                            className="brutal-button px-4 py-2 text-sm font-bold bg-[#c5f36a]"
                        >
                            Edit Banner
                        </button>

                    </div>
                </div>
            </section>

            <ProfileTabs
                tabs={tabs}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                profile={profile}
            />

        </div>
    );
}

