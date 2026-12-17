
import { useEffect, useState } from "react";

import api from "@/shared/appApi.js";

import ProfileCard from "@/components/molecules/ProfileCard/Index.jsx";
import FilterContent from "@/components/molecules/FilterContent/Index.jsx";

import {
    SuccessAlertModal,
    ConfirmAlertModal,
} from "@/components/modals/AlertModal/Index.jsx";

const API = {
    organizations: "/api/organizations/",
    languages: "/api/languages/",
    skills: "/api/skills/",
    qualifications: "/api/programmes/getAllQualifications",

    talents: "/api/profile/getAllStudentUserProfiles",

    profile: (id) =>
        `/api/profile/getProfileDataByProfileId/${id}`,

    positions: (id) =>
        `/api/positions/org/${id}`,

    shortlistedPositions: (profileId, orgId) =>
        `/api/shortlists/getShortlistedPositionIds/${profileId}/org/${orgId}`,

    storeShortlist: "/api/shortlists/store",

    toggleLike: "/api/profile/toggleLike",
};

const initialFilters = {
    name: "",
    university: [],
    skill: [],
    language: [],
    qualifications: [],
};

// ==========================================
// HELPER FUNCTIONS
// ==========================================

const getResponseData = (response) => {
    return response?.data?.data ?? response?.data ?? {};
};

const getArrayData = (data) => {
    if (Array.isArray(data)) return data;

    if (Array.isArray(data?.data)) {
        return data.data;
    }

    return [];
};

const getOptionList = (data, valueKey, labelKey) => {
    if (!Array.isArray(data)) return [];

    return data.map((item) => ({
        value: String(item[valueKey]),
        label: item[labelKey],
    }));
};

const getLabels = (items, keys) => {
    if (!Array.isArray(items)) return [];

    return items
        .map((item) => {
            if (typeof item === "string") return item;

            for (const key of keys) {
                if (item?.[key]) return item[key];
            }

            return "";
        })
        .filter(Boolean);
};

// ==========================================
// NORMALIZE TALENT
// ==========================================

const normalizeTalent = (student) => {
    const profile = student.user_profile ?? student.profile ?? {};
    const user = student.user ?? profile.user ?? {};

    const university =
        student.university ??
        student.organization?.company_name ??
        student.organization?.name ??
        student.organizations?.[0]?.company_name ??
        "";

    const profileId =
        student.user_profile_id ??
        student.id ??
        profile.id;

    return {
        ...student,

        id: profileId,
        user_profile_id: profileId,

        name:
            student.name ??
            user.name ??
            profile.name ??
            "Unknown",

        course:
            student.course ??
            student.programme?.name ??
            student.programme?.programme_name ??
            student.program?.name ??
            "",

        university:
            typeof university === "string"
                ? university
                : university?.company_name ?? university?.name ?? "",

        skills: getLabels(
            student.skills ?? profile.skills,
            ["skill_name", "name"]
        ),

        languages: getLabels(
            student.languages ?? profile.languages,
            ["language_name", "name"]
        ),

        qualifications: getLabels(
            student.qualifications ?? profile.qualifications,
            ["name", "qualification_name"]
        ),
    };
};

// ==========================================
// ORGANIZATION HELPERS
// ==========================================

const getOrganizationId = (org) => {
    return org?.organization?.id ?? org?.organization_id;
};

const getOrganizationName = (org) => {
    return (
        org?.organization?.company_name ??
        org?.company_name ??
        org?.organization?.name ??
        "Organization"
    );
};

