
import { useState } from "react";
import {NormalButton, RedButton} from "@/components/atoms/Button/index.jsx";
import ProfileCard from "@/components/molecules/ProfileCard/Index.jsx";
import SearchableSelect from "@/components/atoms/SearchableSelect/SearchableSelect.jsx";
import FilterContent from "@/components/molecules/FilterContent/Index.jsx";


const initialFilters = {
    name: "",
    university: null,
    skill: [],
    language: [],
    qualifications: [],
};

const talents = [
    {
        id: 1,
        name: "Evie Littel",
        course: "Hand Group",
        university: "Universiti Teknikal Malaysia Melaka",
        skills: ["React.js", "Laravel"],
        languages: ["English", "Malay"],
        qualifications: ["Diploma"],
    },
    {
        id: 2,
        name: "John Smith",
        course: "Computer Science",
        university: "Universiti Teknologi Malaysia",
        skills: ["JavaScript", "PHP"],
        languages: ["English", "Mandarin"],
        qualifications: ["Bachelor Degree"],
    },
    {
        id: 3,
        name: "Sarah Johnson",
        course: "Software Engineering",
        university: "Universiti Kebangsaan Malaysia",
        skills: ["React.js", "JavaScript"],
        languages: ["English", "Malay"],
        qualifications: ["Bachelor Degree"],
    },
    {
        id: 4,
        name: "Adam Lee",
        course: "Information Technology",
        university: "Universiti Teknikal Malaysia Melaka",
        skills: ["PHP", "Laravel"],
        languages: ["English", "Mandarin"],
        qualifications: ["Diploma"],
    },
];

