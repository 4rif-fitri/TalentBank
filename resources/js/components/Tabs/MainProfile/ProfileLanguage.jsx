
import { useState } from "react";
import UpdateLanguageModal from "@/components/modals/language/UpdateLanguageModal.jsx";

const ProfileLanguage = ({ profile }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);

    const languages = profile?.user_languages ?? [];

    return (
        <div>
            <div className="my-5 flex items-center justify-between">
                <h4 className="text-lg font-black">
                    Languages
                </h4>

                <button
                    type="button"
                    onClick={() => setIsModalOpen(true)}
                    className="brutal-button bg-[#c5f36a] px-5 py-1 text-sm font-bold"
                >
                    Edit
                </button>
            </div>

            <div className="flex flex-wrap gap-2">
                {languages.length > 0 ? (
                    languages.map((item) => (
                        <div
                            key={item.id}
                            className="inline-flex items-center gap-2 border-2 border-black bg-white px-3 py-2 text-sm"
                        >
                            <span className="font-bold">
                                {item.language?.language_name}
                            </span>

                            <span className="border-l border-black pl-2 text-gray-500">
                                {item.proficiency_level}
                            </span>
                        </div>
                    ))
                ) : (
                    <p className="text-sm text-gray-500">
                        No languages added yet.
                    </p>
                )}
            </div>

            <UpdateLanguageModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                profile={{
                    ...profile,
                    languages: profile?.user_languages ?? [],
                }}
            />
        </div>
    );
};

export default ProfileLanguage;
