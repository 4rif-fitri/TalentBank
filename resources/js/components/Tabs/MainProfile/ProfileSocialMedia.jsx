
import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import {
    faGithub,
    faLinkedin,
    faFacebook,
    faInstagram,
    faXTwitter,
    faYoutube,
} from "@fortawesome/free-brands-svg-icons";

import { faGlobe } from "@fortawesome/free-solid-svg-icons";
import UpdateSocialMediaModal from "@/components/modals/SocialMedia/UpdateSocialMediaModal.jsx";

const iconMap = {
    "fa-github": faGithub,
    "fa-linkedin": faLinkedin,
    "fa-facebook": faFacebook,
    "fa-instagram": faInstagram,
    "fa-x-twitter": faXTwitter,
    "fa-youtube": faYoutube,
};

const getSocialIcon = (iconClassName) => {
    const iconName = iconClassName
        ?.split(" ")
        .find(
            (name) =>
                name.startsWith("fa-") &&
                name !== "fa-brands" &&
                name !== "fa-solid"
        );

    return iconMap[iconName] ?? faGlobe;
};

const ProfileSocialMedia = ({ profile }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);

    const socialMediaLinks =
        profile?.social_media_links ?? [];

    return (
        <div>
            <div className="mb-5 flex items-center justify-between">
                <h4 className="text-lg font-black">
                    Social Media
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
                {socialMediaLinks.map((item) => (
                    <a
                        key={item.id}
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 border-2 border-black bg-white px-3 py-2 text-sm font-bold transition hover:bg-[#c5f36a]"
                    >
                        <FontAwesomeIcon
                            icon={getSocialIcon(
                                item.social_media?.icon_class_name
                            )}
                        />

                        {item.social_media?.name}
                    </a>
                ))}

                {socialMediaLinks.length === 0 && (
                    <p className="text-sm text-gray-500">
                        No social media added.
                    </p>
                )}
            </div>

            <UpdateSocialMediaModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                profile={profile}
            />
        </div>
    );
};

export default ProfileSocialMedia;
