
import { NormalButton } from "@/components/atoms/Button/index.jsx";
import { TextBadge } from "@/components/atoms/Badge/Index.jsx";

const ProfileCard = ({
                         talent,
                         toggleFavorite,
                         favorites,
                         toggleShortlist,
                         shortlisted
                     }) => {

    const candidateId = talent.user_profile_id ?? talent.id;
    const skills = talent.skills ?? [];
    const name = talent.name ?? "Unknown";

    return (
        <article
            className="relative bg-white border-2 border-[#101B2D] p-6"
        >

            {/* FAVORITE */}
            <button
                type="button"
                onClick={() => toggleFavorite(candidateId)}
                aria-label="Toggle favourite"
                className={`absolute top-5 right-5 text-2xl ${
                    favorites.includes(candidateId)
                        ? "text-red-500"
                        : "text-gray-400"
                }`}
            >
                {favorites.includes(candidateId) ? "♥" : "♡"}
            </button>

            {/* PROFILE */}
            <div className="flex items-center gap-4 mb-6">

                <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold shrink-0">
                    {name
                        .split(" ")
                        .map((word) => word[0])
                        .join("")
                        .slice(0, 2)}
                </div>

                <div className="min-w-0">

                    <h3 className="font-extrabold text-lg text-[#101B2D]">
                        {name}
                    </h3>

                    <p className="text-sm text-gray-600">
                        {talent.course}
                    </p>

                    <p className="text-xs text-gray-500">
                        {talent.university}
                    </p>

                </div>

            </div>

            {/* SKILLS */}
            <div className="mb-2">

                <p className="text-xs font-bold text-gray-500 mb-2">
                    SKILLS
                </p>

                <div className="flex flex-wrap gap-2">

                    {skills.map((skill, index) => (
                        <TextBadge
                            key={`${skill}-${index}`}
                            text={skill}
                            status="Paid"
                        />
                    ))}

                </div>

            </div>

            {/* ACTIONS */}
            <div className="grid grid-cols-2 gap-2">

                <NormalButton
                    onClick={() => {}}
                    text="View Profile"
                />

                <button
                    type="button"
                    onClick={() => toggleShortlist(talent)}
                    className="w-full border-2 border-[#101B2D] bg-[#c5f36a] py-2.5 font-bold shadow-[2px_2px_0px_#000]"
                >
                    Shortlist
                </button>

            </div>

        </article>
    );
};

export default ProfileCard;
