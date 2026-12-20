
import { useEffect, useState } from "react";
import api from "@/shared/appApi.js";

import {
    AlertSuccess,
    AlertDanger,
} from "@/components/molecules/Alert/Index.jsx";

const initialForm = {
    organization_id: "",
    programme_id: "",
    description: "",
    cgpa: "",
    start_date: "",
    end_date: "",
    enrollment_status: "",
};

const getResponseData = (response) => {
    const result = response?.data ?? response;
    return result?.data ?? result;
};

const CreateEducationModal = ({
                                  isOpen,
                                  onClose,
                                  onCreated,
                              }) => {
    const [form, setForm] = useState(initialForm);

    const [organizations, setOrganizations] = useState([]);
    const [programmes, setProgrammes] = useState([]);
    const [skills, setSkills] = useState([]);

    const [selectedSkills, setSelectedSkills] = useState([]);
    const [media, setMedia] = useState([]);

    const [loading, setLoading] = useState(false);
    const [loadingProgrammes, setLoadingProgrammes] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [successAlert, setSuccessAlert] = useState(false);
    const [errorAlert, setErrorAlert] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    // =========================
    // GET INITIAL DATA
    // =========================

    useEffect(() => {
        if (isOpen) {
            getInitialData();
        }
    }, [isOpen]);

    const getInitialData = async () => {
        try {
            setLoading(true);

            const [
                organizationResponse,
                skillResponse,
            ] = await Promise.all([
                api.get("/api/organizations"),
                api.get("/api/skills"),
            ]);

            setOrganizations(
                getResponseData(organizationResponse) ?? []
            );

            setSkills(
                getResponseData(skillResponse) ?? []
            );

        } catch (error) {
            console.error("Get education form data error:", error);

            setErrorMessage(
                "Unable to load education form data."
            );

            setErrorAlert(true);

        } finally {
            setLoading(false);
        }
    };

    // =========================
    // GET PROGRAMMES
    // =========================

    const getProgrammesByOrgId = async (organizationId) => {
        if (!organizationId) {
            setProgrammes([]);
            return;
        }

        try {
            setLoadingProgrammes(true);

            const response = await api.get(
                `/api/programmes/getProgrammesByOrgId/${organizationId}`
            );

            setProgrammes(
                getResponseData(response) ?? []
            );

        } catch (error) {
            console.error("Get programmes error:", error);

            setProgrammes([]);

            setErrorMessage("Unable to load programmes.");
            setErrorAlert(true);

        } finally {
            setLoadingProgrammes(false);
        }
    };

    // =========================
    // FORM HANDLERS
    // =========================

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleOrganizationChange = (e) => {
        const organizationId = e.target.value;

        setForm((prev) => ({
            ...prev,
            organization_id: organizationId,
            programme_id: "",
        }));

        setProgrammes([]);

        getProgrammesByOrgId(organizationId);
    };

    // =========================
    // SKILL HANDLERS
    // =========================

    const addSkill = () => {
        setSelectedSkills((prev) => [
            ...prev,
            "",
        ]);
    };

    const updateSkill = (index, skillId) => {
        setSelectedSkills((prev) =>
            prev.map((item, i) =>
                i === index ? skillId : item
            )
        );
    };

    const removeSkill = (index) => {
        setSelectedSkills((prev) =>
            prev.filter((_, i) => i !== index)
        );
    };

    // =========================
    // MEDIA HANDLERS
    // =========================

    const addMedia = (e) => {
        const files = Array.from(e.target.files ?? []);

        setMedia((prev) => [
            ...prev,
            ...files,
        ]);

        e.target.value = "";
    };

    const removeMedia = (index) => {
        setMedia((prev) =>
            prev.filter((_, i) => i !== index)
        );
    };

    // =========================
    // RESET FORM
    // =========================

    const resetForm = () => {
        setForm(initialForm);
        setSelectedSkills([]);
        setMedia([]);
        setProgrammes([]);
    };

    const handleClose = () => {
        if (submitting) return;

        resetForm();
        onClose();
    };

    // =========================
    // SUBMIT
    // =========================

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSubmitting(true);

            const formData = new FormData();

            formData.append(
                "programme_id",
                form.programme_id
            );

            formData.append(
                "description",
                form.description
            );

            if (form.cgpa !== "") {
                formData.append("cgpa", form.cgpa);
            }

            formData.append(
                "start_date",
                form.start_date
            );

            formData.append(
                "end_date",
                form.end_date
            );

            formData.append(
                "enrollment_status",
                form.enrollment_status
            );

            // Skills
            selectedSkills
                .filter(Boolean)
                .forEach((skillId) => {
                    formData.append(
                        "new_skill_ids[]",
                        skillId
                    );
                });

            // Media
            media.forEach((file, index) => {
                formData.append(`media[${index}][file]`, file);
            });
            await api.post(
                "/api/education/store",
                formData
            );

            resetForm();

            setSuccessAlert(true);

            onClose();

            onCreated?.();

        } catch (error) {
            console.error("Create education error:", error);

            const message =
                error.response?.data?.message ??
                "Unable to create education record.";

            setErrorMessage(message);
            setErrorAlert(true);

        } finally {
            setSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <>
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">

                <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden border-2 border-black bg-white shadow-[8px_8px_0_#171717]">

                    {/* HEADER */}
                    <div className="flex shrink-0 items-center justify-between border-b-2 border-black bg-[#c5f36a] p-5">

                        <div>
                            <h2 className="text-2xl font-black">
                                Add Education
                            </h2>

                            <p className="text-sm font-medium">
                                Add your educational background.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleClose}
                            className="border-2 border-black bg-white px-3 py-1 font-black hover:bg-black hover:text-white"
                        >
                            X
                        </button>

                    </div>

                    {/* BODY */}
                    <div className="overflow-y-auto p-6">

                        {loading ? (

                            <div className="py-10 text-center font-bold">
                                Loading form data...
                            </div>

                        ) : (

                            <form
                                id="createEducationForm"
                                onSubmit={handleSubmit}
                                className="space-y-5"
                            >

                                {/* ORGANIZATION */}
                                <div className="space-y-2">

                                    <label className="block text-sm font-black">
                                        Institution / Organization *
                                    </label>

                                    <select
                                        value={form.organization_id}
                                        onChange={handleOrganizationChange}
                                        required
                                        className="w-full border-2 border-black bg-white p-3 font-semibold outline-none"
                                    >
                                        <option value="">
                                            Select institution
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

                                {/* PROGRAMME */}
                                <div className="space-y-2">

                                    <label className="block text-sm font-black">
                                        Programme *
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
                                        className="w-full border-2 border-black bg-white p-3 font-semibold outline-none disabled:bg-gray-100"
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

                                {/* DESCRIPTION */}
                                <div className="space-y-2">

                                    <label className="block text-sm font-black">
                                        Description
                                    </label>

                                    <textarea
                                        name="description"
                                        value={form.description}
                                        onChange={handleChange}
                                        rows={3}
                                        placeholder="Describe your education..."
                                        className="w-full border-2 border-black p-3 outline-none"
                                    />

                                </div>

                                {/* CGPA */}
                                <div className="space-y-2">

                                    <label className="block text-sm font-black">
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
                                        placeholder="Example: 3.75"
                                        className="w-full border-2 border-black p-3 outline-none"
                                    />

                                </div>

                                {/* DATE */}
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                                    <div className="space-y-2">

                                        <label className="block text-sm font-black">
                                            Start Date *
                                        </label>

                                        <input
                                            type="date"
                                            name="start_date"
                                            value={form.start_date}
                                            onChange={handleChange}
                                            required
                                            className="w-full border-2 border-black p-3 outline-none"
                                        />

                                    </div>

                                    <div className="space-y-2">

                                        <label className="block text-sm font-black">
                                            End Date *
                                        </label>

                                        <input
                                            type="date"
                                            name="end_date"
                                            value={form.end_date}
                                            onChange={handleChange}
                                            min={form.start_date || undefined}
                                            required
                                            className="w-full border-2 border-black p-3 outline-none"
                                        />

                                    </div>

                                </div>

                                {/* ENROLLMENT STATUS */}
                                <div className="space-y-2">
                                    <label className="block text-sm font-black">
                                        Enrollment Status *
                                    </label>

                                    <select
                                        name="enrollment_status"
                                        value={form.enrollment_status}
                                        onChange={handleChange}
                                        required
                                        className="w-full border-2 border-black bg-white p-3 font-semibold outline-none"
                                    >
                                        <option value="">Select enrollment status</option>

                                        <option value="Active">Active</option>
                                        <option value="Graduated">Graduated</option>
                                        <option value="Deferred">Deferred</option>
                                        <option value="Withdrawn">Withdrawn</option>
                                    </select>
                                </div>

                                {/* SKILL */}
                                <div className="space-y-3">

                                    <div className="flex items-center justify-between">

                                        <label className="font-black">
                                            Skill
                                        </label>

                                        <button
                                            type="button"
                                            onClick={addSkill}
                                            className="border border-blue-500 px-3 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50"
                                        >
                                            + Add Skill
                                        </button>

                                    </div>

                                    {selectedSkills.map((skillId, index) => (

                                        <div
                                            key={index}
                                            className="flex gap-2"
                                        >

                                            <select
                                                value={skillId}
                                                onChange={(e) =>
                                                    updateSkill(
                                                        index,
                                                        e.target.value
                                                    )
                                                }
                                                className="w-full border border-gray-300 bg-white px-3 py-2 outline-none"
                                            >

                                                <option value="">
                                                    Select Skill
                                                </option>

                                                {skills.map((skill) => (

                                                    <option
                                                        key={skill.id}
                                                        value={skill.id}
                                                        disabled={selectedSkills.some(
                                                            (selected, i) =>
                                                                i !== index &&
                                                                Number(selected) ===
                                                                Number(skill.id)
                                                        )}
                                                    >
                                                        {skill.skill_name}
                                                    </option>

                                                ))}

                                            </select>

                                            <button
                                                type="button"
                                                onClick={() => removeSkill(index)}
                                                className="border border-red-500 px-4 text-red-500 hover:bg-red-50"
                                            >
                                                <i className="fa-solid fa-trash" />
                                            </button>

                                        </div>

                                    ))}

                                </div>

                                {/* MEDIA */}
                                <div className="space-y-3">

                                    <div className="flex items-center justify-between">

                                        <label className="font-black">
                                            Media
                                        </label>

                                        <label className="cursor-pointer border border-blue-500 px-3 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50">

                                            + Add Media

                                            <input
                                                type="file"
                                                accept="image/*"
                                                multiple
                                                hidden
                                                onChange={addMedia}
                                            />

                                        </label>

                                    </div>

                                    <div className="flex flex-wrap gap-3">

                                        {media.map((file, index) => (

                                            <div
                                                key={`${file.name}-${index}`}
                                                className="relative h-24 w-24 border border-gray-300"
                                            >

                                                <img
                                                    src={URL.createObjectURL(file)}
                                                    alt={file.name}
                                                    className="h-full w-full object-cover"
                                                />

                                                <button
                                                    type="button"
                                                    onClick={() => removeMedia(index)}
                                                    className="absolute -right-1 -top-1 bg-red-500 px-2 py-1 text-xs font-bold text-white"
                                                >
                                                    X
                                                </button>

                                            </div>

                                        ))}

                                    </div>

                                </div>

                            </form>

                        )}

                    </div>

                    {/* FOOTER */}
                    {!loading && (

                        <div className="flex shrink-0 justify-end gap-3 border-t-2 border-black bg-white p-5">

                            <button
                                type="button"
                                onClick={handleClose}
                                disabled={submitting}
                                className="brutal-button px-5 py-2 font-bold"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                form="createEducationForm"
                                disabled={submitting}
                                className="brutal-button bg-[#c5f36a] px-5 py-2 font-black disabled:opacity-50"
                            >
                                {submitting
                                    ? "Saving..."
                                    : "Save Education"}
                            </button>

                        </div>

                    )}

                </div>

            </div>

            <AlertSuccess
                isOpen={successAlert}
                title="Success"
                message="Education added successfully."
                onClose={() => setSuccessAlert(false)}
            />

            <AlertDanger
                isOpen={errorAlert}
                title="Error"
                message={errorMessage}
                onClose={() => setErrorAlert(false)}
            />

        </>
    );
};

export default CreateEducationModal;