export default function Talent() {

    const [showFilters, setShowFilters] = useState(false);

    const [filters, setFilters] = useState(initialFilters);

    const [favorites, setFavorites] = useState([]);

    const [shortlisted, setShortlisted] = useState([]);

    const [currentPage, setCurrentPage] = useState(1);

    const itemsPerPage = 4;

    const universityOptions = [
        {
            value: "utem",
            label: "Universiti Teknikal Malaysia Melaka",
        },
        {
            value: "utm",
            label: "Universiti Teknologi Malaysia",
        },
        {
            value: "ukm",
            label: "Universiti Kebangsaan Malaysia",
        },
    ];

    const skillOptions = [
        { value: "react", label: "React.js" },
        { value: "laravel", label: "Laravel" },
        { value: "javascript", label: "JavaScript" },
        { value: "php", label: "PHP" },
    ];

    const languageOptions = [
        { value: "english", label: "English" },
        { value: "malay", label: "Malay" },
        { value: "mandarin", label: "Mandarin" },
    ];

    const qualificationOptions = [
        { value: "diploma", label: "Diploma" },
        { value: "degree", label: "Bachelor Degree" },
        { value: "master", label: "Master" },
        { value: "phd", label: "PhD" },
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFilters((prev) => ({
            ...prev,
            [name]: value,
        }));

        setCurrentPage(1);
    };

    const handleReset = () => {
        setFilters({ ...initialFilters });
        setCurrentPage(1);
    };

    const filteredTalents = talents.filter((talent) => {

        const nameMatch = talent.name
            .toLowerCase()
            .includes(filters.name.toLowerCase());

        const universityMatch =
            !filters.university ||
            talent.university === filters.university.label;

        const skillMatch =
            filters.skill.length === 0 ||
            filters.skill.some((item) =>
                talent.skills.includes(item.label)
            );

        const languageMatch =
            filters.language.length === 0 ||
            filters.language.some((item) =>
                talent.languages.includes(item.label)
            );

        const qualificationMatch =
            filters.qualifications.length === 0 ||
            filters.qualifications.some((item) =>
                talent.qualifications.includes(item.label)
            );

        return (
            nameMatch &&
            universityMatch &&
            skillMatch &&
            languageMatch &&
            qualificationMatch
        );
    });

    const totalPages = Math.ceil(
        filteredTalents.length / itemsPerPage
    );

    const paginatedTalents = filteredTalents.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const toggleFavorite = (id) => {
        setFavorites((prev) =>
            prev.includes(id)
                ? prev.filter((item) => item !== id)
                : [...prev, id]
        );
    };

    const toggleShortlist = (id) => {
        setShortlisted((prev) =>
            prev.includes(id)
                ? prev.filter((item) => item !== id)
                : [...prev, id]
        );
    };

    return (
        <section className="min-h-screen">

            <div className="flex items-center justify-between mb-6">

                <h1 className="text-3xl font-bold text-[#101B2D] mt-2">
                    Find Talents
                </h1>

                <button
                    type="button"
                    onClick={() => setShowFilters(true)}
                    className="lg:hidden bg-blue-600 text-white px-4 py-2.5 rounded-lg flex items-center gap-2 font-semibold"
                >
                    <span>☰</span>
                    Filters
                </button>

            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)] gap-5">

                <aside className="hidden lg:block bg-white border-2 border-[#101B2D]  p-6 h-fit">

                    <h2 className="text-xl font-extrabold text-[#101B2D] mb-6">
                        Filters
                    </h2>

                    <FilterContent
                        languageOptions={languageOptions }
                        filters={filters}
                        handleChange={handleChange}
                        universityOptions={universityOptions}
                        setCurrentPage={setCurrentPage}
                        skillOptions={skillOptions}
                        qualificationOptions={qualificationOptions}
                        handleReset={handleReset}
                        setShowFilters={setShowFilters}
                    />

                </aside>

                <main className="min-w-0">

                    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">

                        {paginatedTalents.map((talent, idx) => (

                            <ProfileCard
                                key={idx}
                                talent={talent}
                                toggleFavorite={toggleFavorite}
                                favorites={favorites}
                                toggleShortlist={toggleShortlist}
                                shortlisted={shortlisted}
                            />

                        ))}

                    </div>

                    {filteredTalents.length === 0 && (
                        <div className="bg-white border-2 border-[#101B2D] p-10 text-center">
                            <h3 className="font-bold text-lg text-gray-700">
                                No students found
                            </h3>

                            <p className="text-sm text-gray-500 mt-2">
                                Try changing your filters.
                            </p>

                            <button
                                type="button"
                                onClick={handleReset}
                                className="mt-4 text-blue-600 font-semibold underline"
                            >
                                Clear all filters
                            </button>
                        </div>
                    )}

                    {filteredTalents.length > 0 && (
                        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-8">

                            <p className="font-bold text-[#101B2D]">
                                Showing {paginatedTalents.length} of{" "}
                                {filteredTalents.length} students
                            </p>

                            <div className="flex items-center gap-1">

                                <button
                                    type="button"
                                    disabled={currentPage <= 1}
                                    onClick={() =>
                                        setCurrentPage((prev) => prev - 1)
                                    }
                                    className="px-4 py-2 brutal-button"
                                >
                                    Previous
                                </button>

                                {Array.from(
                                    { length: totalPages },
                                    (_, index) => index + 1
                                ).map((page) => (
                                    <button
                                        type="button"
                                        key={page}
                                        onClick={() => setCurrentPage(page)}
                                        className={`px-4 py-2 brutal-button ${
                                            currentPage === page
                                                ? "bg-blue-600 text-white"
                                                : "bg-white text-gray-700"
                                        }`}
                                    >
                                        {page}
                                    </button>
                                ))}

                                <button
                                    type="button"
                                    disabled={currentPage >= totalPages}
                                    onClick={() =>
                                        setCurrentPage((prev) => prev + 1)
                                    }
                                    className="px-4 py-2 brutal-button"
                                >
                                    Next
                                </button>

                            </div>

                        </div>
                    )}

                </main>

            </div>

            {showFilters && (

                <div
                    className="fixed inset-0 z-50 bg-black/50 lg:hidden"
                    onClick={() => setShowFilters(false)}
                >

                    <div
                        className="absolute inset-x-0 bottom-0 top-6 bg-white rounded-t-2xl p-6 overflow-y-auto"
                        onClick={(e) => e.stopPropagation()}
                    >

                        {/* MODAL HEADER */}

                        <div className="flex justify-between items-center mb-6">

                            <h2 className="text-xl font-extrabold text-[#101B2D]">
                                Filters
                            </h2>

                            <button
                                type="button"
                                onClick={() => setShowFilters(false)}
                                className="text-3xl leading-none text-gray-700"
                            >
                                ×
                            </button>

                        </div>

                        {FilterContent()}

                    </div>

                </div>

            )}

        </section>
    );
}
