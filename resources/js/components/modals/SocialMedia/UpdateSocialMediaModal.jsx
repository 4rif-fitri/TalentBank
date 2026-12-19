
import { useEffect, useMemo, useState } from "react";
import {
    Plus,
    Pencil,
    Trash2,
    Check,
    X,
    ExternalLink,
} from "lucide-react";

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

import api from "@/shared/appApi.js";

import {
    AlertSuccess,
    AlertDanger,
    AlertWarning,
    AlertConfirm,
} from "@/components/molecules/Alert/Index.jsx";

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

const UpdateSocialMediaModal = ({
                                    isOpen,
                                    onClose,
                                    profile,
                                }) => {
    const [socialMediaOptions, setSocialMediaOptions] = useState([]);
    const [socialMediaLinks, setSocialMediaLinks] = useState([]);

    const [selectedSocialMedia, setSelectedSocialMedia] = useState("");
    const [link, setLink] = useState("");

    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [isLoading, setIsLoading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [alert, setAlert] = useState({
        type: null,
        title: "",
        message: "",
        socialMediaLinkId: null,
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
            socialMediaLinkId: null,
        });
    };

    const closeAlert = () => {
        setAlert({
            type: null,
            title: "",
            message: "",
            socialMediaLinkId: null,
        });
    };

    // =====================================================
    // INITIALIZE PROFILE SOCIAL MEDIA
    // =====================================================

    useEffect(() => {
        if (isOpen) {
            setSocialMediaLinks(
                profile?.social_media_links || []
            );

            setSelectedSocialMedia("");
            setLink("");
            setIsAdding(false);
            setEditingId(null);
        }
    }, [isOpen]);

    // =====================================================
    // FETCH SOCIAL MEDIA OPTIONS
    // GET /api/social-media
    // =====================================================

    useEffect(() => {
        if (!isOpen) return;

        const fetchSocialMedia = async () => {
            try {
                setIsLoading(true);

                const response = await api.get(
                    "/api/social-media"
                );

                const result =
                    response.data?.data ?? response.data;

                setSocialMediaOptions(
                    Array.isArray(result) ? result : []
                );
            } catch (error) {
                console.error(
                    "Fetch social media error:",
                    error
                );

                showAlert(
                    "danger",
                    "Loading Failed!",
                    error.response?.data?.message ||
                    "Unable to load social media options."
                );
            } finally {
                setIsLoading(false);
            }
        };

        fetchSocialMedia();
    }, [isOpen]);

    // =====================================================
    // AVAILABLE SOCIAL MEDIA
    // =====================================================

    const availableSocialMedia = useMemo(() => {
        return socialMediaOptions.filter((socialMedia) => {
            const alreadySelected = socialMediaLinks.some(
                (item) =>
                    Number(item.social_media_id) ===
                    Number(socialMedia.id)
            );

            const currentlyEditing = socialMediaLinks.some(
                (item) =>
                    String(item.id) === String(editingId) &&
                    Number(item.social_media_id) ===
                    Number(socialMedia.id)
            );

            return !alreadySelected || currentlyEditing;
        });
    }, [
        socialMediaOptions,
        socialMediaLinks,
        editingId,
    ]);

    // =====================================================
    // RESET FORM
    // =====================================================

    const resetForm = () => {
        setSelectedSocialMedia("");
        setLink("");
        setIsAdding(false);
        setEditingId(null);
    };

    // =====================================================
    // ADD SOCIAL MEDIA
    // POST /api/social-media/store
    // =====================================================

    const handleAddSocialMedia = async () => {
        if (!selectedSocialMedia || !link.trim()) {
            showAlert(
                "warning",
                "Missing Information!",
                "Please select a social media platform and enter its URL."
            );
            return;
        }

        try {
            setIsSubmitting(true);

            const response = await api.post(
                "/api/social-media/store",
                {
                    social_media_id: Number(selectedSocialMedia),
                    link: link.trim(),
                }
            );

            const result =
                response.data?.data ?? response.data;

            const selectedOption = socialMediaOptions.find(
                (item) =>
                    Number(item.id) ===
                    Number(selectedSocialMedia)
            );

            if (!selectedOption) {
                throw new Error(
                    "Selected social media could not be found."
                );
            }

            if (!result?.id) {
                throw new Error(
                    "API response must contain the newly created social media link ID."
                );
            }

            const newSocialMediaLink = {
                ...result,
                id: result.id,
                user_profile_id:
                    result.user_profile_id ?? userProfileId,
                social_media_id: Number(selectedSocialMedia),
                link: link.trim(),
                social_media:
                    result.social_media ?? selectedOption,
            };

            // Update local state only.
            setSocialMediaLinks((prev) => [
                ...prev,
                newSocialMediaLink,
            ]);

            resetForm();

            showAlert(
                "success",
                "Social Media Added!",
                `${selectedOption.name} has been added successfully.`
            );
        } catch (error) {
            console.error(
                "Add social media error:",
                error
            );

            showAlert(
                "danger",
                "Add Failed!",
                error.response?.data?.message ||
                error.message ||
                "Unable to add social media."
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
                "Invalid Social Media!",
                "Unable to identify this social media link."
            );
            return;
        }

        setEditingId(item.id);
        setSelectedSocialMedia(
            String(item.social_media_id ?? item.social_media?.id ?? "")
        );
        setLink(item.link || "");
        setIsAdding(false);
    };

    // =====================================================
    // UPDATE SOCIAL MEDIA
    // PUT /api/social-media/update/{id}
    // =====================================================

    const handleUpdateSocialMedia = async () => {
        if (
            !selectedSocialMedia ||
            !link.trim() ||
            !editingId
        ) {
            showAlert(
                "warning",
                "Missing Information!",
                "Please select a social media platform and enter its URL."
            );
            return;
        }

        try {
            setIsSubmitting(true);

            const response = await api.put(
                `/api/social-media/update/${editingId}`,
                {
                    social_media_id: Number(selectedSocialMedia),
                    link: link.trim(),
                }
            );

            const result =
                response.data?.data ?? response.data;

            const selectedOption = socialMediaOptions.find(
                (item) =>
                    Number(item.id) ===
                    Number(selectedSocialMedia)
            );

            if (!selectedOption) {
                throw new Error(
                    "Selected social media could not be found."
                );
            }

            const updatedSocialMediaLink = {
                ...result,
                id: editingId,
                user_profile_id:
                    result.user_profile_id ?? userProfileId,
                social_media_id: Number(selectedSocialMedia),
                link: link.trim(),
                social_media:
                    result.social_media ?? selectedOption,
            };

            // Update local state only.
            setSocialMediaLinks((prev) =>
                prev.map((item) =>
                    String(item.id) === String(editingId)
                        ? updatedSocialMediaLink
                        : item
                )
            );

            resetForm();

            showAlert(
                "success",
                "Social Media Updated!",
                `${selectedOption.name} has been updated successfully.`
            );
        } catch (error) {
            console.error(
                "Update social media error:",
                error
            );

            showAlert(
                "danger",
                "Update Failed!",
                error.response?.data?.message ||
                error.message ||
                "Unable to update social media."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    // =====================================================
    // DELETE CONFIRMATION
    // =====================================================

    const confirmDeleteSocialMedia = (socialMediaLinkId) => {
        if (!socialMediaLinkId) {
            showAlert(
                "danger",
                "Invalid Social Media!",
                "Unable to identify this social media link."
            );
            return;
        }

        setAlert({
            type: "confirm",
            title: "Delete Social Media?",
            message:
                "Are you sure you want to remove this social media link?",
            socialMediaLinkId,
        });
    };

    // =====================================================
    // DELETE SOCIAL MEDIA
    // DELETE /api/social-media/delete/{id}
    // =====================================================

    const handleDeleteSocialMedia = async (socialMediaLinkId) => {
        try {
            setIsSubmitting(true);

            await api.delete(
                `/api/social-media/delete/${socialMediaLinkId}`
            );

            // Update local state only.
            setSocialMediaLinks((prev) =>
                prev.filter(
                    (item) =>
                        String(item.id) !==
                        String(socialMediaLinkId)
                )
            );

            if (
                String(editingId) ===
                String(socialMediaLinkId)
            ) {
                resetForm();
            }

            showAlert(
                "success",
                "Social Media Deleted!",
                "The social media link has been removed successfully."
            );
        } catch (error) {
            console.error(
                "Delete social media error:",
                error
            );

            showAlert(
                "danger",
                "Delete Failed!",
                error.response?.data?.message ||
                "Unable to delete social media."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    // =====================================================
    // EXECUTE DELETE AFTER CONFIRMATION
    // =====================================================

    const executeDeleteSocialMedia = async () => {
        const socialMediaLinkId =
            alert.socialMediaLinkId;

        closeAlert();

        if (!socialMediaLinkId) return;

        await handleDeleteSocialMedia(socialMediaLinkId);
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
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4">

                <div className="w-full max-w-2xl border-2 border-black bg-[#f1f0f5] shadow-[8px_8px_0px_#000]">

                    {/* HEADER */}
                    <div className="flex items-center justify-between border-b-2 border-black bg-white p-5">
                        <div>
                            <h2 className="text-xl font-black">
                                Manage Social Media
                            </h2>

                            <p className="mt-1 text-sm font-medium text-gray-500">
                                Add, update or remove your social media links.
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
                                Add Social Media
                            </button>
                        )}

                        {/* ADD / EDIT FORM */}
                        {(isAdding || editingId !== null) && (
                            <div className="space-y-4 border-2 border-black bg-white p-4 shadow-[4px_4px_0px_#000]">

                                <div className="flex items-center justify-between">
                                    <h3 className="font-black">
                                        {editingId !== null
                                            ? "Update Social Media"
                                            : "Add Social Media"}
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

                                {/* PLATFORM */}
                                <div>
                                    <label className="mb-2 block text-sm font-bold">
                                        Social Media Platform
                                    </label>

                                    <select
                                        value={selectedSocialMedia}
                                        onChange={(e) =>
                                            setSelectedSocialMedia(
                                                e.target.value
                                            )
                                        }
                                        disabled={
                                            isLoading || isSubmitting
                                        }
                                        className="w-full border-2 border-black bg-[#f1f0f5] px-3 py-3 font-medium outline-none focus:ring-2 focus:ring-[#c5f36a]"
                                    >
                                        <option value="">
                                            {isLoading
                                                ? "Loading platforms..."
                                                : "Choose a platform"}
                                        </option>

                                        {availableSocialMedia.map(
                                            (item) => (
                                                <option
                                                    key={item.id}
                                                    value={item.id}
                                                >
                                                    {item.name}
                                                </option>
                                            )
                                        )}
                                    </select>
                                </div>

                                {/* LINK */}
                                <div>
                                    <label className="mb-2 block text-sm font-bold">
                                        Profile URL
                                    </label>

                                    <input
                                        type="url"
                                        value={link}
                                        onChange={(e) =>
                                            setLink(e.target.value)
                                        }
                                        placeholder="https://www.example.com/your-profile"
                                        disabled={isSubmitting}
                                        className="w-full border-2 border-black bg-[#f1f0f5] px-3 py-3 font-medium outline-none focus:ring-2 focus:ring-[#c5f36a]"
                                    />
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
                                                ? handleUpdateSocialMedia
                                                : handleAddSocialMedia
                                        }
                                        disabled={
                                            isSubmitting ||
                                            isLoading ||
                                            !selectedSocialMedia ||
                                            !link.trim()
                                        }
                                        className="flex flex-1 items-center justify-center gap-2 border-2 border-black bg-[#c5f36a] px-4 py-2 font-black shadow-[3px_3px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <Check size={16} />

                                        {isSubmitting
                                            ? "Saving..."
                                            : editingId !== null
                                                ? "Update"
                                                : "Add"}
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* SOCIAL MEDIA LIST */}
                        <div className="space-y-3">

                            <div className="flex items-center justify-between">
                                <h3 className="font-black">
                                    Your Social Media
                                </h3>

                                <span className="border-2 border-black bg-white px-3 py-1 text-xs font-black">
                                    {socialMediaLinks.length} Links
                                </span>
                            </div>

                            {isLoading &&
                            socialMediaOptions.length === 0 ? (
                                <div className="border-2 border-black bg-white p-8 text-center">
                                    <p className="font-bold">
                                        Loading social media...
                                    </p>
                                </div>
                            ) : socialMediaLinks.length === 0 ? (
                                <div className="border-2 border-dashed border-gray-400 bg-white p-8 text-center">
                                    <p className="font-bold text-gray-500">
                                        No social media added yet.
                                    </p>

                                    <p className="mt-1 text-sm text-gray-400">
                                        Add your first social media link.
                                    </p>
                                </div>
                            ) : (
                                socialMediaLinks.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-center justify-between gap-3 border-2 border-black bg-white p-4 shadow-[3px_3px_0px_#000]"
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-black bg-[#c5f36a]">
                                                <FontAwesomeIcon
                                                    icon={getSocialIcon(
                                                        item.social_media
                                                            ?.icon_class_name
                                                    )}
                                                    className="text-xl"
                                                />
                                            </div>

                                            <div className="min-w-0">
                                                <h4 className="truncate font-black">
                                                    {item.social_media?.name ||
                                                        "Unknown Platform"}
                                                </h4>

                                                <a
                                                    href={item.link}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex max-w-[250px] items-center gap-1 truncate text-xs text-blue-600 hover:underline"
                                                >
                                                    <span className="truncate">
                                                        {item.link}
                                                    </span>
                                                    <ExternalLink
                                                        size={12}
                                                        className="shrink-0"
                                                    />
                                                </a>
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
                                                title="Edit social media"
                                            >
                                                <Pencil size={16} />
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    confirmDeleteSocialMedia(
                                                        item.id
                                                    )
                                                }
                                                disabled={isSubmitting}
                                                className="border-2 border-black bg-white p-2 hover:bg-red-300 disabled:opacity-50"
                                                title="Delete social media"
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

            {/* ALERTS */}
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
                onConfirm={executeDeleteSocialMedia}
                onClose={closeAlert}
            />
        </>
    );
};

export default UpdateSocialMediaModal;
