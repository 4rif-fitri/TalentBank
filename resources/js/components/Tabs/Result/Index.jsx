import { useCallback, useEffect, useMemo, useState } from "react";
import api from "@/shared/appApi.js";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import {NotFound} from "@/components/atoms/EmptyState/Index.jsx";

const ResultTab = ({ profile }) => {
    const [programmes, setProgrammes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const getProgrammesByUserProfileId = useCallback(async () => {
        if (!profile?.id) return;

        try {
            setLoading(true);
            setError(null);

            const response = await api.get(
                `/api/programmes/getProgrammesByUserProfileId/${profile.id}`
            );

            setProgrammes(
                Array.isArray(response?.data)
                    ? response.data
                    : []
            );

            console.log("Programmes:", response);
        } catch (error) {
            console.error("Get programmes error:", error);

            setError("Unable to load semester results.");
            setProgrammes([]);
        } finally {
            setLoading(false);
        }
    }, [profile?.id]);

    useEffect(() => {
        getProgrammesByUserProfileId();
    }, [getProgrammesByUserProfileId]);

    const resultData = useMemo(() => {
        return programmes.map((programme) => {
            const semesters = (programme.education ?? []).flatMap(
                (education) => {
                    return (education.semesters ?? []).map(
                        (semester) => {
                            const media = Array.isArray(semester.media)
                                ? semester.media[0]
                                : semester.media;

                            const fileUrl = media?.file_name ?? null;

                            return {
                                id: semester.id,
                                session: semester.session,
                                gpa: semester.gpa,
                                media,
                                file_url: fileUrl,
                                status: fileUrl
                                    ? "Uploaded"
                                    : "No Result",
                            };
                        }
                    );
                }
            );

            return {
                id: programme.id,
                programme_name: programme.programme_name,
                programme_level: programme.programme_level,
                programme_code: programme.programme_code,
                semesters,
            };
        });
    }, [programmes]);

    const handleViewResult = (semester) => {
        if (!semester?.file_url) return;

        window.open(
            semester.file_url,
            "_blank",
            "noopener,noreferrer"
        );
    };

    return (
        <div className="space-y-5">

            <div className="flex items-center justify-between border-b border-black pb-4">
                <h3 className="text-xl font-black">
                    Semester Results
                </h3>

                <div className={"flex gap-2"}>
                    <button className="brutal-button px-4 py-1 text-sm font-bold">
                        Add Semester
                    </button>
                    <button className="brutal-button px-4 py-1 text-sm font-bold">
                        Add Results
                    </button>
                </div>
            </div>

            {loading && (
                <div className="flex justify-center py-10">
                    <span className="loading loading-spinner loading-lg" />
                </div>
            )}

            {!loading && error && (
                <div className="border border-red-300 bg-red-50 rounded-lg p-4">
                    <p className="text-sm text-red-600">
                        {error}
                    </p>

                    <button
                        type="button"
                        onClick={getProgrammesByUserProfileId}
                        className="mt-2 text-sm font-semibold text-red-700 underline"
                    >
                        Try Again
                    </button>
                </div>
            )}

            {!loading && !error && resultData.length === 0 && (
                <NotFound message={"No semester results found."}/>
            )}

            {/* Result Carousel */}
            {!loading && !error && resultData.length > 0 && (
                <Swiper
                    modules={[
                        Navigation,
                        Pagination,
                        Autoplay,
                    ]}
                    spaceBetween={16}
                    slidesPerView={1}
                    navigation
                    pagination={{
                        clickable: true,
                    }}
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
                    {resultData.map((programme) => (
                        <SwiperSlide key={programme.id}>
                            <div className="border border-black bg-white shadow-[4px_4px_0_#171717] h-full">

                                {/* Programme Header */}
                                <div className="bg-[#c5f36a] border-b border-black p-4">
                                    <h3 className="text-lg font-bold text-gray-900">
                                        {programme.programme_name ?? "-"}
                                    </h3>

                                    <p className="text-sm text-gray-600 mt-1">
                                        {programme.programme_level ?? "-"}
                                    </p>
                                </div>

                                <div className="p-2 space-y-3">

                                    {programme.semesters.length > 0 ? (
                                        programme.semesters.map(
                                            (semester) => (
                                                <div key={semester.id} className="border p-4">
                                                    {/* Semester + Status + Button */}
                                                    <div className="flex justify-between items-center gap-3">

                                                        <div className="w-full">
                                                            <div className="flex flex-wrap items-center gap-2">

                                                                <h4 className="font-bold text-gray-900 text-sm">
                                                                    Semester{" "}
                                                                    {semester.session ?? "-"}
                                                                </h4>



                                                            </div>

                                                            <p className="text-sm text-gray-500 mt-2">
                                                                <strong className="text-gray-700">
                                                                    GPA:
                                                                </strong>{" "}
                                                                {semester.gpa ?? "-"}
                                                            </p>

                                                            {semester.file_url ? (
                                                                <button type="button" onClick={() =>handleViewResult(semester)}
                                                                    className="brutal-button px-4 py-2 text-sm font-bold bg-[#c5f36a] w-full mt-2">
                                                                    <span>
                                                                        View Result
                                                                    </span>
                                                                </button>
                                                            ):
                                                                <button className={"border px-4 py-2 text-sm font-bold w-full mt-2"}>No Result</button>
                                                            }
                                                        </div>
                                                    </div>
                                                </div>
                                            )
                                        )
                                    ) : (
                                        <p className="text-sm text-gray-500">
                                            No semester results available.
                                        </p>
                                    )}

                                </div>
                            </div>
                        </SwiperSlide>
                    ))}
                </Swiper>
            )}

        </div>
    );
};

export default ResultTab;
