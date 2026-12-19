import { useState } from "react";
import UpdateSkillModal from "@/components/modals/Skill/UpdateSkillModal.jsx";

const ProfileSkill = ({ profile, onUpdated }) => {
    const [showModal, setShowModal] = useState(false);

    const skills = profile?.skills ?? [];

    return (
        <div>
            {/* Heading */}
            <div className="my-5 flex items-center justify-between">
                <h4 className="text-lg font-black">
                    Skills
                </h4>

                <button
                    type="button"
                    onClick={() => setShowModal(true)}
                    className="brutal-button bg-[#c5f36a] px-5 py-1 text-sm font-bold"
                >
                    Edit
                </button>
            </div>

            {/* Skills Badges */}
            <div className="flex flex-wrap gap-2">

                {skills.length > 0 ? (
                    skills.map((skill, index) => (
                        <span
                            key={`${skill.id}-${index}`}
                            className="inline-flex items-center gap-2 border-2 border-black bg-white px-3 py-2 text-sm font-bold"
                        >
                            {skill.skill_name}
                        </span>
                    ))
                ) : (
                    <p className="text-sm text-gray-500">
                        No skills added yet.
                    </p>
                )}

            </div>

            {/* Update Skill Modal */}
            <UpdateSkillModal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                profile={profile}
                onUpdated={onUpdated}
            />
        </div>
    );
};

export default ProfileSkill;
