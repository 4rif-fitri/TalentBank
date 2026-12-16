
import {
    X,
    Check,
    Building2,
    BriefcaseBusiness,
    CalendarDays,
    Clock,
    LoaderCircle,
    Video,
    MapPin,
} from "lucide-react";

import { formatDate } from "@/shared/utils/format.js";

const InterviewDetail = ({
                             closeModal,
                             isLoadingDetails,
                             selectedInterview,
                             getStatusLabel,
                             getStatusClass,
                             getResultLabel,
                             getResultClass,
                             processingId,
                             handleInterviewAction,
                         }) => {

    if (!selectedInterview) return null;

    const isProcessing = processingId === selectedInterview.id;

    const normalizeStatus = (status) =>
        String(status ?? "").trim().toLowerCase();

    const isScheduled =
        normalizeStatus(selectedInterview.interview_status) === "scheduled";

    const scheduledAt = selectedInterview.scheduled_at;

    const formatTime = (date) => {
        if (!date) return "-";

        const parsedDate = new Date(date.replace(" ", "T"));

        if (Number.isNaN(parsedDate.getTime())) return "-";

        return parsedDate.toLocaleTimeString("en-MY", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
        });
    };

    return (
        <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) {
                    closeModal();
                }
            }}
        >

            <div className="w-full max-w-[520px] max-h-[90vh] overflow-y-auto bg-white border border-black shadow-[6px_6px_0_#000]">

                {/* HEADER */}

                <div className="flex items-center justify-between px-5 py-4 border-b border-black">

                    <h2 className="text-base font-bold text-black">
                        Interview Details
                    </h2>

                    <button
                        type="button"
                        onClick={closeModal}
                        className="w-8 h-8 rounded-full border border-black flex items-center justify-center hover:bg-black hover:text-white transition"
                    >
                        <X size={18} />
                    </button>

                </div>


                {/* CONTENT */}

                <div className="p-5 space-y-5">

                    {isLoadingDetails ? (

                        <div className="flex justify-center items-center py-10 gap-2 text-gray-500">

                            <LoaderCircle
                                size={20}
                                className="animate-spin"
                            />

                            Loading details...

                        </div>

                    ) : (

                        <>

                            {/* INTERVIEWER */}

                            <div>

                                <h3 className="font-bold text-lg">
                                    {selectedInterview.interviewer?.name ?? "Unknown"}
                                </h3>

                                <p className="text-sm text-gray-500">
                                    {selectedInterview.interviewer?.headline ?? "-"}
                                </p>

                            </div>


                            <div className="border-t border-gray-200 pt-4 space-y-4">

                                {/* INTERVIEW TITLE */}

                                <div>

                                    <p className="text-xs text-gray-500 uppercase mb-1">
                                        Interview Title
                                    </p>

                                    <h3 className="font-bold text-base">
                                        {selectedInterview.title ?? "-"}
                                    </h3>

                                </div>


                                {/* ORGANIZATION */}

                                <div className="flex items-center gap-3">

                                    <Building2
                                        size={20}
                                        className="text-gray-500"
                                    />

                                    <div>

                                        <p className="text-xs text-gray-500">
                                            Organization
                                        </p>

                                        <p className="font-semibold">
                                            {selectedInterview.position?.organization?.company_name ?? "-"}
                                        </p>

                                    </div>

                                </div>


                                {/* POSITION */}

                                <div className="flex items-center gap-3">

                                    <BriefcaseBusiness
                                        size={20}
                                        className="text-gray-500"
                                    />

                                    <div>

                                        <p className="text-xs text-gray-500">
                                            Position
                                        </p>

                                        <p className="font-semibold">
                                            {selectedInterview.position?.position_title ?? "-"}
                                        </p>

                                    </div>

                                </div>


                                {/* DEPARTMENT */}

                                <div>

                                    <p className="text-xs text-gray-500 uppercase mb-1">
                                        Department
                                    </p>

                                    <p className="font-semibold">
                                        {selectedInterview.position?.department ?? "-"}
                                    </p>

                                </div>


                                {/* EMPLOYMENT TYPE */}

                                <div>

                                    <p className="text-xs text-gray-500 uppercase mb-1">
                                        Employment Type
                                    </p>

                                    <p className="font-semibold">
                                        {selectedInterview.position?.employment_type ?? "-"}
                                    </p>

                                </div>


                                {/* INTERVIEW SCHEDULE */}

                                <div>

                                    <p className="text-xs text-gray-500 uppercase mb-2">
                                        Interview Schedule
                                    </p>

                                    <div className="grid grid-cols-2 gap-4">

                                        <div className="flex items-center gap-2">

                                            <CalendarDays
                                                size={17}
                                                className="text-gray-500"
                                            />

                                            <div>

                                                <p className="text-xs text-gray-500">
                                                    Date
                                                </p>

                                                <p className="text-sm font-medium">
                                                    {formatDate(scheduledAt)}
                                                </p>

                                            </div>

                                        </div>


                                        <div className="flex items-center gap-2">

                                            <Clock
                                                size={17}
                                                className="text-gray-500"
                                            />

                                            <div>

                                                <p className="text-xs text-gray-500">
                                                    Time
                                                </p>

                                                <p className="text-sm font-medium">
                                                    {formatTime(scheduledAt)}
                                                </p>

                                            </div>

                                        </div>

                                    </div>

                                </div>


                                {/* INTERVIEW MODE */}

                                <div className="flex items-center gap-3">

                                    <Video
                                        size={20}
                                        className="text-gray-500"
                                    />

                                    <div>

                                        <p className="text-xs text-gray-500">
                                            Interview Mode
                                        </p>

                                        <p className="font-semibold">
                                            {selectedInterview.interview_mode ?? "-"}
                                        </p>

                                    </div>

                                </div>


                                <div className="flex items-center gap-3">

                                    <MapPin
                                        size={20}
                                        className="text-gray-500"
                                    />

                                    <div>

                                        <p className="text-xs text-gray-500">
                                            Location
                                        </p>

                                        <p className="font-semibold">
                                            {selectedInterview.location ?? "-"}
                                        </p>

                                    </div>

                                </div>


                                {selectedInterview.meeting_url && (

                                    <div>

                                        <p className="text-xs text-gray-500 uppercase mb-1">
                                            Meeting URL
                                        </p>

                                        <a
                                            href={selectedInterview.meeting_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-sm font-semibold text-blue-600 hover:underline break-all"
                                        >
                                            {selectedInterview.meeting_url}
                                        </a>

                                    </div>

                                )}

                                <div className={"grid grid-cols-2"}>
                                    <div>
                                        <p className="text-xs text-gray-500 mb-2">
                                            Interview Status
                                        </p>

                                        <span
                                            className={`inline-block border px-3 py-1.5 text-xs font-semibold ${getStatusClass(
                                                selectedInterview.interview_status
                                            )}`}
                                        >
                                            {getStatusLabel(selectedInterview.interview_status)}
                                        </span>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-500 mb-2">
                                            Interview Result
                                        </p>

                                        <span
                                            className={`inline-block border px-3 py-1.5 text-xs font-semibold ${
                                                getResultClass?.(selectedInterview.interview_result) ??
                                                "bg-gray-300 border-gray-500 text-gray-700"
                                            }`}
                                        >
                                            {getResultLabel?.(selectedInterview.interview_result) ?? "Pending"}
                                        </span>

                                    </div>
                                </div>

                                {selectedInterview.recruiter_comment && (

                                    <div>

                                        <p className="text-xs text-gray-500 uppercase mb-2">
                                            Recruiter Comment
                                        </p>

                                        <div className="bg-gray-50 border border-gray-200 p-3 text-sm leading-relaxed">
                                            {selectedInterview.recruiter_comment}
                                        </div>

                                    </div>

                                )}

                            </div>

                        </>

                    )}

                </div>


                <div className="flex flex-wrap justify-end gap-2 px-5 py-3.5 border-t border-black">

                    <button
                        type="button"
                        onClick={closeModal}
                        className="border border-black px-5 py-2 text-sm font-medium hover:bg-gray-100 transition"
                    >
                        Close
                    </button>

                </div>

            </div>

        </div>
    );
};

export default InterviewDetail;
