import TabHeading from "@/components/atoms/TabHeading/Index.jsx";
import EmptyState from "@/components/atoms/EmptyState/Index.jsx";
import { useEffect, useState } from "react";
import api from "@/shared/appApi.js";

import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { formatDateShort} from "@/components/utils/DateFormat.js";

const EducationTab = ({ profile }) => {
    const [education, setEducation] = useState([]);
    const [loading, setLoading] = useState(false);

    const getEducationByUserProfileId = async () => {
        if (!profile?.id) return;

        try {
            setLoading(true);

            const response = await api.get(
                `/api/education/getEducationByUserProfileId/${profile.id}`
            );

            const data = response.data ?? response;

            setEducation(Array.isArray(data) ? data : []);

        } catch (error) {
            console.error("Get education error:", error);
            setEducation([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getEducationByUserProfileId();
    }, []);

    return (
        <div className="space-y-5">

            <div className="flex items-center justify-between border-b border-black pb-4">
                <h3 className="text-xl font-black">
                    Education
                </h3>

                <button className="brutal-button px-4 py-1 text-sm font-bold">
                    Add Education
                </button>
            </div>

            {loading ? (
                <p>Loading education...</p>
            ) : education.length > 0 ? (

                <Swiper
                    modules={[Navigation, Pagination, Autoplay]}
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

                            <div className="border border-black bg-white shadow-[4px_4px_0_#171717] h-full">

                                <div className="bg-[#c5f36a] border-b border-black p-4">
                                    <p className="text-xl font-black">
                                        {item.programme.programme_level}
                                    </p>
                                </div>

                                <div className="p-5 space-y-3">

                                    <div>
                                        <p className="text-xs text-gray-500 font-bold">
                                            QUALIFICATION
                                        </p>
                                        <p className="font-bold">
                                            {item.programme.qualification.name ?? "-"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-500 font-bold">
                                            FIELD OF STUDY
                                        </p>
                                        <p className="font-bold">
                                            {item.programme.field_of_study.name ?? "-"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-500 font-bold">
                                            INSTITUTION
                                        </p>
                                        <p className="font-bold">
                                            {item.programme.organization.company_name ?? "-"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-500 font-bold">
                                            DESCRIPTION
                                        </p>
                                        <p className="font-bold">
                                            {item.description ?? "-"}
                                        </p>
                                    </div>

                                    <div className="flex justify-between border-t border-black pt-3">
                                        <div>
                                            <p className="text-xs text-gray-500 font-bold">
                                                Date
                                            </p>
                                            <p className="font-bold">
                                                {formatDateShort(item.start_date)} - {formatDateShort(item.end_date)}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-500 font-bold">
                                                STATUS
                                            </p>
                                            <span className="bg-[#c5f36a] border border-black px-2 py-1 text-xs font-bold">
                                                {item.enrollment_status}
                                            </span>
                                        </div>
                                    </div>

                                    <div className={"grid grid-cols-2 gap-1 pt-3"}>
                                        <button className={"brutal-button px-4 py-1 text-sm font-bold"}>
                                            Edit
                                        </button>
                                        <button className={"brutal-button px-4 py-1 text-sm font-bold"}>
                                            More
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
    );
};

export default EducationTab;
