
import { useEffect, useState } from "react";
import { X, GraduationCap, Building2, CalendarDays, Award, BookOpen, Image as ImageIcon } from "lucide-react";

import api from "@/shared/appApi.js";

const getResponseData = (response) => {
    const result = response?.data ?? response;
    return result?.data ?? result;
};

const getMediaUrl = (media) => {
    return (
        media?.url ??
        media?.file_url ??
        media?.media_url ??
        media?.path ??
        ""
    );
};

const getSkillName = (item) => {
    return (
        item?.skill?.skill_name ??
        item?.skill_name ??
        item?.name ??
        "Unknown Skill"
    );
};

const formatDate = (date) => {
    if (!date) return "-";

    return new Date(`${date}T00:00:00`).toLocaleDateString(
        "en-GB",
        {
            day: "2-digit",
            month: "short",
            year: "numeric",
        }
    );
};

const ViewEducationModal = ({
                                isOpen,
                                onClose,
                                educationId,
                            }) => {
    const [education, setEducation] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const loadEducation = async () => {
        if (!educationId) return;

        try {
            setLoading(true);
            setError("");

            const response = await api.get(
                `/api/education/getEducationById/${educationId}`
            );

            const data = getResponseData(response);

            setEducation(data);
        } catch (error) {
            console.error("Load education error:", error);

            setError(
                error.response?.data?.message ??
                "Failed to load education details."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isOpen && educationId) {
            loadEducation();
        }

        if (!isOpen) {
            setEducation(null);
            setError("");
        }
    }, [isOpen, educationId]);

    if (!isOpen) return null;

    const organization = education?.programme?.organization;
    const programme = education?.programme;
    const qualification = programme?.qualification;
    const fieldOfStudy = programme?.field_of_study;

    const skills = education?.skills ?? [];
    const media = education?.media ?? [];

    const getStatusStyle = (status) => {
        switch (status) {
            case "Active":
                return "bg-[#c5f36a]";

            case "Graduated":
                return "bg-blue-200";

            case "Deferred":
                return "bg-yellow-200";

            case "Withdrawn":
                return "bg-red-200";

            default:
                return "bg-gray-200";
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">

            <div className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden border-2 border-black bg-[#f8f8f5] shadow-[8px_8px_0_#171717]">

                {/* Header */}
                <div className="flex items-center justify-between border-b-2 border-black bg-[#c5f36a] px-6 py-5">

                    <div className="flex items-center gap-3">

                        <div className="flex h-11 w-11 items-center justify-center border-2 border-black bg-white">
                            <GraduationCap size={24} />
                        </div>

                        <div>
                            <h2 className="text-xl font-black uppercase tracking-wide">
                                Education Details
                            </h2>

                            <p className="text-xs font-semibold text-black/60">
                                Education record information
                            </p>
                        </div>

                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="flex h-9 w-9 items-center justify-center border-2 border-black bg-white shadow-[3px_3px_0_#171717] transition active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                    >
                        <X size={20} strokeWidth={3} />
                    </button>

                </div>

                {/* Content */}
                <div className="overflow-y-auto p-6">

                    {loading ? (
                        <div className="flex min-h-[300px] items-center justify-center">
                            <div className="text-center">
                                <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-black border-t-transparent" />

                                <p className="font-bold">
                                    Loading education details...
                                </p>
                            </div>
                        </div>
                    ) : error ? (
                        <div className="border-2 border-red-500 bg-red-100 p-5 text-center">
                            <p className="font-bold text-red-700">
                                {error}
                            </p>
                        </div>
                    ) : education ? (
                        <div className="space-y-5">

                            {/* Programme Overview */}
                            <section className="border-2 border-black bg-white shadow-[4px_4px_0_#171717]">

                                <div className="border-b-2 border-black bg-[#e8f5c8] px-5 py-3">
                                    <p className="text-xs font-black uppercase tracking-widest">
                                        Programme Overview
                                    </p>
                                </div>

                                <div className="space-y-4 p-5">

                                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">

                                        {/* Organization Logo */}
                                        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden border-2 border-black bg-gray-100">
                                            {organization?.organization_logo ? (
                                                <img
                                                    src={organization.organization_logo}
                                                    alt={organization.company_name}
                                                    className="h-full w-full object-contain"
                                                />
                                            ) : (
                                                <Building2 size={28} />
                                            )}
                                        </div>

                                        <div className="min-w-0 flex-1">

                                            <p className="mb-1 text-xs font-bold uppercase text-gray-500">
                                                Organization
                                            </p>

                                            <h3 className="text-lg font-black">
                                                {organization?.company_name ?? "-"}
                                            </h3>

                                            <p className="mt-1 text-sm text-gray-500">
                                                {programme?.programme_code
                                                    ? `Programme Code: ${programme.programme_code}`
                                                    : "No programme code"}
                                            </p>

                                        </div>

                                        <span
                                            className={`w-fit shrink-0 border-2 border-black px-3 py-1 text-xs font-black uppercase ${getStatusStyle(
                                                education.enrollment_status
                                            )}`}
                                        >
                                            {education.enrollment_status ?? "-"}
                                        </span>

                                    </div>

                                    <div className="border-t border-dashed border-gray-300 pt-4">

                                        <p className="mb-1 text-xs font-bold uppercase text-gray-500">
                                            Programme Name
                                        </p>

                                        <h3 className="text-xl font-black">
                                            {programme?.programme_name ?? "-"}
                                        </h3>

                                        <div className="mt-3 flex flex-wrap gap-2">

                                            {programme?.programme_level && (
                                                <span className="border border-black bg-gray-100 px-3 py-1 text-xs font-bold">
                                                    {programme.programme_level}
                                                </span>
                                            )}

                                            {qualification?.name && (
                                                <span className="border border-black bg-gray-100 px-3 py-1 text-xs font-bold">
                                                    {qualification.name}
                                                </span>
                                            )}

                                        </div>

                                    </div>

                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                                        <div className="bg-gray-50 p-3">
                                            <p className="mb-1 text-xs font-bold uppercase text-gray-500">
                                                Field of Study
                                            </p>

                                            <p className="font-bold">
                                                {fieldOfStudy?.name ?? "-"}
                                            </p>
                                        </div>

                                        <div className="bg-gray-50 p-3">
                                            <p className="mb-1 text-xs font-bold uppercase text-gray-500">
                                                Duration
                                            </p>

                                            <p className="font-bold">
                                                {programme?.duration_years
                                                    ? `${programme.duration_years} Year(s)`
                                                    : "-"}
                                            </p>
                                        </div>

                                    </div>

                                </div>

                            </section>

                            {/* CGPA and Dates */}
                            <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                                {/* CGPA */}
                                <div className="border-2 border-black bg-[#c5f36a] p-4 shadow-[4px_4px_0_#171717]">

                                    <div className="mb-3 flex items-center justify-between">
                                        <Award size={22} />

                                        <span className="text-xs font-black uppercase">
                                            Academic
                                        </span>
                                    </div>

                                    <p className="text-xs font-bold uppercase">
                                        CGPA
                                    </p>

                                    <h3 className="mt-1 text-3xl font-black">
                                        {education.cgpa ?? "-"}
                                        <span className="text-sm">
                                            /4.00
                                        </span>
                                    </h3>

                                </div>

                                {/* Start Date */}
                                <div className="border-2 border-black bg-white p-4 shadow-[4px_4px_0_#171717]">

                                    <div className="mb-3 flex items-center justify-between">
                                        <CalendarDays size={22} />

                                        <span className="text-xs font-black uppercase text-gray-400">
                                            Start
                                        </span>
                                    </div>

                                    <p className="text-xs font-bold uppercase text-gray-500">
                                        Start Date
                                    </p>

                                    <h3 className="mt-1 text-lg font-black">
                                        {formatDate(education.start_date)}
                                    </h3>

                                </div>

                                {/* End Date */}
                                <div className="border-2 border-black bg-white p-4 shadow-[4px_4px_0_#171717]">

                                    <div className="mb-3 flex items-center justify-between">
                                        <CalendarDays size={22} />

                                        <span className="text-xs font-black uppercase text-gray-400">
                                            End
                                        </span>
                                    </div>

                                    <p className="text-xs font-bold uppercase text-gray-500">
                                        End Date
                                    </p>

                                    <h3 className="mt-1 text-lg font-black">
                                        {formatDate(education.end_date)}
                                    </h3>

                                </div>

                            </section>

                            {/* Description */}
                            <section className="border-2 border-black bg-white shadow-[4px_4px_0_#171717]">

                                <div className="flex items-center gap-2 border-b-2 border-black bg-gray-100 px-5 py-3">
                                    <BookOpen size={18} />

                                    <h3 className="text-xs font-black uppercase tracking-widest">
                                        Description
                                    </h3>
                                </div>

                                <div className="p-5">

                                    <p className="whitespace-pre-line text-sm leading-7 text-gray-700">
                                        {education.description || "No description provided."}
                                    </p>

                                </div>

                            </section>

                            {/* Skills */}
                            <section className="border-2 border-black bg-white shadow-[4px_4px_0_#171717]">

                                <div className="flex items-center justify-between border-b-2 border-black bg-gray-100 px-5 py-3">

                                    <h3 className="text-xs font-black uppercase tracking-widest">
                                        Skills
                                    </h3>

                                    <span className="border border-black bg-[#c5f36a] px-2 py-1 text-xs font-black">
                                        {skills.length}
                                    </span>

                                </div>

                                <div className="p-5">

                                    {skills.length > 0 ? (
                                        <div className="flex flex-wrap gap-2">

                                            {skills.map((item, index) => (
                                                <span
                                                    key={
                                                        item.id ??
                                                        item.skill_id ??
                                                        index
                                                    }
                                                    className="border-2 border-black bg-[#f5ffd9] px-3 py-2 text-sm font-bold"
                                                >
                                                    {getSkillName(item)}
                                                </span>
                                            ))}

                                        </div>
                                    ) : (
                                        <p className="text-sm text-gray-500">
                                            No skills added.
                                        </p>
                                    )}

                                </div>

                            </section>

                            {/* Media Gallery */}
                            <section className="border-2 border-black bg-white shadow-[4px_4px_0_#171717]">

                                <div className="flex items-center justify-between border-b-2 border-black bg-gray-100 px-5 py-3">

                                    <div className="flex items-center gap-2">
                                        <ImageIcon size={18} />

                                        <h3 className="text-xs font-black uppercase tracking-widest">
                                            Media Gallery
                                        </h3>
                                    </div>

                                    <span className="border border-black bg-[#c5f36a] px-2 py-1 text-xs font-black">
                                        {media.length}
                                    </span>

                                </div>

                                <div className="p-5">

                                    {media.length > 0 ? (
                                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">

                                            {media.map((item, index) => {
                                                const imageUrl =
                                                    getMediaUrl(item);

                                                return (
                                                    <div
                                                        key={item.id ?? index}
                                                        className="aspect-square overflow-hidden border-2 border-black bg-gray-100"
                                                    >
                                                        {imageUrl ? (
                                                            <img
                                                                src={imageUrl}
                                                                alt={`Education media ${index + 1}`}
                                                                className="h-full w-full object-cover transition duration-300 hover:scale-105"
                                                            />
                                                        ) : (
                                                            <div className="flex h-full items-center justify-center text-xs text-gray-500">
                                                                Preview unavailable
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}

                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center gap-2 py-6 text-gray-400">
                                            <ImageIcon size={30} />

                                            <p className="text-sm">
                                                No media uploaded.
                                            </p>
                                        </div>
                                    )}

                                </div>

                            </section>

                        </div>
                    ) : null}

                </div>

                {/* Footer */}
                <div className="flex justify-end border-t-2 border-black bg-white px-6 py-4">

                    <button
                        type="button"
                        onClick={onClose}
                        className="brutal-button bg-[#c5f36a]"
                    >
                        Close
                    </button>

                </div>

            </div>
        </div>
    );
};

export default ViewEducationModal;
