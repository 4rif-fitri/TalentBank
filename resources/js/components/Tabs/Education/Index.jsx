
import { useEffect, useState } from "react";

import EmptyState from "@/components/atoms/EmptyState/Index.jsx";
import api from "@/shared/appApi.js";

import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

import { formatDateShort } from "@/components/utils/DateFormat.js";
import CreateEducationModal from "@/components/modals/Education/CreateEducationModal.jsx";
import UpdateEducationModal from "@/components/modals/Education/UpdateEducationModal.jsx";
import ViewEducationModal from "@/components/modals/Education/ViewEducationModal.jsx";

const EducationTab = ({ profile }) => {
    const [education, setEducation] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [selectedEducationId, setSelectedEducationId] = useState(null);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);

    const handleViewEducation = (id) => {
        setSelectedEducationId(id);
        setIsViewModalOpen(true);
    };

    const handleEditEducation = (id) => {
        setSelectedEducationId(id);
        setIsUpdateModalOpen(true);
    };

    const getEducationByUserProfileId = async () => {
        if (!profile?.id) return;

        try {
            setLoading(true);

            const response = await api.get(
                `/api/education/getEducationByUserProfileId/${profile.id}`
            );

            const result = response.data?.data ?? response.data;

            setEducation(Array.isArray(result) ? result : []);

        } catch (error) {
            console.error("Get education error:", error);
            setEducation([]);

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getEducationByUserProfileId();
    }, [profile?.id]);

    return (
        <>
            <div className="space-y-5">

                {/* HEADER */}
                <div className="flex items-center justify-between border-b border-black pb-4">

                    <h3 className="text-xl font-black">
                        Education
                    </h3>

                    <button
                        type="button"
                        onClick={() => setIsCreateModalOpen(true)}
                        className="brutal-button px-4 py-1 text-sm font-bold"
                    >
                        Add Education
                    </button>

                </div>

                {/* CONTENT */}
                {loading ? (

                    <p className="py-5 font-bold">
                        Loading education...
                    </p>

                ) : education.length > 0 ? (

                    <Swiper
                        modules={[
                            Navigation,
                            Pagination,
                            Autoplay,
                        ]}
                        spaceBetween={16}
                        slidesPerView={1}
                        navigation
                        pagination={{ clickable: true }}
                        autoplay={{
                            delay: 4000,
                            disableOnInteraction: false,
                        }}
                        breakpoints={{
                            640: {
                                slidesPerView: 2,
                            },
                            1024: {
                                slidesPerView: 2,
                            },
                            1280: {
                                slidesPerView: 3,
                            },
                        }}
                        className="!pb-12"
                    >

                        {education.map((item) => (

                            <SwiperSlide key={item.id}>

                                <div className="flex h-full flex-col border border-black bg-white shadow-[4px_4px_0_#171717]">

                                    {/* CARD HEADER */}
                                    <div className="border-b border-black bg-[#c5f36a] p-4">

                                        <p className="text-xl font-black">
                                            {item.programme?.programme_level ?? "-"}
                                        </p>

                                        <p className="text-sm font-semibold">
                                            {item.programme?.programme_name ?? "-"}
                                        </p>

                                    </div>

                                    {/* CARD BODY */}
                                    <div className="flex flex-1 flex-col space-y-3 p-5">

                                        <div>
                                            <p className="text-xs font-bold text-gray-500">
                                                QUALIFICATION
                                            </p>

                                            <p className="font-bold">
                                                {item.programme?.qualification?.name ?? "-"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs font-bold text-gray-500">
                                                FIELD OF STUDY
                                            </p>

                                            <p className="font-bold">
                                                {item.programme?.field_of_study?.name ?? "-"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs font-bold text-gray-500">
                                                INSTITUTION
                                            </p>

                                            <p className="font-bold">
                                                {item.programme?.organization?.company_name ?? "-"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs font-bold text-gray-500">
                                                DESCRIPTION
                                            </p>

                                            <p className="font-bold">
                                                {item.description ?? "-"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs font-bold text-gray-500">
                                                CGPA
                                            </p>

                                            <p className="font-bold">
                                                {item.cgpa ?? "-"}
                                            </p>
                                        </div>

                                        <div className="flex justify-between border-t border-black pt-3">

                                            <div>
                                                <p className="text-xs font-bold text-gray-500">
                                                    DATE
                                                </p>

                                                <p className="font-bold">
                                                    {formatDateShort(item.start_date)}
                                                    {" - "}
                                                    {formatDateShort(item.end_date)}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs font-bold text-gray-500">
                                                    STATUS
                                                </p>

                                                <span className="border border-black bg-[#c5f36a] px-2 py-1 text-xs font-bold">
                                                    {item.enrollment_status}
                                                </span>
                                            </div>

                                        </div>

                                        {/* SKILLS */}
                                        {item.skills?.length > 0 && (

                                            <div className="border-t border-black pt-3">

                                                <p className="mb-2 text-xs font-bold text-gray-500">
                                                    SKILLS
                                                </p>

                                                <div className="flex flex-wrap gap-2">

                                                    {item.skills.map((skill) => (

                                                        <span
                                                            key={skill.id}
                                                            className="border border-black bg-gray-100 px-2 py-1 text-xs font-bold"
                                                        >
                                                            {skill.skill_name}
                                                        </span>

                                                    ))}

                                                </div>

                                            </div>

                                        )}

                                        {/* ACTIONS */}
                                        <div className="mt-auto grid grid-cols-2 gap-2 border-t border-black pt-3">

                                            <button
                                                type="button"
                                                className="brutal-button px-4 py-2 text-sm font-bold"
                                                onClick={() => handleEditEducation(item.id)}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => handleViewEducation(item.id)}
                                                className="brutal-button"
                                            >
                                                View
                                            </button>

                                        </div>

                                    </div>

                                </div>

                            </SwiperSlide>

                        ))}

                    </Swiper>

                ) : (

                    <EmptyState message="No education records available." />

                )}

            </div>

            {/* CREATE EDUCATION MODAL */}
            <CreateEducationModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onCreated={getEducationByUserProfileId}
            />

            <UpdateEducationModal
                isOpen={isUpdateModalOpen}
                educationId={selectedEducationId}
                onClose={() => {
                    setIsUpdateModalOpen(false);
                    setSelectedEducationId(null);
                }}
                onUpdated={getEducationByUserProfileId}
            />

            <ViewEducationModal
                isOpen={isViewModalOpen}
                educationId={selectedEducationId}
                onClose={() => {
                    setIsViewModalOpen(false);
                    setSelectedEducationId(null);
                }}
            />

        </>
    );
};

export default EducationTab;
