import TabHeading from "@/components/atoms/TabHeading/Index.jsx";
import EmptyState from "@/components/atoms/EmptyState/Index.jsx";

const SkillsTab = ({profile}) => {
    const skills = profile.skills ?? [];

    return (
        <div className="space-y-5">

            <TabHeading
                title="Skills"
                description="Your technical and professional skills."
            />

            {skills.length > 0 ? (
                <div className="flex flex-wrap gap-3">
                    {skills.map((skill, index) => (
                        <span
                            key={skill.id ?? index}
                            className="border border-black bg-[#c5f36a] px-4 py-2 text-sm font-bold"
                        >
                            {typeof skill === "string" ? skill : skill.name}
                        </span>
                    ))}
                </div>
            ) : (
                <EmptyState message="No skills added yet." />
            )}

        </div>
    );
}
export default SkillsTab
