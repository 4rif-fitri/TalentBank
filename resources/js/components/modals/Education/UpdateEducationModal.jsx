
import { useEffect, useState } from "react";
import api from "@/shared/appApi.js";

import {
    AlertSuccess,
    AlertDanger,
} from "@/components/molecules/Alert/Index.jsx";

const ENROLLMENT_STATUS = [
    "Active",
    "Graduated",
    "Deferred",
    "Withdrawn",
];

const getResponseData = (response) => {
    const result = response?.data ?? response;
    return result?.data ?? result;
};

const UpdateEducationModal = ({
                                  isOpen,
                                  onClose,
                                  educationId,
                                  onUpdated,
                              }) => {
    const initialForm = {
        organization_id: "",
        programme_id: "",
        description: "",
        cgpa: "",
        start_date: "",
        end_date: "",
        enrollment_status: "",
    };

    const [form, setForm] = useState(initialForm);

    const [organizations, setOrganizations] = useState([]);
    const [programmes, setProgrammes] = useState([]);
    const [availableSkills, setAvailableSkills] = useState([]);

    // Skills
    const [selectedSkills, setSelectedSkills] = useState([]);
    const [deletedUserSkillIds, setDeletedUserSkillIds] = useState([]);

    // Media
    const [existingMedia, setExistingMedia] = useState([]);
    const [deletedMediaIds, setDeletedMediaIds] = useState([]);
    const [newMedia, setNewMedia] = useState([]);

    const [loading, setLoading] = useState(false);
    const [loadingProgrammes, setLoadingProgrammes] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [successAlert, setSuccessAlert] = useState(false);
    const [dangerAlert, setDangerAlert] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");

    // -----------------------------------------
    // Helpers
    // -----------------------------------------

    const getOrganizationId = (education) => {
        return (
            education?.programme?.organization_id ??
            education?.programme?.organization?.id ??
            ""
        );
    };

    const getUserSkillId = (item) => {
        return (
            item?.user_skill_id ??
            item?.pivot?.id ??
            item?.userSkillId ??
            null
        );
    };

    const getSkillId = (item) => {
        return (
            item?.skill_id ??
            item?.skill?.id ??
            item?.id ??
            null
        );
    };

    const getSkillName = (item) => {
        return (
            item?.skill?.skill_name ??
            item?.skill_name ??
            item?.name ??
            ""
        );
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

    // -----------------------------------------
    // Load organizations and skills
    // -----------------------------------------

    const loadOptions = async () => {
        try {
            const [organizationResponse, skillResponse] =
                await Promise.all([
                    api.get("/api/organizations"),
                    api.get("/api/skills"),
                ]);

            const organizationData =
                getResponseData(organizationResponse);

            const skillData =
                getResponseData(skillResponse);

            setOrganizations(
                Array.isArray(organizationData)
                    ? organizationData
                    : organizationData?.organizations ?? []
            );

            setAvailableSkills(
                Array.isArray(skillData)
                    ? skillData
                    : skillData?.skills ?? []
            );
        } catch (error) {
            console.error("Load options error:", error);

            setAlertMessage(
                "Failed to load organization and skills."
            );

            setDangerAlert(true);
        }
    };

    // -----------------------------------------
    // Load programmes by organization
    // -----------------------------------------

    const loadProgrammes = async (organizationId) => {
        if (!organizationId) {
            setProgrammes([]);
            return;
        }

        try {
            setLoadingProgrammes(true);

            const response = await api.get(
                `/api/programmes/getProgrammesByOrgId/${organizationId}`
            );

            const data = getResponseData(response);

            setProgrammes(
                Array.isArray(data)
                    ? data
                    : data?.programmes ?? []
            );
        } catch (error) {
            console.error("Load programmes error:", error);
            setProgrammes([]);
        } finally {
            setLoadingProgrammes(false);
        }
    };

    // -----------------------------------------
    // Load education by ID
    // -----------------------------------------

    const loadEducation = async () => {
        if (!educationId) return;

        try {
            setLoading(true);

            const response = await api.get(
                `/api/education/getEducationById/${educationId}`
            );

            const education = getResponseData(response);

            if (!education) {
                throw new Error("Education record not found.");
            }

            const organizationId = getOrganizationId(education);

            setForm({
                organization_id: String(organizationId),
                programme_id: String(education.programme_id ?? ""),
                description: education.description ?? "",
                cgpa: education.cgpa ?? "",
                start_date: education.start_date ?? "",
                end_date: education.end_date ?? "",
                enrollment_status:
                    education.enrollment_status ?? "",
            });

            // Existing skills
            const skills = (education.skills ?? []).map((item) => ({
                userSkillId: getUserSkillId(item),
                skillId: String(getSkillId(item) ?? ""),
                skillName: getSkillName(item),
                isExisting: true,
            }));

            setSelectedSkills(skills);
            setDeletedUserSkillIds([]);

            // Existing media
            setExistingMedia(education.media ?? []);
            setDeletedMediaIds([]);
            setNewMedia([]);

            if (organizationId) {
                await loadProgrammes(organizationId);
            }
        } catch (error) {
            console.error("Load education error:", error);

            setAlertMessage(
                error.response?.data?.message ??
                "Failed to load education details."
            );

            setDangerAlert(true);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isOpen && educationId) {
            loadOptions();
            loadEducation();
        }
    }, [isOpen, educationId]);

    // -----------------------------------------
    // Form handling
    // -----------------------------------------

    const handleChange = (event) => {
        const { name, value } = event.target;

        if (name === "organization_id") {
            setForm((previous) => ({
                ...previous,
                organization_id: value,
                programme_id: "",
            }));

            loadProgrammes(value);
            return;
        }

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // -----------------------------------------
    // Skills handling
    // -----------------------------------------

    const addSkill = () => {
        setSelectedSkills((previous) => [
            ...previous,
            {
                userSkillId: null,
                skillId: "",
                skillName: "",
                isExisting: false,
            },
        ]);
    };

    const handleSkillChange = (index, skillId) => {
        const selectedSkill = availableSkills.find(
            (skill) => String(skill.id) === String(skillId)
        );

        setSelectedSkills((previous) =>
            previous.map((item, itemIndex) =>
                itemIndex === index
                    ? {
                        ...item,
                        skillId,
                        skillName:
                            selectedSkill?.skill_name ?? "",
                    }
                    : item
            )
        );
    };

    const removeSkill = (index) => {
        const skill = selectedSkills[index];

        if (skill.isExisting && skill.userSkillId) {
            setDeletedUserSkillIds((previous) => [
                ...previous,
                Number(skill.userSkillId),
            ]);
        }

        setSelectedSkills((previous) =>
            previous.filter(
                (_, itemIndex) => itemIndex !== index
            )
        );
    };

    const getUsedSkillIds = (currentIndex) => {
        return selectedSkills
            .filter((_, index) => index !== currentIndex)
            .map((item) => String(item.skillId));
    };

    // -----------------------------------------
    // Media handling
    // -----------------------------------------

    const handleAddMedia = (event) => {
        const files = Array.from(event.target.files ?? []);

        const newItems = files.map((file) => ({
            file,
            preview: URL.createObjectURL(file),
        }));

        setNewMedia((previous) => [
            ...previous,
            ...newItems,
        ]);

        event.target.value = "";
    };

    const removeExistingMedia = (media) => {
        const mediaId = Number(media.id);

        setExistingMedia((previous) =>
            previous.filter(
                (item) => Number(item.id) !== mediaId
            )
        );

        if (mediaId) {
            setDeletedMediaIds((previous) => [
                ...previous,
                mediaId,
            ]);
        }
    };

    const removeNewMedia = (index) => {
        setNewMedia((previous) => {
            const item = previous[index];

            if (item?.preview) {
                URL.revokeObjectURL(item.preview);
            }

            return previous.filter(
                (_, itemIndex) => itemIndex !== index
            );
        });
    };

    // -----------------------------------------
    // Reset
    // -----------------------------------------

    const resetForm = () => {
        newMedia.forEach((item) => {
            if (item.preview) {
                URL.revokeObjectURL(item.preview);
            }
        });

        setForm(initialForm);
        setProgrammes([]);
        setSelectedSkills([]);
        setDeletedUserSkillIds([]);
        setExistingMedia([]);
        setDeletedMediaIds([]);
        setNewMedia([]);
    };

    const handleClose = () => {
        if (submitting) return;

        resetForm();
        onClose?.();
    };

    // -----------------------------------------
    // Submit update
    // -----------------------------------------

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!educationId) return;

        const validSkills = selectedSkills.filter(
            (item) => item.skillId
        );

        const newSkillIds = validSkills
            .filter((item) => !item.isExisting)
            .map((item) => Number(item.skillId));

        const updatedUserSkills = validSkills
            .filter(
                (item) =>
                    item.isExisting &&
                    item.userSkillId &&
                    item.skillId
            )
            .map((item) => ({
                id: Number(item.userSkillId),
                skill_id: Number(item.skillId),
            }));

        const formData = new FormData();

        formData.append("programme_id", form.programme_id);
        formData.append("description", form.description);
        formData.append("cgpa", form.cgpa);
        formData.append("start_date", form.start_date);
        formData.append("end_date", form.end_date);
        formData.append(
            "enrollment_status",
            form.enrollment_status
        );

        newSkillIds.forEach((id, index) => {
            formData.append(
                `new_skill_ids[${index}]`,
                id
            );
        });

        updatedUserSkills.forEach((item, index) => {
            formData.append(
                `updated_user_skills[${index}][id]`,
                item.id
            );

            formData.append(
                `updated_user_skills[${index}][skill_id]`,
                item.skill_id
            );
        });

        deletedUserSkillIds.forEach((id, index) => {
            formData.append(
                `deleted_user_skill_ids[${index}]`,
                id
            );
        });

        deletedMediaIds.forEach((id, index) => {
            formData.append(
                `deleted_media_ids[${index}]`,
                id
            );
        });

        newMedia.forEach((item, index) => {
            formData.append(
                `media[${index}][file]`,
                item.file
            );
        });

        try {
            setSubmitting(true);

            // Laravel multipart PUT method spoofing
            formData.append("_method", "PUT");

            await api.post(
                `/api/education/update/${educationId}`,
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            setAlertMessage(
                "Education updated successfully."
            );

            setSuccessAlert(true);

            onUpdated?.();

            resetForm();
            onClose?.();
        } catch (error) {
            console.error("Update education error:", error);

            setAlertMessage(
                error.response?.data?.message ??
                "Failed to update education."
            );

            setDangerAlert(true);
        } finally {
            setSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <>
            {/* Main Modal */}
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">

                <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto border-2 border-black bg-white shadow-[8px_8px_0_#171717]">

                    {/* Header */}
                    <div className="sticky top-0 z-20 flex items-center justify-between border-b-2 border-black bg-[#c5f36a] px-6 py-4">

                        <div>
                            <h2 className="text-xl font-black uppercase tracking-wide">
                                Update Education
                            </h2>

                            <p className="text-sm font-medium text-black/70">
                                Update your education information.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleClose}
                            className="flex h-9 w-9 items-center justify-center border-2 border-black bg-white text-xl font-black shadow-[3px_3px_0_#171717] transition active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                        >
                            ×
                        </button>
                    </div>

                    {loading ? (
                        <div className="flex min-h-[300px] items-center justify-center">
                            <p className="font-bold">
                                Loading education details...
                            </p>
                        </div>
                    ) : (
                        <form
                            onSubmit={handleSubmit}
                            className="space-y-6 p-6"
                        >

                            {/* Education Information */}
                            <section className="space-y-4">

                                <h3 className="border-b-2 border-black pb-2 text-sm font-black uppercase tracking-wider">
                                    Education Information
                                </h3>

                                {/* Organization */}
                                <div>
                                    <label className="mb-1.5 block text-sm font-bold">
                                        Organization
                                    </label>

                                    <select
                                        name="organization_id"
                                        value={form.organization_id}
                                        onChange={handleChange}
                                        required
                                        className="w-full border-2 border-black bg-white px-3 py-2.5 text-sm outline-none focus:bg-[#f5ffd9]"
                                    >
                                        <option value="">
                                            Select organization
                                        </option>

                                        {organizations.map((organization) => (
                                            <option
                                                key={organization.id}
                                                value={organization.id}
                                            >
                                                {organization.company_name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Programme */}
                                <div>
                                    <label className="mb-1.5 block text-sm font-bold">
                                        Programme
                                    </label>

                                    <select
                                        name="programme_id"
                                        value={form.programme_id}
                                        onChange={handleChange}
                                        required
                                        disabled={
                                            !form.organization_id ||
                                            loadingProgrammes
                                        }
                                        className="w-full border-2 border-black bg-white px-3 py-2.5 text-sm outline-none focus:bg-[#f5ffd9] disabled:bg-gray-100"
                                    >
                                        <option value="">
                                            {loadingProgrammes
                                                ? "Loading programmes..."
                                                : "Select programme"}
                                        </option>

                                        {programmes.map((programme) => (
                                            <option
                                                key={programme.id}
                                                value={programme.id}
                                            >
                                                {programme.programme_name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Description */}
                                <div>
                                    <label className="mb-1.5 block text-sm font-bold">
                                        Description
                                    </label>

                                    <textarea
                                        name="description"
                                        value={form.description}
                                        onChange={handleChange}
                                        rows={4}
                                        placeholder="Enter education description..."
                                        className="w-full resize-none border-2 border-black px-3 py-2.5 text-sm outline-none focus:bg-[#f5ffd9]"
                                    />
                                </div>

                                {/* CGPA */}
                                <div>
                                    <label className="mb-1.5 block text-sm font-bold">
                                        CGPA
                                    </label>

                                    <input
                                        type="number"
                                        name="cgpa"
                                        value={form.cgpa}
                                        onChange={handleChange}
                                        min="0"
                                        max="4"
                                        step="0.01"
                                        placeholder="e.g. 3.75"
                                        className="w-full border-2 border-black px-3 py-2.5 text-sm outline-none focus:bg-[#f5ffd9]"
                                    />
                                </div>

                                {/* Dates */}
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                    <div>
                                        <label className="mb-1.5 block text-sm font-bold">
                                            Start Date
                                        </label>

                                        <input
                                            type="date"
                                            name="start_date"
                                            value={form.start_date}
                                            onChange={handleChange}
                                            required
                                            className="w-full border-2 border-black px-3 py-2.5 text-sm outline-none focus:bg-[#f5ffd9]"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-sm font-bold">
                                            End Date
                                        </label>

                                        <input
                                            type="date"
                                            name="end_date"
                                            value={form.end_date}
                                            onChange={handleChange}
                                            min={form.start_date || undefined}
                                            required
                                            className="w-full border-2 border-black px-3 py-2.5 text-sm outline-none focus:bg-[#f5ffd9]"
                                        />
                                    </div>

                                </div>

                                {/* Enrollment Status */}
                                <div>
                                    <label className="mb-1.5 block text-sm font-bold">
                                        Enrollment Status
                                    </label>

                                    <select
                                        name="enrollment_status"
                                        value={form.enrollment_status}
                                        onChange={handleChange}
                                        required
                                        className="w-full border-2 border-black bg-white px-3 py-2.5 text-sm outline-none focus:bg-[#f5ffd9]"
                                    >
                                        <option value="">
                                            Select enrollment status
                                        </option>

                                        {ENROLLMENT_STATUS.map((status) => (
                                            <option
                                                key={status}
                                                value={status}
                                            >
                                                {status}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                            </section>

                            {/* Skills */}
                            <section className="space-y-3">

                                <div className="flex items-center justify-between border-b-2 border-black pb-2">

                                    <h3 className="text-sm font-black uppercase tracking-wider">
                                        Skills
                                    </h3>

                                    <button
                                        type="button"
                                        onClick={addSkill}
                                        className="brutal-button px-4 py-2 text-sm font-bold brutal-button px-4 py-2 text-sm font-bold"
                                    >
                                        + Add Skill
                                    </button>

                                </div>

                                {selectedSkills.length === 0 ? (
                                    <div className="border-2 border-dashed border-gray-400 px-4 py-6 text-center text-sm text-gray-500">
                                        No skills added yet.
                                    </div>
                                ) : (
                                    <div className="space-y-2">

                                        {selectedSkills.map((item, index) => {

                                            const usedSkillIds =
                                                getUsedSkillIds(index);

                                            return (
                                                <div
                                                    key={
                                                        item.userSkillId ??
                                                        `new-${index}`
                                                    }
                                                    className="flex items-center gap-2"
                                                >

                                                    <select
                                                        value={item.skillId}
                                                        onChange={(event) =>
                                                            handleSkillChange(
                                                                index,
                                                                event.target.value
                                                            )
                                                        }
                                                        className="min-w-0 flex-1 border-2 border-black bg-white px-3 py-2.5 text-sm outline-none focus:bg-[#f5ffd9]"
                                                    >
                                                        <option value="">
                                                            Select skill
                                                        </option>

                                                        {availableSkills.map((skill) => (
                                                            <option
                                                                key={skill.id}
                                                                value={skill.id}
                                                                disabled={usedSkillIds.includes(
                                                                    String(skill.id)
                                                                )}
                                                            >
                                                                {skill.skill_name}
                                                            </option>
                                                        ))}
                                                    </select>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            removeSkill(index)
                                                        }
                                                        className="flex h-[42px] w-[42px] shrink-0 items-center justify-center border-2 border-black bg-red-400 text-lg font-black shadow-[3px_3px_0_#171717] transition active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                                                    >
                                                        ×
                                                    </button>

                                                </div>
                                            );
                                        })}

                                    </div>
                                )}

                            </section>

                            {/* Media */}
                            <section className="space-y-3">

                                <div className="flex items-center justify-between border-b-2 border-black pb-2">

                                    <h3 className="text-sm font-black uppercase tracking-wider">
                                        Media
                                    </h3>

                                    <label className="brutal-button px-4 py-2 text-sm font-bold cursor-pointer">
                                        + Add Media

                                        <input
                                            type="file"
                                            accept="image/*"
                                            multiple
                                            onChange={handleAddMedia}
                                            className="hidden"
                                        />
                                    </label>

                                </div>

                                {existingMedia.length === 0 &&
                                    newMedia.length === 0 && (
                                        <div className="border-2 border-dashed border-gray-400 px-4 py-6 text-center text-sm text-gray-500">
                                            No media uploaded yet.
                                        </div>
                                    )}

                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">

                                    {/* Existing Media */}
                                    {existingMedia.map((media) => (
                                        <div
                                            key={media.id}
                                            className="group relative aspect-square overflow-hidden border-2 border-black bg-gray-100"
                                        >

                                            {getMediaUrl(media) ? (
                                                <img
                                                    src={getMediaUrl(media)}
                                                    alt="Education media"
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-full items-center justify-center text-xs text-gray-500">
                                                    Preview unavailable
                                                </div>
                                            )}

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    removeExistingMedia(media)
                                                }
                                                className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center brutal-button px-4 py-2 text-sm font-bold"
                                            >
                                                ×
                                            </button>

                                        </div>
                                    ))}

                                    {/* New Media */}
                                    {newMedia.map((item, index) => (
                                        <div
                                            key={`${item.file.name}-${index}`}
                                            className="group relative aspect-square overflow-hidden border-2 border-black bg-gray-100"
                                        >

                                            <img
                                                src={item.preview}
                                                alt={item.file.name}
                                                className="h-full w-full object-cover"
                                            />

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    removeNewMedia(index)
                                                }
                                                className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center border-2 border-black bg-red-400 font-black shadow-[2px_2px_0_#171717]"
                                            >
                                                ×
                                            </button>

                                        </div>
                                    ))}

                                </div>

                            </section>

                            {/* Footer */}
                            <div className="flex flex-col-reverse gap-3 border-t-2 border-black pt-5 sm:flex-row sm:justify-end">

                                <button
                                    type="button"
                                    onClick={handleClose}
                                    disabled={submitting}
                                    className="brutal-button px-4 py-2 text-sm font-bold"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="brutal-button px-4 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {submitting
                                        ? "Updating..."
                                        : "Save Changes"}
                                </button>

                            </div>

                        </form>
                    )}

                </div>
            </div>

            {/* Success Alert */}
            <AlertSuccess
                isOpen={successAlert}
                title="Success"
                message={alertMessage}
                onClose={() => setSuccessAlert(false)}
            />

            {/* Danger Alert */}
            <AlertDanger
                isOpen={dangerAlert}
                title="Error"
                message={alertMessage}
                onClose={() => setDangerAlert(false)}
            />

        </>
    );
};

export default UpdateEducationModal;
