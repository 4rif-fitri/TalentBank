import React, { useEffect, useState } from "react";
import { X, Save, LoaderCircle } from "lucide-react";
import {AlertDanger, AlertSuccess} from "@/components/molecules/Alert/Index.jsx";
import {useStudent} from "@/pages/student/context/StudentContext.jsx";
import api from "@/shared/appApi.js";

const StudentUpdateDetailModal = ({ isOpen, onClose }) => {
    const { profile, setProfile } = useStudent();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        headline: "",
        location: "",
        phone_no: "",
        about: "",
    });

    const [isSubmitting, setIsSubmitting] = useState(false);

    const [showSuccess, setShowSuccess] = useState(false);
    const [showDanger, setShowDanger] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");

    // Populate form data
    useEffect(() => {
        if (profile && isOpen) {
            setFormData({
                name: profile.name ?? "",
                email: profile.email ?? "",
                headline: profile.headline ?? "",
                location: profile.location ?? "",
                phone_no: profile.phone_no ?? "",
                about: profile.about ?? "",
            });
        }
    }, [profile, isOpen]);

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Submit profile update
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setIsSubmitting(true);
            setShowSuccess(false);
            setShowDanger(false);

            const profilePayload = {
                name: formData.name,
                email: formData.email,
                headline: formData.headline,
                location: formData.location,
                phone_no: formData.phone_no,
            };

            const aboutPayload = {
                about: formData.about,
            };

            const [profileResponse, aboutResponse] = await Promise.all([
                api.put("/api/profile/update", profilePayload),
                api.put("/api/profile/update/about", aboutPayload),
            ]);

            // Use response.data only
            const updatedProfile = profileResponse.data;
            const updatedAbout = aboutResponse.data;

            setProfile((prev) => ({
                ...prev,
                ...(updatedProfile ?? {}),
                ...(updatedAbout ?? {}),
            }));

            setShowSuccess(true);
        } catch (error) {
            console.error("Update profile error:", error);

            setAlertMessage(
                error.response?.data?.message ||
                "Failed to update profile details."
            );

            setShowDanger(true);
        } finally {
            setIsSubmitting(false);
        }
    };

    // Close success alert and modal
    const handleSuccessClose = () => {
        setShowSuccess(false);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <>
            {/* Update Profile Modal */}
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
                <div className="relative w-full max-w-2xl border-2 border-black bg-[#f1f0f5] shadow-[8px_8px_0px_#000]">

                    {/* Header */}
                    <div className="flex items-center justify-between border-b-2 border-black px-6 py-4">
                        <div>
                            <h2 className="text-xl font-black uppercase">
                                Update Personal Information
                            </h2>

                            <p className="mt-1 text-sm text-gray-600">
                                Update your personal profile details.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSubmitting}
                            className="border-2 border-black bg-white p-2 transition hover:bg-[#c5f36a] disabled:opacity-50"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit}>
                        <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">

                            {/* Name */}
                            <div>
                                <label className="mb-2 block text-sm font-bold uppercase">
                                    Full Name
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                    className="w-full border-2 border-black bg-white px-4 py-3 outline-none focus:bg-[#faffed]"
                                />
                            </div>

                            {/* Email */}
                            <div>
                                <label className="mb-2 block text-sm font-bold uppercase">
                                    Email
                                </label>

                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    className="w-full border-2 border-black bg-white px-4 py-3 outline-none focus:bg-[#faffed]"
                                />
                            </div>

                            {/* Headline */}
                            <div>
                                <label className="mb-2 block text-sm font-bold uppercase">
                                    Headline
                                </label>

                                <input
                                    type="text"
                                    name="headline"
                                    value={formData.headline}
                                    onChange={handleChange}
                                    className="w-full border-2 border-black bg-white px-4 py-3 outline-none focus:bg-[#faffed]"
                                />
                            </div>

                            {/* Location */}
                            <div>
                                <label className="mb-2 block text-sm font-bold uppercase">
                                    Location
                                </label>

                                <input
                                    type="text"
                                    name="location"
                                    value={formData.location}
                                    onChange={handleChange}
                                    className="w-full border-2 border-black bg-white px-4 py-3 outline-none focus:bg-[#faffed]"
                                />
                            </div>

                            {/* Phone */}
                            <div className="md:col-span-2">
                                <label className="mb-2 block text-sm font-bold uppercase">
                                    Phone Number
                                </label>

                                <input
                                    type="text"
                                    name="phone_no"
                                    value={formData.phone_no}
                                    onChange={handleChange}
                                    className="w-full border-2 border-black bg-white px-4 py-3 outline-none focus:bg-[#faffed]"
                                />
                            </div>

                            {/* About */}
                            <div className="md:col-span-2">
                                <label className="mb-2 block text-sm font-bold uppercase">
                                    About
                                </label>

                                <textarea
                                    name="about"
                                    value={formData.about}
                                    onChange={handleChange}
                                    rows={5}
                                    className="w-full resize-none border-2 border-black bg-white px-4 py-3 outline-none focus:bg-[#faffed]"
                                />
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="flex justify-end gap-3 border-t-2 border-black px-6 py-4">
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={isSubmitting}
                                className="border-2 border-black bg-white px-5 py-3 text-sm font-bold uppercase transition hover:bg-gray-200 disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="flex items-center gap-2 border-2 border-black bg-[#c5f36a] px-5 py-3 text-sm font-black uppercase shadow-[3px_3px_0px_#000] transition hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {isSubmitting ? (
                                    <>
                                        <LoaderCircle
                                            size={18}
                                            className="animate-spin"
                                        />
                                        Updating...
                                    </>
                                ) : (
                                    <>
                                        <Save size={18} />
                                        Save Changes
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <AlertSuccess
                isOpen={showSuccess}
                title="Profile Updated!"
                message="Your profile details have been updated successfully."
                onClose={handleSuccessClose}
            />

            <AlertDanger
                isOpen={showDanger}
                title="Update Failed!"
                message={alertMessage}
                onClose={() => setShowDanger(false)}
            />
        </>
    );
};

export default StudentUpdateDetailModal;
