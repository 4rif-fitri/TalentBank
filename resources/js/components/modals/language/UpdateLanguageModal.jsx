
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

const PROFICIENCY_LEVELS = [
    "Beginner",
    "Elementary",
    "Intermediate",
    "Upper Intermediate",
    "Advanced",
    "Native",
];

const UpdateLanguageModal = ({
                                 isOpen,
                                 onClose,
                                 profile,
                             }) => {
    const [languages, setLanguages] = useState([]);
    const [userLanguages, setUserLanguages] = useState([]);

    const [selectedLanguage, setSelectedLanguage] = useState("");
    const [proficiencyLevel, setProficiencyLevel] = useState("");

    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [isLoading, setIsLoading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [alert, setAlert] = useState({
        type: null,
        title: "",
        message: "",
        userLanguageId: null,
    });

    const userProfileId = profile?.id;

    // =====================================================
    // ALERT HANDLERS
    // =====================================================

    const showAlert = (type, title, message) => {
        setAlert({
            type,
            title,
            message,
            userLanguageId: null,
        });
    };

    const closeAlert = () => {
        setAlert({
            type: null,
            title: "",
            message: "",
            userLanguageId: null,
        });
    };

    // =====================================================
    // INITIALIZE USER LANGUAGES
    // =====================================================

    useEffect(() => {
        if (isOpen) {
            setUserLanguages(profile?.languages || []);
            setSelectedLanguage("");
            setProficiencyLevel("");
            setIsAdding(false);
            setEditingId(null);
        }
    }, [isOpen]);

    // =====================================================
    // FETCH AVAILABLE LANGUAGES
    // GET /api/languages
    // =====================================================

    useEffect(() => {
        if (!isOpen) return;

        const fetchLanguages = async () => {
            try {
                setIsLoading(true);

                const response = await api.get("/api/languages");

                const result =
                    response.data?.data ?? response.data;

                setLanguages(
                    Array.isArray(result) ? result : []
                );
            } catch (error) {
                console.error("Fetch languages error:", error);

                showAlert(
                    "danger",
                    "Loading Failed!",
                    error.response?.data?.message ||
                    "Unable to load languages."
                );
            } finally {
                setIsLoading(false);
            }
        };

        fetchLanguages();
    }, [isOpen]);

    // =====================================================
    // AVAILABLE LANGUAGES
    // =====================================================

    const availableLanguages = useMemo(() => {
        return languages.filter((language) => {
            const alreadySelected = userLanguages.some(
                (item) =>
                    Number(item.language_id ?? item.language?.id) ===
                    Number(language.id)
            );

            const currentlyEditing = userLanguages.some(
                (item) =>
                    String(item.id) === String(editingId) &&
                    Number(item.language_id ?? item.language?.id) ===
                    Number(language.id)
            );

            return !alreadySelected || currentlyEditing;
        });
    }, [languages, userLanguages, editingId]);

    // =====================================================
    // RESET FORM
    // =====================================================

    const resetForm = () => {
        setSelectedLanguage("");
        setProficiencyLevel("");
        setIsAdding(false);
        setEditingId(null);
    };

    // =====================================================
    // ADD LANGUAGE
    // POST /api/languages/store
    // =====================================================

    const handleAddLanguage = async () => {
        if (!selectedLanguage || !proficiencyLevel) {
            showAlert(
                "warning",
                "Missing Information!",
                "Please select a language and proficiency level."
            );
            return;
        }

        try {
            setIsSubmitting(true);

            const response = await api.post(
                "/api/languages/store",
                {
                    language_id: Number(selectedLanguage),
                    proficiency_level: proficiencyLevel,
                }
            );

            const result =
                response.data?.data ?? response.data;

            const selectedLanguageData = languages.find(
                (language) =>
                    Number(language.id) === Number(selectedLanguage)
            );

            if (!selectedLanguageData) {
                throw new Error(
                    "Selected language could not be found."
                );
            }

            // API should return the newly created user_languages record.
            if (!result?.id) {
                throw new Error(
                    "API response must contain the newly created user language ID."
                );
            }

            const newUserLanguage = {
                ...result,
                id: result.id,
                user_profile_id: result.user_profile_id ?? userProfileId,
                language_id: Number(selectedLanguage),
                proficiency_level: proficiencyLevel,
                language: result.language ?? selectedLanguageData,
            };

            // Update local state only.
            setUserLanguages((prev) => [
                ...prev,
                newUserLanguage,
            ]);

            resetForm();

            showAlert(
                "success",
                "Language Added!",
                `${selectedLanguageData.language_name} has been added successfully.`
            );

        } catch (error) {
            console.error("Add language error:", error);

            showAlert(
                "danger",
                "Add Failed!",
                error.response?.data?.message ||
                error.message ||
                "Unable to add language."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    // =====================================================
    // START EDITING
    // =====================================================

    const startEditing = (item) => {
        if (!item.id) {
            showAlert(
                "danger",
                "Invalid Language!",
                "Unable to identify this user language record."
            );
            return;
        }

        setEditingId(item.id);
        setSelectedLanguage(
            String(item.language_id ?? item.language?.id ?? "")
        );
        setProficiencyLevel(item.proficiency_level || "");
        setIsAdding(false);
    };

    // =====================================================
    // UPDATE LANGUAGE
    // PUT /api/languages/update/{id}
    // =====================================================

    const handleUpdateLanguage = async () => {
        if (!selectedLanguage || !proficiencyLevel || !editingId) {
            showAlert(
                "warning",
                "Missing Information!",
                "Please select a language and proficiency level."
            );
            return;
        }

        try {
            setIsSubmitting(true);

            const response = await api.put(
                `/api/languages/update/${editingId}`,
                {
                    language_id: Number(selectedLanguage),
                    proficiency_level: proficiencyLevel,
                }
            );

            const result =
                response.data?.data ?? response.data;

            const selectedLanguageData = languages.find(
                (language) =>
                    Number(language.id) === Number(selectedLanguage)
            );

            if (!selectedLanguageData) {
                throw new Error(
                    "Selected language could not be found."
                );
            }

            const updatedLanguage = {
                ...result,
                id: editingId,
                user_profile_id: result.user_profile_id ?? userProfileId,
                language_id: Number(selectedLanguage),
                proficiency_level: proficiencyLevel,
                language: result.language ?? selectedLanguageData,
            };

            // Update local state only.
            setUserLanguages((prev) =>
                prev.map((item) =>
                    String(item.id) === String(editingId)
                        ? updatedLanguage
                        : item
                )
            );

            resetForm();

            showAlert(
                "success",
                "Language Updated!",
                `${selectedLanguageData.language_name} has been updated successfully.`
            );

        } catch (error) {
            console.error("Update language error:", error);

            showAlert(
                "danger",
                "Update Failed!",
                error.response?.data?.message ||
                error.message ||
                "Unable to update language."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    // =====================================================
    // DELETE CONFIRMATION
    // =====================================================

    const confirmDeleteLanguage = (userLanguageId) => {
        if (!userLanguageId) {
            showAlert(
                "danger",
                "Invalid Language!",
                "Unable to identify this user language record."
            );
            return;
        }

        setAlert({
            type: "confirm",
            title: "Delete Language?",
            message: "Are you sure you want to remove this language?",
            userLanguageId,
        });
    };

    // =====================================================
    // DELETE LANGUAGE
    // DELETE /api/languages/delete/{id}
    // =====================================================

    const handleDeleteLanguage = async (userLanguageId) => {
        try {
            setIsSubmitting(true);

            await api.delete(
                `/api/languages/delete/${userLanguageId}`
            );

            // Update local state only.
            setUserLanguages((prev) =>
                prev.filter(
                    (item) =>
                        String(item.id) !== String(userLanguageId)
                )
            );

            if (
                String(editingId) === String(userLanguageId)
            ) {
                resetForm();
            }

            showAlert(
                "success",
                "Language Deleted!",
                "The language has been removed successfully."
            );

        } catch (error) {
            console.error("Delete language error:", error);

            showAlert(
                "danger",
                "Delete Failed!",
                error.response?.data?.message ||
                "Unable to delete language."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    // =====================================================
    // EXECUTE DELETE AFTER CONFIRMATION
    // =====================================================

    const executeDeleteLanguage = async () => {
        const userLanguageId = alert.userLanguageId;

        closeAlert();

        if (!userLanguageId) return;

        await handleDeleteLanguage(userLanguageId);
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
                                Manage Languages
                            </h2>

                            <p className="mt-1 text-sm font-medium text-gray-500">
                                Add, update or remove your languages.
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
                                Add New Language
                            </button>
                        )}

                        {/* ADD / EDIT FORM */}
                        {(isAdding || editingId !== null) && (
                            <div className="space-y-4 border-2 border-black bg-white p-4 shadow-[4px_4px_0px_#000]">

                                <div className="flex items-center justify-between">

                                    <h3 className="font-black">
                                        {editingId !== null
                                            ? "Update Language"
                                            : "Add Language"}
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

                                {/* LANGUAGE */}
                                <div>
                                    <label className="mb-2 block text-sm font-bold">
                                        Select Language
                                    </label>

                                    <select
                                        value={selectedLanguage}
                                        onChange={(e) =>
                                            setSelectedLanguage(e.target.value)
                                        }
                                        disabled={isLoading || isSubmitting}
                                        className="w-full border-2 border-black bg-[#f1f0f5] px-3 py-3 font-medium outline-none focus:ring-2 focus:ring-[#c5f36a]"
                                    >
                                        <option value="">
                                            {isLoading
                                                ? "Loading languages..."
                                                : "Choose a language"}
                                        </option>

                                        {availableLanguages.map((language) => (
                                            <option
                                                key={language.id}
                                                value={language.id}
                                            >
                                                {language.language_name}
                                                {language.language_code
                                                    ? ` (${language.language_code})`
                                                    : ""}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* PROFICIENCY LEVEL */}
                                <div>
                                    <label className="mb-2 block text-sm font-bold">
                                        Proficiency Level
                                    </label>

                                    <select
                                        value={proficiencyLevel}
                                        onChange={(e) =>
                                            setProficiencyLevel(e.target.value)
                                        }
                                        disabled={isSubmitting}
                                        className="w-full border-2 border-black bg-[#f1f0f5] px-3 py-3 font-medium outline-none focus:ring-2 focus:ring-[#c5f36a]"
                                    >
                                        <option value="">
                                            Choose proficiency level
                                        </option>

                                        {PROFICIENCY_LEVELS.map((level) => (
                                            <option
                                                key={level}
                                                value={level}
                                            >
                                                {level}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* FORM ACTIONS */}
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
                                                ? handleUpdateLanguage
                                                : handleAddLanguage
                                        }
                                        disabled={
                                            isSubmitting ||
                                            isLoading ||
                                            !selectedLanguage ||
                                            !proficiencyLevel
                                        }
                                        className="flex flex-1 items-center justify-center gap-2 border-2 border-black bg-[#c5f36a] px-4 py-2 font-black shadow-[3px_3px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <Check size={16} />

                                        {isSubmitting
                                            ? "Saving..."
                                            : editingId !== null
                                                ? "Update Language"
                                                : "Add Language"}
                                    </button>

                                </div>
                            </div>
                        )}

                        {/* LANGUAGE LIST */}
                        <div className="space-y-3">

                            <div className="flex items-center justify-between">

                                <h3 className="font-black">
                                    Your Languages
                                </h3>

                                <span className="border-2 border-black bg-white px-3 py-1 text-xs font-black">
                                    {userLanguages.length} Languages
                                </span>

                            </div>

                            {isLoading && languages.length === 0 ? (

                                <div className="border-2 border-black bg-white p-8 text-center">
                                    <p className="font-bold">
                                        Loading languages...
                                    </p>
                                </div>

                            ) : userLanguages.length === 0 ? (

                                <div className="border-2 border-dashed border-gray-400 bg-white p-8 text-center">

                                    <p className="font-bold text-gray-500">
                                        No languages added yet.
                                    </p>

                                    <p className="mt-1 text-sm text-gray-400">
                                        Add your first language to get started.
                                    </p>

                                </div>

                            ) : (

                                userLanguages.map((item) => {
                                    const language =
                                        item.language ||
                                        languages.find(
                                            (lang) =>
                                                Number(lang.id) ===
                                                Number(item.language_id)
                                        );

                                    return (
                                        <div
                                            key={item.id}
                                            className="flex items-center justify-between gap-3 border-2 border-black bg-white p-4 shadow-[3px_3px_0px_#000]"
                                        >

                                            <div className="flex min-w-0 items-center gap-3">

                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-black bg-[#c5f36a]">
                                                    <span className="text-sm font-black">
                                                        {language?.language_code
                                                            ?.toUpperCase() || "L"}
                                                    </span>
                                                </div>

                                                <div className="min-w-0">

                                                    <h4 className="truncate font-black">
                                                        {language?.language_name ||
                                                            "Unknown Language"}
                                                    </h4>

                                                    <p className="text-xs font-medium text-gray-500">
                                                        {item.proficiency_level}
                                                    </p>

                                                </div>

                                            </div>

                                            <div className="flex shrink-0 gap-2">

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        startEditing(item)
                                                    }
                                                    disabled={isSubmitting}
                                                    className="border-2 border-black bg-white p-2 hover:bg-[#c5f36a] disabled:opacity-50"
                                                    title="Edit language"
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        confirmDeleteLanguage(item.id)
                                                    }
                                                    disabled={isSubmitting}
                                                    className="border-2 border-black bg-white p-2 hover:bg-red-300 disabled:opacity-50"
                                                    title="Delete language"
                                                >
                                                    <Trash2 size={16} />
                                                </button>

                                            </div>

                                        </div>
                                    );
                                })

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
                onConfirm={executeDeleteLanguage}
                onClose={closeAlert}
            />

        </>
    );
};

export default UpdateLanguageModal;
