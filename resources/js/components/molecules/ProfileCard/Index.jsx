import {NormalButton} from "@/components/atoms/Button/index.jsx";
import {TextBadge} from "@/components/atoms/Badge/Index.jsx";

const ProfileCard = ({
    talent, toggleFavorite, favorites,
    toggleShortlist, shortlisted
}) => {
    return (
        <article
            key={talent.id}
            className="relative bg-white border-2 border-[#101B2D] p-6"
        >

            {/* FAVORITE */}

            <button
                type="button"
                onClick={() => toggleFavorite(talent.id)}
                aria-label="Toggle favourite"
                className={`absolute top-5 right-5 text-2xl ${
                    favorites.includes(talent.id)
                        ? "text-red-500"
                        : "text-gray-400"
                }`}
            >
                {favorites.includes(talent.id)
                    ? "♥"
                    : "♡"}
            </button>

            {/* PROFILE */}

            <div className="flex items-center gap-4 mb-6">

                <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold shrink-0">
                    {talent.name
                        .split(" ")
                        .map((word) => word[0])
                        .join("")
                        .slice(0, 2)}
                </div>

                <div className="min-w-0">

                    <h3 className="font-extrabold text-lg text-[#101B2D]">
                        {talent.name}
                    </h3>

                    <p className="text-sm text-gray-600">
                        {talent.course}
                    </p>

                    <p className="text-xs text-gray-500">
                        {talent.university}
                    </p>

                </div>

            </div>

            <div className="mb-2">

                <p className="text-xs font-bold text-gray-500 mb-2">
                    SKILLS
                </p>

                <div className="flex flex-wrap gap-2">

                    {talent.skills.map((skill) => (
                        <TextBadge
                            text={skill}
                            status={"Paid"}
                        />
                    ))}

                </div>

            </div>

            <div className="grid grid-cols-2 gap-2">

                <NormalButton
                    onClick={() => {}}
                    text={"View Profile"}
                />

                <NormalButton
                    onClick={() => toggleShortlist(talent.id)}
                    text={"Shortlist"}
                />

            </div>

        </article>
    )
}
export default ProfileCard
