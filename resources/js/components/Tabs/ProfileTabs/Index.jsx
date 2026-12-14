import EducationTab from "@/components/Tabs/Education/Index.jsx";
import CertificationsTab from "@/components/Tabs/Resume/Index.jsx";
import ResumeTab from "@/components/Tabs/Resume/Index.jsx";
import ExperienceTab from "@/components/Tabs/Experience/Index.jsx";
import SkillsTab from "@/components/Tabs/SkillsTab/Index.jsx";
import MainTab from "@/components/Tabs/MainProfile/Index.jsx";

const ProfileTabs = ({tabs ,activeTab ,setActiveTab, profile }) => {
    return (
        <section className="border border-black bg-white brutal-shadow">

            <div className="flex overflow-x-auto border-b border-black">

                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`
                                relative shrink-0 px-5 md:px-7 py-4
                                text-sm font-bold whitespace-nowrap
                                border-r border-black transition-all
                                ${
                            activeTab === tab.id
                                ? "bg-[#c5f36a]"
                                : "bg-white hover:bg-[#f3f2f7]"
                        }
                            `}
                    >
                        {tab.label}

                        {activeTab === tab.id && (
                            <span className="absolute bottom-0 left-0 w-full h-[3px] bg-black" />
                        )}
                    </button>
                ))}

            </div>

            <div className="p-5 md:p-7 min-h-[350px]">

                {activeTab === "main" && (
                    <MainTab
                        profile={profile}
                        fullName={profile.fullName ?? ""}
                        email={profile.email ?? ""}
                        studentId={profile.studentId ?? ""}
                        phone={profile.phone ?? ""}
                        course={profile.course ?? ""}
                        university={profile.university ?? ""}
                        bio={profile.bio ?? ""}
                    />
                )}

                {activeTab === "resume" && (
                    <ResumeTab profile={profile} />
                )}

                {activeTab === "education" && (
                    <EducationTab profile={profile} />
                )}

                {activeTab === "experience" && (
                    <ExperienceTab profile={profile} />
                )}

                {activeTab === "skills" && (
                    <SkillsTab profile={profile} />
                )}

                {activeTab === "certifications" && (
                    <CertificationsTab profile={profile} />
                )}

            </div>
        </section>
    )
}
export default ProfileTabs
