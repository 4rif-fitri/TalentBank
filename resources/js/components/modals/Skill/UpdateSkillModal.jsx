
import { useEffect, useMemo, useState } from "react";
import {
    Plus,
    Pencil,
    Trash2,
    Check,
    X,
} from "lucide-react";

import api from "@/shared/appApi.js";

import {
    AlertSuccess,
    AlertDanger,
    AlertWarning,
    AlertConfirm,
} from "@/components/molecules/Alert/Index.jsx";

const UpdateSkillModal = ({
                              isOpen,
                              onClose,
                              profile,
                          }) => {
    const [skills, setSkills] = useState([]);
    const [userSkills, setUserSkills] = useState([]);

    const [selectedSkill, setSelectedSkill] = useState("");

    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [isLoading, setIsLoading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [alert, setAlert] = useState({
        type: null,
        title: "",
        message: "",
        userSkillId: null,
    });

    const sourceType = "user_profile";
    const sourceId = profile?.id;

    // =====================================================
    // ALERT HANDLERS
    // =====================================================

    const showAlert = (type, title, message) => {
        setAlert({
            type,
            title,
            message,
            userSkillId: null,
        });
    };

    const closeAlert = () => {
        setAlert({
            type: null,
            title: "",
            message: "",
            userSkillId: null,
        });
    };

    // =====================================================
    // INITIALIZE USER SKILLS
    // =====================================================

    useEffect(() => {
        if (isOpen) {
            setUserSkills(profile?.skills || []);
            setSelectedSkill("");
            setIsAdding(false);
            setEditingId(null);
        }
    }, [isOpen]);

    // =====================================================
    // FETCH MASTER SKILLS
    // GET /api/skills
    // =====================================================

    useEffect(() => {
        if (!isOpen) return;

        const fetchSkills = async () => {
            try {
                setIsLoading(true);

                const response = await api.get("/api/skills");

                const result =
                    response.data?.data ?? response.data;

                setSkills(Array.isArray(result) ? result : []);

            } catch (error) {
                console.error("Fetch skills error:", error);

                showAlert(
                    "danger",
                    "Loading Failed!",
                    error.response?.data?.message ||
                    "Unable to load skills."
                );
            } finally {
                setIsLoading(false);
            }
        };

        fetchSkills();
    }, [isOpen]);

    // =====================================================
    // AVAILABLE SKILLS
    // =====================================================

    const availableSkills = useMemo(() => {
        return skills.filter((skill) => {
            const alreadySelected = userSkills.some(
                (userSkill) => userSkill.id === skill.id
            );

            const currentlyEditing = userSkills.some(
                (userSkill) =>
                    String(userSkill.pivot?.id) === String(editingId) &&
                    userSkill.id === skill.id
            );

            return !alreadySelected || currentlyEditing;
        });
    }, [skills, userSkills, editingId]);

    // =====================================================
    // RESET FORM
    // =====================================================

    const resetForm = () => {
        setSelectedSkill("");
        setIsAdding(false);
        setEditingId(null);
    };

    // =====================================================
    // ADD SKILL
    // POST /api/skills/store
    // =====================================================

    const handleAddSkill = async () => {
        if (!selectedSkill || !sourceId) {
            showAlert(
                "warning",
                "Missing Information!",
                "Please select a skill first."
            );
            return;
        }

        try {
            setIsSubmitting(true);

            const response = await api.post("/api/skills/store", {
                source_type: sourceType,
                source_id: sourceId,
                skill_id: Number(selectedSkill),
            });

            const result =
                response.data?.data ?? response.data;

            const selectedSkillData = skills.find(
                (skill) => skill.id === Number(selectedSkill)
            );

            if (!selectedSkillData) {
                throw new Error(
                    "Selected skill could not be found."
                );
            }

            // Expected result: newly created user_skill pivot ID.
            const pivotData = result?.pivot ?? result;

            if (!pivotData?.id) {
                throw new Error(
                    "API response must contain the newly created user_skill ID."
                );
            }

            const newSkill = {
                ...selectedSkillData,
                pivot: {
                    ...pivotData,
                    id: pivotData.id,
                    skill_id: Number(selectedSkill),
                    source_id: sourceId,
                    source_type: sourceType,
                },
            };

            // Update local state only.
            setUserSkills((prev) => [
                ...prev,
                newSkill,
            ]);

            resetForm();

            showAlert(
                "success",
                "Skill Added!",
                `${selectedSkillData.skill_name} has been added successfully.`
            );

        } catch (error) {
            console.error("Add skill error:", error);

            showAlert(
                "danger",
                "Add Failed!",
                error.response?.data?.message ||
                error.message ||
                "Unable to add skill."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    // =====================================================
    // START EDITING
    // =====================================================

    const startEditing = (item) => {
        if (!item.pivot?.id) {
            showAlert(
                "danger",
                "Invalid Skill!",
                "Unable to identify this user skill record."
            );
            return;
        }

        setEditingId(item.pivot.id);
        setSelectedSkill(String(item.id));
        setIsAdding(false);
    };

    // =====================================================
    // UPDATE SKILL
    // PUT /api/skills/update/{id}
    // =====================================================

    const handleUpdateSkill = async () => {
        if (!selectedSkill || !editingId || !sourceId) {
            showAlert(
                "warning",
                "Missing Information!",
                "Please select a skill."
            );
            return;
        }

        try {
            setIsSubmitting(true);

            const response = await api.put(
                `/api/skills/update/${editingId}`,
                {
                    source_type: sourceType,
                    source_id: sourceId,
                    skill_id: Number(selectedSkill),
                }
            );

            const result =
                response.data?.data ?? response.data;

            const selectedSkillData = skills.find(
                (skill) => skill.id === Number(selectedSkill)
            );

            if (!selectedSkillData) {
                throw new Error(
                    "Selected skill could not be found."
                );
            }

            const updatedSkills = userSkills.map((item) => {
                if (
                    String(item.pivot?.id) !== String(editingId)
                ) {
                    return item;
                }

                return {
                    ...selectedSkillData,
                    pivot: {
                        ...item.pivot,
                        ...(result?.pivot ?? result),
                        id: item.pivot.id,
                        skill_id: Number(selectedSkill),
                        source_id: sourceId,
                        source_type: sourceType,
                    },
                };
            });

            // Update local state only.
            setUserSkills(updatedSkills);

            resetForm();

            showAlert(
                "success",
                "Skill Updated!",
                `${selectedSkillData.skill_name} has been updated successfully.`
            );

        } catch (error) {
            console.error("Update skill error:", error);

            showAlert(
                "danger",
                "Update Failed!",
                error.response?.data?.message ||
                error.message ||
                "Unable to update skill."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    // =====================================================
    // DELETE CONFIRMATION
    // =====================================================

    const confirmDeleteSkill = (userSkillId) => {
        if (!userSkillId) {
            showAlert(
                "danger",
                "Invalid Skill!",
                "Unable to identify this user skill record."
            );
            return;
        }

        setAlert({
            type: "confirm",
            title: "Delete Skill?",
            message: "Are you sure you want to remove this skill?",
            userSkillId,
        });
    };

    // =====================================================
    // DELETE SKILL
    // DELETE /api/skills/delete/{id}
    // =====================================================

    const handleDeleteSkill = async (userSkillId) => {
        try {
            setIsSubmitting(true);

            await api.delete(
                `/api/skills/delete/${userSkillId}`
            );

            // Update local state only.
            setUserSkills((prev) =>
                prev.filter(
                    (item) =>
                        String(item.pivot?.id) !== String(userSkillId)
                )
            );

            if (
                String(editingId) === String(userSkillId)
            ) {
                resetForm();
            }

            showAlert(
                "success",
                "Skill Deleted!",
                "The skill has been removed successfully."
            );

        } catch (error) {
            console.error("Delete skill error:", error);

            showAlert(
                "danger",
                "Delete Failed!",
                error.response?.data?.message ||
                "Unable to delete skill."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    // =====================================================
    // EXECUTE DELETE AFTER CONFIRMATION
    // =====================================================

    const executeDeleteSkill = async () => {
        const userSkillId = alert.userSkillId;

        closeAlert();

        if (!userSkillId) return;

        await handleDeleteSkill(userSkillId);
    };

    // =====================================================
    // CLOSE MODAL
    // =====================================================

    const handleClose = () => {
        if (isSubmitting) return;

        resetForm();
        closeAlert();
        onClose();
    };

    if (!isOpen) return null;

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <>
            {/* MAIN MODAL */}
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4">

                <div className="w-full max-w-2xl border-2 border-black bg-[#f1f0f5] shadow-[8px_8px_0px_#000]">

                    {/* HEADER */}
                    <div className="flex items-center justify-between border-b-2 border-black bg-white p-5">

                        <div>
                            <h2 className="text-xl font-black">
                                Manage Skills
                            </h2>

                            <p className="mt-1 text-sm font-medium text-gray-500">
                                Add, update or remove your skills.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={isSubmitting}
                            className="border-2 border-black bg-white p-2 hover:bg-gray-200 disabled:opacity-50"
                        >
                            <X size={20} />
                        </button>

                    </div>

                    {/* BODY */}
                    <div className="max-h-[65vh] space-y-5 overflow-y-auto p-5">

                        {/* ADD BUTTON */}
                        {!isAdding && editingId === null && (
                            <button
                                type="button"
                                onClick={() => setIsAdding(true)}
                                className="flex w-full items-center justify-center gap-2 border-2 border-black bg-[#c5f36a] px-4 py-3 font-black shadow-[3px_3px_0px_#000] transition hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
                            >
                                <Plus size={18} />
                                Add New Skill
                            </button>
                        )}

                        {/* ADD / EDIT FORM */}
                        {(isAdding || editingId !== null) && (
                            <div className="space-y-4 border-2 border-black bg-white p-4 shadow-[4px_4px_0px_#000]">

                                <div className="flex items-center justify-between">

                                    <h3 className="font-black">
                                        {editingId !== null
                                            ? "Update Skill"
                                            : "Add Skill"}
                                    </h3>

                                    <button
                                        type="button"
                                        onClick={resetForm}
                                        disabled={isSubmitting}
                                        className="border-2 border-black p-1 hover:bg-gray-100"
                                    >
                                        <X size={16} />
                                    </button>

                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-bold">
                                        Select Skill
                                    </label>

                                    <select
                                        value={selectedSkill}
                                        onChange={(e) =>
                                            setSelectedSkill(e.target.value)
                                        }
                                        disabled={isLoading || isSubmitting}
                                        className="w-full border-2 border-black bg-[#f1f0f5] px-3 py-3 font-medium outline-none focus:ring-2 focus:ring-[#c5f36a]"
                                    >
                                        <option value="">
                                            {isLoading
                                                ? "Loading skills..."
                                                : "Choose a skill"}
                                        </option>

                                        {availableSkills.map((skill) => (
                                            <option
                                                key={skill.id}
                                                value={skill.id}
                                            >
                                                {skill.skill_name}
                                                {skill.skill_category
                                                    ? ` - ${skill.skill_category}`
                                                    : ""}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="flex gap-3">

                                    <button
                                        type="button"
                                        onClick={resetForm}
                                        disabled={isSubmitting}
                                        className="flex flex-1 items-center justify-center gap-2 border-2 border-black bg-white px-4 py-2 font-black hover:bg-gray-100"
                                    >
                                        <X size={16} />
                                        Cancel
                                    </button>

                                    <button
                                        type="button"
                                        onClick={
                                            editingId !== null
                                                ? handleUpdateSkill
                                                : handleAddSkill
                                        }
                                        disabled={
                                            isSubmitting ||
                                            isLoading ||
                                            !selectedSkill
                                        }
                                        className="flex flex-1 items-center justify-center gap-2 border-2 border-black bg-[#c5f36a] px-4 py-2 font-black shadow-[3px_3px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <Check size={16} />

                                        {isSubmitting
                                            ? "Saving..."
                                            : editingId !== null
                                                ? "Update Skill"
                                                : "Add Skill"}
                                    </button>

                                </div>
                            </div>
                        )}

                        {/* SKILL LIST */}
                        <div className="space-y-3">

                            <div className="flex items-center justify-between">

                                <h3 className="font-black">
                                    Your Skills
                                </h3>

                                <span className="border-2 border-black bg-white px-3 py-1 text-xs font-black">
                                    {userSkills.length} Skills
                                </span>

                            </div>

                            {isLoading && skills.length === 0 ? (

                                <div className="border-2 border-black bg-white p-8 text-center">
                                    <p className="font-bold">
                                        Loading skills...
                                    </p>
                                </div>

                            ) : userSkills.length === 0 ? (

                                <div className="border-2 border-dashed border-gray-400 bg-white p-8 text-center">

                                    <p className="font-bold text-gray-500">
                                        No skills added yet.
                                    </p>

                                    <p className="mt-1 text-sm text-gray-400">
                                        Add your first skill to get started.
                                    </p>

                                </div>

                            ) : (

                                userSkills.map((item) => (

                                    <div
                                        key={item.pivot?.id ?? item.id}
                                        className="flex items-center justify-between gap-3 border-2 border-black bg-white p-4 shadow-[3px_3px_0px_#000]"
                                    >

                                        <div className="flex min-w-0 items-center gap-3">

                                            <div className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-black bg-[#c5f36a]">

                                                {item.icon_class_name ? (
                                                    <i
                                                        className={`${item.icon_class_name} text-xl`}
                                                    />
                                                ) : (
                                                    <Check size={20} />
                                                )}

                                            </div>

                                            <div className="min-w-0">

                                                <h4 className="truncate font-black">
                                                    {item.skill_name}
                                                </h4>

                                                <p className="truncate text-xs font-medium text-gray-500">
                                                    {item.skill_category || "Uncategorized"}
                                                </p>

                                            </div>

                                        </div>

                                        <div className="flex shrink-0 gap-2">

                                            <button
                                                type="button"
                                                onClick={() => startEditing(item)}
                                                disabled={isSubmitting}
                                                className="border-2 border-black bg-white p-2 hover:bg-[#c5f36a] disabled:opacity-50"
                                                title="Edit skill"
                                            >
                                                <Pencil size={16} />
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    confirmDeleteSkill(item.pivot?.id)
                                                }
                                                disabled={isSubmitting}
                                                className="border-2 border-black bg-white p-2 hover:bg-red-300 disabled:opacity-50"
                                                title="Delete skill"
                                            >
                                                <Trash2 size={16} />
                                            </button>

                                        </div>

                                    </div>

                                ))

                            )}

                        </div>

                    </div>

                    {/* FOOTER */}
                    <div className="flex justify-end border-t-2 border-black bg-white p-4">

                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={isSubmitting}
                            className="border-2 border-black bg-[#c5f36a] px-6 py-2 font-black shadow-[3px_3px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none disabled:opacity-50"
                        >
                            Done
                        </button>

                    </div>

                </div>
            </div>

            {/* ALERT COMPONENTS */}
            <AlertSuccess
                isOpen={alert.type === "success"}
                title={alert.title}
                message={alert.message}
                onClose={closeAlert}
            />

            <AlertDanger
                isOpen={alert.type === "danger"}
                title={alert.title}
                message={alert.message}
                onClose={closeAlert}
            />

            <AlertWarning
                isOpen={alert.type === "warning"}
                title={alert.title}
                message={alert.message}
                onClose={closeAlert}
            />

            <AlertConfirm
                isOpen={alert.type === "confirm"}
                title={alert.title}
                message={alert.message}
                confirmText="Delete"
                cancelText="Cancel"
                onConfirm={executeDeleteSkill}
                onClose={closeAlert}
            />

        </>
    );
};

export default UpdateSkillModal;
