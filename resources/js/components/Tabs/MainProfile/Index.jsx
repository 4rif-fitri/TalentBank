import Info from "@/components/atoms/Info/Index.jsx";
import StatCard from "@/components/atoms/StatCard/Index.jsx";

const MainTab = ({
    profile, fullName, email,
    studentId, phone, course,
    university, bio
}) => {
    return (
        <div className="space-y-6">

            <div>
                <h3 className="text-xl font-black">
                    Personal Information
                </h3>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

                {/* ABOUT */}
                <div className="border border-black p-5">
                    <h4 className="font-black text-lg mb-4">
                        About
                    </h4>

                    <p className="text-sm text-gray-600 leading-6 mb-6">
                        {bio}
                    </p>

                    <div className="space-y-4 text-sm">

                        <Info label="Email" value={email} />

                        <Info label="Phone" value={phone} />

                        <Info label="Student ID" value={studentId} />

                    </div>
                </div>

                {/* ACADEMIC INFORMATION */}
                <div className="lg:col-span-2 border border-black p-5">

                    <div className="flex justify-between items-center mb-5">
                        <h4 className="font-black text-lg">
                            Academic Information
                        </h4>

                        <span className="text-[10px] font-bold tracking-widest text-gray-500">
                            STUDENT DETAILS
                        </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

                        <Info
                            label="Full Name"
                            value={fullName}
                        />

                        <Info
                            label="Student ID"
                            value={studentId}
                        />

                        <Info
                            label="Course / Programme"
                            value={course}
                        />

                        <Info
                            label="University"
                            value={university}
                        />

                        <Info
                            label="Email Address"
                            value={email}
                        />

                        <Info
                            label="Phone Number"
                            value={phone}
                        />

                        <Info
                            label="Gender"
                            value={profile.gender}
                        />

                        <Info
                            label="Account Status"
                            value={profile.status ?? "Active"}
                        />

                    </div>
                </div>

            </div>

            {/* PROFILE SUMMARY */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

                <StatCard
                    title="Profile Status"
                    value={profile.status ?? "Active"}
                    description="Account status"
                />

                <StatCard
                    title="Resume"
                    value={profile.resume ? "Uploaded" : "Not uploaded"}
                    description="Resume availability"
                />

                <StatCard
                    title="Career Profile"
                    value={profile.career_status ?? "Student"}
                    description="Career information"
                />

            </div>

        </div>
    );
}
export default MainTab
