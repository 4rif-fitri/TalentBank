
import { useState } from "react";

import Info from "@/components/atoms/Info/Index.jsx";
import StatCard from "@/components/atoms/StatCard/Index.jsx";
import { formatDate } from "@/components/utils/DateFormat.js";
import StudentUpdateDetailModal from "@/components/modals/Profile/StudentUpdateDetailModal.jsx";

const MainTab = ({ profile }) => {
    const [showUpdateDetail, setShowUpdateDetail] = useState(false);

    return (
        <div className="space-y-6">

            <div>
                <h3 className="text-xl font-black">
                    Personal Information
                </h3>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

                <div className="lg:col-span-2 border border-black p-5">

                    <div className="flex justify-between items-center">
                        <h4 className="font-black text-lg mb-4">
                            Details
                        </h4>

                        <button
                            type="button"
                            onClick={() => setShowUpdateDetail(true)}
                            className="brutal-button px-5 py-1 text-sm font-bold bg-[#c5f36a]"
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

                <div className="lg:col-span-1 border border-black p-5">

                    <div>
                        <div className="flex justify-between items-center mb-5">
                            <h4 className="font-black text-lg">
                                Social Media
                            </h4>

                            <button className="brutal-button px-5 py-1 text-sm font-bold bg-[#c5f36a]">
                                Edit
                            </button>
                        </div>

                        <div className="gap-6">
                            <Info label="Full Name" value={profile.email} />
                        </div>
                    </div>

                    <div>
                        <div className="flex justify-between items-center my-5">
                            <h4 className="font-black text-lg">
                                Languages
                            </h4>

                            <button className="brutal-button px-5 py-1 text-sm font-bold bg-[#c5f36a]">
                                Edit
                            </button>
                        </div>

                        <div className="gap-6">
                            <Info label="Full Name" value={profile.email} />
                        </div>
                    </div>

                    <div>
                        <div className="flex justify-between items-center my-5">
                            <h4 className="font-black text-lg">
                                Skills
                            </h4>

                            <button className="brutal-button px-5 py-1 text-sm font-bold bg-[#c5f36a]">
                                Edit
                            </button>
                        </div>

                        <div className="gap-6">
                            <Info label="Full Name" value={profile.email} />
                        </div>
                    </div>

                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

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

            <StudentUpdateDetailModal
                isOpen={showUpdateDetail}
                onClose={() => setShowUpdateDetail(false)}
            />

        </div>
    );
};

export default MainTab;