export default function LikeTalent() {

    // ==========================================
    // FILTER STATES
    // ==========================================

    const [filters, setFilters] = useState(initialFilters);

    const [universityOptions, setUniversityOptions] = useState([]);
    const [skillOptions, setSkillOptions] = useState([]);
    const [languageOptions, setLanguageOptions] = useState([]);
    const [qualificationOptions, setQualificationOptions] = useState([]);

    const [showFilters, setShowFilters] = useState(false);

    // ==========================================
    // TALENT STATES
    // ==========================================

    const [talents, setTalents] = useState([]);
    const [favorites, setFavorites] = useState([]);

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalTalents, setTotalTalents] = useState(0);
    const [perPage, setPerPage] = useState(6);

    const [isLoading, setIsLoading] = useState(false);

    // ==========================================
    // SHORTLIST STATES
    // ==========================================

    const [organizationWithPosition, setOrganizationWithPosition] = useState([]);
    const [modalOrganizations, setModalOrganizations] = useState([]);

    const [showShortlistModal, setShowShortlistModal] = useState(false);

    const [selectedCandidate, setSelectedCandidate] = useState(null);
    const [selectedPositionId, setSelectedPositionId] = useState("");

    const [shortlisted, setShortlisted] = useState([]);

    const [isLoadingPositions, setIsLoadingPositions] = useState(false);
    const [isSavingShortlist, setIsSavingShortlist] = useState(false);

    const [shortlistError, setShortlistError] = useState("");

    // ==========================================
    // ALERT STATES
    // ==========================================

    const [showConfirmAlert, setShowConfirmAlert] = useState(false);
    const [confirmAction, setConfirmAction] = useState(null);

    const [showSuccessAlert, setShowSuccessAlert] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");

    // ==========================================
    // LOAD FILTER OPTIONS
    // ==========================================

    const loadFilterOptions = async () => {
        try {
            const results = await Promise.allSettled([
                api.get(API.organizations),
                api.get(API.languages),
                api.get(API.skills),
                api.get(API.qualifications),
            ]);

            const organizations =
                results[0].status === "fulfilled"
                    ? getArrayData(getResponseData(results[0].value))
                    : [];

            const languages =
                results[1].status === "fulfilled"
                    ? getArrayData(getResponseData(results[1].value))
                    : [];

            const skills =
                results[2].status === "fulfilled"
                    ? getArrayData(getResponseData(results[2].value))
                    : [];

            const qualifications =
                results[3].status === "fulfilled"
                    ? getArrayData(getResponseData(results[3].value))
                    : [];

            setUniversityOptions(
                getOptionList(organizations, "id", "company_name")
            );

            setLanguageOptions(
                getOptionList(languages, "id", "language_name")
            );

            setSkillOptions(
                getOptionList(skills, "id", "skill_name")
            );

            setQualificationOptions(
                getOptionList(qualifications, "id", "name")
            );

        } catch (error) {
            console.error("Failed to load filter options:", error);
        }
    };

    // ==========================================
    // LOAD LIKED TALENTS
    // ==========================================

    const loadTalents = async (page = 1, selectedFilters = filters) => {
        setIsLoading(true);

        try {
            const params = {
                name: selectedFilters.name || "",

                organizations: selectedFilters.university.map(
                    (item) => item.value
                ),

                skills: selectedFilters.skill.map(
                    (item) => item.value
                ),

                languages: selectedFilters.language.map(
                    (item) => item.value
                ),

                qualifications: selectedFilters.qualifications.map(
                    (item) => item.value
                ),

                page,

                // ONLY RETURN LIKED TALENTS
                return_liked: true,
            };

            const response = await api.get(API.talents, {
                params,
            });

            const result = getResponseData(response);
            const records = getArrayData(result);

            const normalizedTalents = records.map(normalizeTalent);

            setTalents(normalizedTalents);

            setFavorites(
                normalizedTalents.map((talent) => talent.id)
            );

            setCurrentPage(result.current_page ?? page);
            setTotalPages(result.last_page ?? 1);
            setTotalTalents(result.total ?? records.length);
            setPerPage(result.per_page ?? 6);

        } catch (error) {
            console.error("Failed to load liked talents:", error);

            setTalents([]);
            setFavorites([]);
            setTotalTalents(0);
            setTotalPages(1);

        } finally {
            setIsLoading(false);
        }
    };

    // ==========================================
    // LOAD RECRUITER PROFILE AND POSITIONS
    // ==========================================

    const loadRecruiterPositions = async () => {

        const recruiterProfileId = window.appConfig?.id;

        if (!recruiterProfileId) {
            throw new Error("Recruiter profile ID not found.");
        }

        const profileResponse = await api.get(
            API.profile(recruiterProfileId)
        );

        const recruiterProfile = getResponseData(profileResponse);

        const organizationUsers =
            recruiterProfile?.organization_users ?? [];

        const results = await Promise.all(
            organizationUsers.map(async (org) => {

                const organizationId = getOrganizationId(org);

                if (!organizationId) {
                    return {
                        org,
                        position: [],
                    };
                }

                try {
                    const response = await api.get(
                        API.positions(organizationId)
                    );

                    return {
                        org,
                        position: getArrayData(
                            getResponseData(response)
                        ),
                    };

                } catch (error) {
                    console.error(
                        "Failed to load organization positions:",
                        error
                    );

                    return {
                        org,
                        position: [],
                    };
                }
            })
        );

        setOrganizationWithPosition(results);

        return results;
    };

    // ==========================================
    // INITIAL LOAD
    // ==========================================

    useEffect(() => {
        loadFilterOptions();

        loadTalents(1, initialFilters);

        loadRecruiterPositions().catch((error) => {
            console.error("Failed to load recruiter positions:", error);
        });
    }, []);

    // ==========================================
    // FILTER HANDLERS
    // ==========================================

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFilters((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleFilter = () => {
        setCurrentPage(1);

        loadTalents(1, filters);

        setShowFilters(false);
    };

    const handleReset = () => {
        setFilters({ ...initialFilters });

        setCurrentPage(1);

        loadTalents(1, initialFilters);
    };

    // ==========================================
    // PAGINATION
    // ==========================================

    const handlePageChange = (page) => {
        if (page < 1 || page > totalPages) return;

        loadTalents(page, filters);
    };

    // ==========================================
    // UNLIKE TALENT
    // ==========================================

    const toggleFavorite = async (id) => {
        try {
            const formData = new FormData();

            formData.append("liked_user_profile_id", id);

            await api.post(API.toggleLike, formData);

            const updatedTalents = talents.filter(
                (talent) => String(talent.id) !== String(id)
            );

            const updatedTotal = Math.max(0, totalTalents - 1);

            setTalents(updatedTalents);

            setFavorites((prev) =>
                prev.filter(
                    (item) => String(item) !== String(id)
                )
            );

            setTotalTalents(updatedTotal);

            if (updatedTalents.length === 0 && currentPage > 1) {
                loadTalents(currentPage - 1, filters);
            } else {
                setTotalPages(
                    Math.max(
                        1,
                        Math.ceil(updatedTotal / perPage)
                    )
                );
            }

        } catch (error) {
            console.error("Failed to unlike talent:", error);
        }
    };

    // ==========================================
    // OPEN SHORTLIST MODAL
    // ==========================================

    const toggleShortlist = async (candidate) => {

        if (!candidate) return;

        const candidateId =
            candidate.user_profile_id ?? candidate.id;

        if (!candidateId) {
            setShortlistError("Candidate not found.");
            return;
        }

        setSelectedCandidate({
            ...candidate,
            id: candidateId,
            user_profile_id: candidateId,
        });

        setSelectedPositionId("");
        setShortlistError("");
        setModalOrganizations([]);

        setShowShortlistModal(true);
        setIsLoadingPositions(true);

        try {
            let organizations = organizationWithPosition;

            if (organizations.length === 0) {
                organizations = await loadRecruiterPositions();
            }

            const results = await Promise.all(
                organizations.map(async (data) => {

                    const organizationId = getOrganizationId(data.org);

                    if (!organizationId) {
                        return {
                            ...data,
                            shortlistedPositionIds: [],
                        };
                    }

                    const response = await api.get(
                        API.shortlistedPositions(
                            candidateId,
                            organizationId
                        )
                    );

                    const ids = getArrayData(
                        getResponseData(response)
                    );

                    return {
                        ...data,

                        shortlistedPositionIds: ids.map((item) =>
                            Number(
                                typeof item === "object"
                                    ? item.id ?? item.position_id
                                    : item
                            )
                        ),
                    };
                })
            );

            setModalOrganizations(results);

        } catch (error) {
            console.error("Failed to load shortlist positions:", error);

            setShortlistError(
                error.response?.data?.message ??
                "Failed to load positions."
            );

        } finally {
            setIsLoadingPositions(false);
        }
    };

    // ==========================================
    // REQUEST SAVE SHORTLIST
    // ==========================================

    const handleRequestSaveShortlist = () => {

        if (!selectedCandidate?.id) {
            setShortlistError("Candidate not found.");
            return;
        }

        if (!selectedPositionId) {
            setShortlistError("Please select a position.");
            return;
        }

        setConfirmAction({
            type: "shortlist",
            title: "Add to Shortlist?",
            message: `Are you sure you want to add ${selectedCandidate.name} to your shortlist?`,
            confirmText: "Confirm",
        });

        setShowConfirmAlert(true);
    };

    // ==========================================
    // SAVE SHORTLIST
    // ==========================================

    const handleConfirmSaveShortlist = async () => {

        const candidateId =
            selectedCandidate?.user_profile_id ??
            selectedCandidate?.id;

        if (!candidateId || !selectedPositionId) {
            setShowConfirmAlert(false);
            setShortlistError("Please select a position.");
            return;
        }

        setIsSavingShortlist(true);

        try {
            const response = await api.post(
                API.storeShortlist,
                {
                    user_profile_id: candidateId,
                    position_id: Number(selectedPositionId),
                }
            );

            // UPDATE SHORTLIST STATE
            setShortlisted((prev) =>
                prev.includes(candidateId)
                    ? prev
                    : [...prev, candidateId]
            );

            // CLOSE MODALS
            setShowConfirmAlert(false);
            setShowShortlistModal(false);

            setSelectedCandidate(null);
            setSelectedPositionId("");
            setModalOrganizations([]);

            // SUCCESS ALERT
            setSuccessMessage(
                response.data?.message ??
                "User profile shortlisted successfully."
            );

            setShowSuccessAlert(true);

        } catch (error) {
            console.error("Failed to save shortlist:", error);

            setShowConfirmAlert(false);

            setShortlistError(
                error.response?.data?.message ??
                "Something went wrong."
            );

        } finally {
            setIsSavingShortlist(false);
        }
    };

    // ==========================================
    // CLOSE MODALS
    // ==========================================

    const closeShortlistModal = () => {

        if (isSavingShortlist) return;

        setShowShortlistModal(false);

        setSelectedCandidate(null);
        setSelectedPositionId("");
        setModalOrganizations([]);
        setShortlistError("");
    };

    const closeConfirmAlert = () => {

        if (isSavingShortlist) return;

        setShowConfirmAlert(false);
        setConfirmAction(null);
    };

    // ==========================================
    // FILTER PROPS
    // ==========================================

    const filterContentProps = {
        filters,
        setFilters,
        handleChange,

        universityOptions,
        skillOptions,
        languageOptions,
        qualificationOptions,

        handleReset,
        handleFilter,

        setCurrentPage,
    };

    // ==========================================
    // RETURN
    // ==========================================

    return (
        <section className="min-h-screen">

            {/* HEADER */}
            <div className="flex items-center justify-between mb-6">

                <h1 className="text-3xl font-bold text-[#101B2D] mt-2">
                    Liked Talents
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

                {/* FILTER PANEL */}
                <aside className="hidden lg:block bg-white border-2 border-[#101B2D] p-6 h-fit">

                    <h2 className="text-xl font-extrabold text-[#101B2D] mb-6">
                        Filters
                    </h2>

                    <FilterContent {...filterContentProps} />

                </aside>

                {/* LIKED TALENTS */}
                <main className="min-w-0">

                    {isLoading ? (

                        <div className="bg-white border-2 border-[#101B2D] p-10 text-center font-bold">
                            Loading liked talents...
                        </div>

                    ) : (

                        <>
                            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">

                                {talents.map((talent) => (

                                    <ProfileCard
                                        key={talent.id}
                                        talent={talent}
                                        toggleFavorite={toggleFavorite}
                                        favorites={favorites}
                                        toggleShortlist={toggleShortlist}
                                        shortlisted={shortlisted}
                                    />

                                ))}

                            </div>

                            {talents.length === 0 && (

                                <div className="bg-white border-2 border-[#101B2D] p-10 text-center">

                                    <h3 className="font-bold text-lg text-gray-700">
                                        No liked students found
                                    </h3>

                                    <p className="text-sm text-gray-500 mt-2">
                                        Students you like will appear here.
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

                            {/* PAGINATION */}
                            {talents.length > 0 && (

                                <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-8">

                                    <p className="font-bold text-[#101B2D]">
                                        Showing {talents.length} of {totalTalents} liked students
                                    </p>

                                    <div className="flex items-center gap-1">

                                        <button
                                            type="button"
                                            disabled={currentPage <= 1}
                                            onClick={() =>
                                                handlePageChange(currentPage - 1)
                                            }
                                            className="px-4 py-2 brutal-button disabled:opacity-50"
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
                                                onClick={() =>
                                                    handlePageChange(page)
                                                }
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
                                                handlePageChange(currentPage + 1)
                                            }
                                            className="px-4 py-2 brutal-button disabled:opacity-50"
                                        >
                                            Next
                                        </button>

                                    </div>

                                </div>

                            )}

                        </>

                    )}

                </main>

            </div>

            {/* MOBILE FILTER */}
            {showFilters && (

                <div
                    className="fixed inset-0 z-50 bg-black/50 lg:hidden"
                    onClick={() => setShowFilters(false)}
                >

                    <div
                        className="absolute inset-x-0 bottom-0 top-6 bg-white rounded-t-2xl p-6 overflow-y-auto"
                        onClick={(e) => e.stopPropagation()}
                    >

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

                        <FilterContent {...filterContentProps} />

                    </div>

                </div>

            )}

            {/* ================================== */}
            {/* SHORTLIST MODAL */}
            {/* ================================== */}

            {showShortlistModal && (

                <div
                    className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
                    onClick={closeShortlistModal}
                >

                    <div
                        className="w-full max-w-lg bg-white border-2 border-[#101B2D] shadow-[4px_4px_0px_#000] p-6"
                        onClick={(e) => e.stopPropagation()}
                    >

                        {/* MODAL HEADER */}
                        <div className="flex items-center justify-between mb-6">

                            <h2 className="text-xl font-extrabold text-[#101B2D]">
                                Add to Shortlist
                            </h2>

                            <button
                                type="button"
                                onClick={closeShortlistModal}
                                disabled={isSavingShortlist}
                                className="text-3xl leading-none text-gray-700"
                            >
                                ×
                            </button>

                        </div>

                        {/* CANDIDATE NAME */}
                        <div className="mb-5">

                            <label className="block text-sm font-bold text-gray-600 mb-2">
                                Candidate Name
                            </label>

                            <input
                                type="text"
                                value={selectedCandidate?.name ?? ""}
                                readOnly
                                className="w-full border-2 border-[#101B2D] px-3 py-3 bg-gray-100 outline-none"
                            />

                        </div>

                        {/* POSITION */}
                        <div className="mb-5">

                            <label className="block text-sm font-bold text-gray-600 mb-2">
                                Position
                            </label>

                            <select
                                value={selectedPositionId}
                                onChange={(e) =>
                                    setSelectedPositionId(e.target.value)
                                }
                                disabled={isLoadingPositions}
                                className="w-full border-2 border-[#101B2D] px-3 py-3 outline-none bg-white"
                            >

                                <option value="">
                                    {isLoadingPositions
                                        ? "Loading positions..."
                                        : "Select Position"}
                                </option>

                                {modalOrganizations.map((data, index) => {

                                    const positions = data.position ?? [];

                                    if (positions.length === 0) return null;

                                    return (

                                        <optgroup
                                            key={
                                                getOrganizationId(data.org) ?? index
                                            }
                                            label={getOrganizationName(data.org)}
                                        >

                                            {positions.map((position) => {

                                                const isAdded =
                                                    data.shortlistedPositionIds?.includes(
                                                        Number(position.id)
                                                    );

                                                return (

                                                    <option
                                                        key={position.id}
                                                        value={position.id}
                                                        disabled={isAdded}
                                                    >
                                                        {position.position_title}
                                                        {isAdded ? " (Added)" : ""}
                                                    </option>

                                                );
                                            })}

                                        </optgroup>

                                    );
                                })}

                            </select>

                        </div>

                        {/* ERROR MESSAGE */}
                        {shortlistError && (

                            <p className="text-sm text-red-600 font-semibold mb-4">
                                {shortlistError}
                            </p>

                        )}

                        {!isLoadingPositions &&
                            modalOrganizations.every(
                                (item) => !item.position?.length
                            ) && (

                                <p className="text-sm text-gray-500 mb-4">
                                    No organization positions found.
                                </p>

                            )}

                        {/* MODAL FOOTER */}
                        <div className="flex justify-end gap-3 mt-6">

                            <button
                                type="button"
                                onClick={closeShortlistModal}
                                disabled={isSavingShortlist}
                                className="px-5 py-2.5 border-2 border-[#101B2D] font-bold bg-white disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={handleRequestSaveShortlist}
                                disabled={
                                    isSavingShortlist ||
                                    isLoadingPositions
                                }
                                className="px-5 py-2.5 border-2 border-[#101B2D] font-bold bg-[#c5f36a] shadow-[2px_2px_0px_#000] disabled:opacity-50"
                            >
                                Save
                            </button>

                        </div>

                    </div>

                </div>

            )}

            {/* ================================== */}
            {/* CONFIRM ALERT */}
            {/* ================================== */}

            <ConfirmAlertModal
                isOpen={showConfirmAlert}
                action={confirmAction}
                isLoading={isSavingShortlist}
                onConfirm={handleConfirmSaveShortlist}
                onCancel={closeConfirmAlert}
            />

            {/* ================================== */}
            {/* SUCCESS ALERT */}
            {/* ================================== */}

            <SuccessAlertModal
                isOpen={showSuccessAlert}
                message={successMessage}
                onClose={() => setShowSuccessAlert(false)}
            />

        </section>
    );
}
