import { useState } from "react";

import Info from "@/components/atoms/Info/Index.jsx";
import StatCard from "@/components/atoms/StatCard/Index.jsx";
import { formatDate } from "@/components/utils/DateFormat.js";
import StudentUpdateDetailModal from "@/components/modals/Profile/StudentUpdateDetailModal.jsx";
import ProfileSocialMedia from "@/components/Tabs/MainProfile/ProfileSocialMedia.jsx";
import ProfileLanguage from "@/components/Tabs/MainProfile/ProfileLanguage.jsx";
import ProfileSkill from "@/components/Tabs/MainProfile/ProfileSkill.jsx";

import { useStudent } from "@/pages/student/context/StudentContext.jsx";

const MainTab = () => {
    const { profile, fetchProfile } = useStudent();

    const [showUpdateDetail, setShowUpdateDetail] = useState(false);

    if (!profile) return null;

    return (
        <div className="space-y-6">

            {/* Personal Information */}
            <div>
                <h3 className="text-xl font-black">
                    Personal Information
                </h3>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

                {/* Details */}
                <div className="border border-black p-5">

                    <div className="flex items-center justify-between">
                        <h4 className="mb-4 text-lg font-black">
                            Details
                        </h4>

                        <button
                            type="button"
                            onClick={() => setShowUpdateDetail(true)}
                            className="brutal-button bg-[#c5f36a] px-5 py-1 text-sm font-bold"
                        >
                            Edit
                        </button>
                    </div>

                    <div className="space-y-4 text-sm">
                        <Info label="Name" value={profile.name} />
                        <Info label="Location" value={profile.location} />
                        <Info label="Headline" value={profile.headline} />
                        <Info label="About" value={profile.about} />
                        <Info label="Email" value={profile.email} />
                        <Info label="Phone No" value={profile.phone_no} />
                    </div>
                </div>

                {/* Social Media & Languages */}
                <div className="border border-black p-5">

                    <ProfileSocialMedia profile={profile} />

                    <ProfileLanguage profile={profile} />

                </div>
            </div>

            {/* Skills */}
            <div className="bg-[#c5f36a] border border-3 border-black p-5">
                <ProfileSkill
                    profile={profile}
                    onUpdated={fetchProfile}
                />
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">

                <StatCard
                    title="Employment Status"
                    value={profile.employment_status}
                    description=""
                />

                <StatCard
                    title="Profile Visibility"
                    value={profile.profile_visibility}
                    description=""
                />

                <StatCard
                    title="Join at"
                    value={formatDate(profile.created_at)}
                    description=""
                />

            </div>

            {/* Update Detail Modal */}
            <StudentUpdateDetailModal
                isOpen={showUpdateDetail}
                onClose={() => setShowUpdateDetail(false)}
            />

        </div>
    );
};

export default MainTab;
