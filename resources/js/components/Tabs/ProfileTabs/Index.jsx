import EducationTab from "@/components/Tabs/Education/Index.jsx";
import CertificationsTab from "@/components/Tabs/Resume/Index.jsx";
import ResumeTab from "@/components/Tabs/Resume/Index.jsx";
import ExperienceTab from "@/components/Tabs/Experience/Index.jsx";
import SkillsTab from "@/components/Tabs/SkillsTab/Index.jsx";
import MainTab from "@/components/Tabs/MainProfile/Index.jsx";
import ResultTab from "@/components/Tabs/Result/Index.jsx";
import TabNavigation from "@/components/molecules/TabNavigation/Index.jsx";
import {useStudent} from "@/pages/student/context/StudentContext.jsx";

const ProfileTabs = ({tabs ,activeTab ,setActiveTab }) => {
    const { profile, setProfile } = useStudent();

    return (
        <section className="border border-black bg-white brutal-shadow">

            <TabNavigation
                activeTab={activeTab}
                tabs={tabs}
                setActiveTab={setActiveTab}
            />

            <div className="p-5 md:p-7 min-h-[350px]">

                {activeTab === "main" && (
                    <MainTab />
                )}

                {activeTab === "resume" && (
                    <ResumeTab profile={profile} />
                )}

                {activeTab === "education" && (
                    <EducationTab profile={profile} />
                )}

                {activeTab === "result" && (
                    <ResultTab profile={profile} />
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
