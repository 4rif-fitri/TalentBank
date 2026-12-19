import { useNavigate } from "react-router-dom";
import { useStudent } from "@/pages/student/context/StudentContext.jsx";
import ProfileTabs from "@/components/Tabs/ProfileTabs/Index.jsx";
import {ProfileNotFound, FailedLoadProfile, LoadingProfile} from "@/components/atoms/EmptyState/Index.jsx";
import { useRef, useState } from "react";
import {SuccessAlertModal} from "@/components/modals/AlertModal/Index.jsx";
import api from "@/shared/appApi.js";

export default function Profile() {
    const {profile,setProfile,loading,error,fetchProfile} = useStudent();
    const [activeTab, setActiveTab] = useState("main");

    const navigate = useNavigate();

    const tabs = [
        { id: "main", label: "Main" },
        { id: "resume", label: "Resume" },
        { id: "education", label: "Education" },
        { id: "result", label: "Result" },
        // { id: "experience", label: "Experience" },
        // { id: "skills", label: "Skills" },
        // { id: "certifications", label: "Certifications" },
    ];

    const profileImageRef = useRef(null);
    const coverImageRef = useRef(null);

    const [isUploadingProfile, setIsUploadingProfile] = useState(false);
    const [isUploadingCover, setIsUploadingCover] = useState(false);

    const [showSuccessAlert, setShowSuccessAlert] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");

    const [uploadError, setUploadError] = useState("");

    const handleImageUpload = async (e, type) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setUploadError("Please select an image file.");
            e.target.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            setUploadError("Image size must not exceed 2MB.");
            e.target.value = "";
            return;
        }

        const isProfile = type === "profile";
        const fieldName = isProfile ? "profile_image" : "cover_image";
        const endpoint = isProfile
            ? "/api/profile/upload/profile-image"
            : "/api/profile/upload/cover-image";

        const setUploading = isProfile
            ? setIsUploadingProfile
            : setIsUploadingCover;

        const formData = new FormData();
        formData.append(fieldName, file);

        try {
            setUploading(true);
            setUploadError("");

            const response = await api.post(endpoint, formData);

            const updatedProfile = response.data?.data;

            if (updatedProfile) {
                setProfile((prev) => ({
                    ...prev,
                    ...updatedProfile,
                }));
            } else {
                await fetchProfile();
            }

            setSuccessMessage(
                response.data?.message ?? `${isProfile ? "Profile" : "Cover"} image uploaded successfully.`
            );

            setShowSuccessAlert(true);

        } catch (error) {
            console.error(`${type} image upload error:`, error);

            setUploadError(
                error.response?.data?.message ?? `Failed to upload ${type} image.`
            );

        } finally {
            setUploading(false);
            e.target.value = "";
        }
    };

    if (loading) return <LoadingProfile />;
    if (error) return <FailedLoadProfile />;
    if (!profile) return <ProfileNotFound />;

    console.log({profile})

    return (
        <div className="space-y-6">
            <section className="border border-black bg-white brutal-shadow">

                <div
                    className="relative h-[190px] md:h-[220px] overflow-hidden bg-[#c5f36a] border-b border-black"
                    style={{
                        backgroundImage: `url("${window.appConfig.coverImageUrl}/${profile.cover_image || "default.png"}")`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        backgroundRepeat: "no-repeat",
                    }}
                ></div>

                <div className="p-5 flex flex-col md:flex-row md:items-end gap-4">

                    <div className="w-30 h-30 md:w-24 md:h-24 shrink-0 border border-black bg-[#f3f2f7] flex items-center justify-center text-3xl font-black -mt-12 relative overflow-hidden">

                        {profile.profile_image ? (
                            <img
                                src={`${window.appConfig.profileImageUrl}/${profile.profile_image || "default.png"}`}
                                alt={profile.name}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            profile.name.charAt(0).toUpperCase()
                        )}

                    </div>

                    <div className="flex-1 min-w-0">
                        <h2 className="text-xl font-black">
                            {profile.name}
                        </h2>

                        <p className="text-sm text-gray-500 mt-1">
                            {profile.active_programmes[0].programme_name} - {profile.active_programmes[0].organization.company_name}
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">

                        <input
                            ref={profileImageRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleImageUpload(e, "profile")}
                        />

                        <input
                            ref={coverImageRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleImageUpload(e, "cover")}
                        />

                        <button
                            type="button"
                            onClick={() => profileImageRef.current?.click()}
                            disabled={isUploadingProfile}
                            className="brutal-button px-4 py-2 text-sm font-bold disabled:opacity-50"
                        >
                            {isUploadingProfile ? "Uploading..." : "Edit Profile Image"}
                        </button>

                        {/* COVER IMAGE */}
                        <button
                            type="button"
                            onClick={() => coverImageRef.current?.click()}
                            disabled={isUploadingCover}
                            className="brutal-button px-4 py-2 text-sm font-bold bg-[#c5f36a] disabled:opacity-50"
                        >
                            {isUploadingCover ? "Uploading..." : "Edit Banner"}
                        </button>

                        {uploadError && (
                            <p className="text-sm text-red-600 mt-2">
                                {uploadError}
                            </p>
                        )}

                        <SuccessAlertModal
                            isOpen={showSuccessAlert}
                            message={successMessage}
                            onClose={() => setShowSuccessAlert(false)}
                        />

                    </div>
                </div>
            </section>

            <ProfileTabs
                tabs={tabs}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                profile={profile}
            />

        </div>
    );
}

