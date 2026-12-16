
import React, { useEffect, useMemo, useState } from "react";

import { useStudent } from "@/pages/student/context/StudentContext.jsx";
import StatCard from "@/components/atoms/StatCard/Index.jsx";
import TabNavigation from "@/components/molecules/TabNavigation/Index.jsx";

import {
    Eye,
    CalendarDays,
    LoaderCircle,
} from "lucide-react";

import api from "@/shared/appApi.js";
import InterviewDetail from "@/components/modals/Interview/Detail.jsx";

import {
    SuccessAlertModal,
    ConfirmAlertModal
} from "@/components/modals/AlertModal/Index.jsx";

import { formatDateShort } from "@/components/utils/DateFormat.js";


const Interviews = () => {

    const [activeTab, setActiveTab] = useState("All");

    const [allInterviews, setAllInterviews] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedInterview, setSelectedInterview] = useState(null);
    const [isLoadingDetails, setIsLoadingDetails] = useState(false);

    const [processingId, setProcessingId] = useState(null);

    const [confirmAction, setConfirmAction] = useState(null);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);

    const [isSuccessOpen, setIsSuccessOpen] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");

    const { profile, loading } = useStudent();

    const tabs = [
        { id: "All", label: "All" },
        { id: "Scheduled", label: "Scheduled" },
        { id: "Completed", label: "Completed" },
        { id: "Cancelled", label: "Cancelled" },
    ];

    const normalizeStatus = (status) => {
        const normalized = String(status ?? "").trim().toLowerCase();

        const statusMapping = {
            scheduled: "Scheduled",
            completed: "Completed",
            cancelled: "Cancelled",
            canceled: "Cancelled",
        };

        return statusMapping[normalized] ?? status;
    };


    const getStatusClass = (status) => {
        const normalizedStatus = normalizeStatus(status);

        const styles = {
            Scheduled: "bg-amber-300 border-amber-500 text-amber-900",
            Completed: "bg-green-300 border-green-500 text-green-900",
            Cancelled: "bg-red-300 border-red-500 text-red-900",
        };

        return styles[normalizedStatus] ?? "bg-gray-300 border-gray-500";
    };


    const getStatusLabel = (status) => {
        return normalizeStatus(status) ?? "-";
    };


    const getResultClass = (result) => {
        const normalized = String(result ?? "").trim().toLowerCase();

        const styles = {
            passed: "bg-green-300 border-green-500 text-green-900",
            failed: "bg-red-300 border-red-500 text-red-900",
        };

        return styles[normalized] ?? "bg-gray-300 border-gray-500 text-gray-700";
    };


    const getResultLabel = (result) => {
        return result ?? "Pending";
    };

    const getInterviewsByIntervieweeId = async () => {

        setIsLoading(true);

        try {
            const response = await api.get(
                "/api/job-offers/getJobOffersByReceiverId"
            );

            console.log(response)

            setAllInterviews(response.data);

        } catch (error) {
            console.error("Get All Interviews Error:", error);
            console.error("Error Response:", error.response?.data);

            setAllInterviews([]);

        } finally {
            setIsLoading(false);
        }
    };


    // ==========================================
    // INITIAL FETCH
    // ==========================================

    useEffect(() => {

        if (loading) return;

        if (!profile?.id) {
            setAllInterviews([]);
            setIsLoading(false);
            return;
        }

        getInterviewsByIntervieweeId();

    }, [profile?.id, loading]);


    // ==========================================
    // FILTER INTERVIEWS
    // ==========================================

    const filteredInterviews = useMemo(() => {

        if (activeTab === "All") {
            return allInterviews;
        }

        return allInterviews.filter(
            (item) =>
                normalizeStatus(item.interview_status) === activeTab
        );

    }, [allInterviews, activeTab]);


    // ==========================================
    // STATISTICS
    // ==========================================

    const scheduledCount = allInterviews.filter(
        (item) => normalizeStatus(item.interview_status) === "Scheduled"
    ).length;

    const completedCount = allInterviews.filter(
        (item) => normalizeStatus(item.interview_status) === "Completed"
    ).length;

    const cancelledCount = allInterviews.filter(
        (item) => normalizeStatus(item.interview_status) === "Cancelled"
    ).length;

    const passedCount = allInterviews.filter(
        (item) =>
            String(item.interview_result ?? "").toLowerCase() === "passed"
    ).length;


    // ==========================================
    // INTERVIEW ACTION
    // ==========================================

    const handleInterviewAction = (id, action) => {

        setConfirmAction({
            id,
            type: action,
        });

        setIsConfirmOpen(true);
    };


    // ==========================================
    // EXECUTE INTERVIEW ACTION
    // ==========================================

    const executeInterviewAction = async () => {

        if (!confirmAction || processingId !== null) return;

        const { id, type } = confirmAction;

        const actionName = type === "complete" ? "Complete" : "Cancel";

        try {

            setProcessingId(id);

            const response = await api.put(
                `/api/interviews/${type}Interview/${id}`
            );

            console.log(
                `${actionName} Interview Response:`,
                response.data
            );

            const updatedStatus = type === "complete"
                ? "Completed"
                : "Cancelled";

            // Update interview list
            setAllInterviews((prev) =>
                prev.map((item) =>
                    item.id === id
                        ? {
                            ...item,
                            interview_status: updatedStatus,
                        }
                        : item
                )
            );

            // Update selected interview in detail modal
            setSelectedInterview((prev) => {
                if (!prev || prev.id !== id) return prev;

                return {
                    ...prev,
                    interview_status: updatedStatus,
                };
            });

            // Close confirmation modal
            setIsConfirmOpen(false);
            setConfirmAction(null);

            // Show success modal
            setSuccessMessage(
                type === "complete"
                    ? "The interview has been successfully completed."
                    : "The interview has been successfully cancelled."
            );

            setIsSuccessOpen(true);

        } catch (error) {

            console.error(
                `${actionName} Interview Error:`,
                error
            );

            console.error(
                "Error Response:",
                error.response?.data
            );

            alert(
                error.response?.data?.message ||
                `Failed to ${actionName.toLowerCase()} interview.`
            );

        } finally {
            setProcessingId(null);
        }
    };


    // ==========================================
    // VIEW INTERVIEW DETAILS
    // ==========================================

    const handleView = async (item) => {

        console.log("VIEW BUTTON CLICKED:", item);

        setSelectedInterview(item);
        setIsModalOpen(true);
        setIsLoadingDetails(true);

        try {

            const response = await api.get(
                `/api/interviews/getInterviewById/${item.id}`
            );

            const data = response.data?.data ?? response.data;

            if (data && !Array.isArray(data)) {
                setSelectedInterview(data);
            }

            console.log("Interview Details:", data);

        } catch (error) {

            console.error("Get Interview Details Error:", error);
            console.error("Error Response:", error.response?.data);

        } finally {
            setIsLoadingDetails(false);
        }
    };


    // ==========================================
    // CLOSE MODAL
    // ==========================================

    const closeModal = () => {

        setIsModalOpen(false);
        setSelectedInterview(null);
        setIsLoadingDetails(false);
    };


    // ==========================================
    // DATE FORMAT
    // ==========================================

    const formatScheduledDate = (date) => {

        if (!date) return "-";

        return formatDateShort(date);
    };


    const formatScheduledTime = (date) => {

        if (!date) return "-";

        const parsedDate = new Date(date.replace(" ", "T"));

        if (Number.isNaN(parsedDate.getTime())) return "-";

        return parsedDate.toLocaleTimeString("en-MY", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
        });
    };


    // ==========================================
    // UI
    // ==========================================

    return (
        <>

            <div className="space-y-8">

                <section>

                    <h1 className="text-3xl font-bold text-[#101B2D] mt-2">
                        Interviews
                    </h1>

                    <p className="text-sm text-gray-500 mt-2">
                        Manage and view your interview schedules.
                    </p>


                    {/* STATISTICS */}

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 mt-5">

                        <StatCard
                            title="Scheduled Interviews"
                            value={scheduledCount}
                        />

                        <StatCard
                            title="Completed Interviews"
                            value={completedCount}
                        />

                        <StatCard
                            title="Cancelled Interviews"
                            value={cancelledCount}
                        />

                        <StatCard
                            title="Passed Interviews"
                            value={passedCount}
                        />

                    </div>


                    {/* INTERVIEW TABLE */}

                    <section className="border border-black bg-white brutal-shadow mt-5">

                        <TabNavigation
                            tabs={tabs}
                            activeTab={activeTab}
                            setActiveTab={setActiveTab}
                        />


                        <div className="w-full overflow-x-auto px-4 pb-4">

                            <table className="w-full min-w-[900px] border-collapse text-sm">

                                <thead>

                                <tr className="border-b border-black text-left text-gray-500 uppercase text-xs">

                                    <th className="py-4 px-3">
                                        Interviewer
                                    </th>

                                    <th className="py-4 px-3">
                                        Position
                                    </th>

                                    <th className="py-4 px-3">
                                        Organization
                                    </th>

                                    <th className="py-4 px-3">
                                        Interview Date
                                    </th>

                                    <th className="py-4 px-3">
                                        Mode
                                    </th>

                                    <th className="py-4 px-3">
                                        Status
                                    </th>

                                    <th className="py-4 px-3">
                                        Result
                                    </th>

                                    <th className="py-4 px-3 text-right">
                                        Actions
                                    </th>

                                </tr>

                                </thead>


                                <tbody>

                                {isLoading ? (

                                    <tr>

                                        <td
                                            colSpan="8"
                                            className="text-center py-10 text-gray-500"
                                        >

                                            <div className="flex items-center justify-center gap-2">

                                                <LoaderCircle
                                                    size={18}
                                                    className="animate-spin"
                                                />

                                                Loading interviews...

                                            </div>

                                        </td>

                                    </tr>

                                ) : filteredInterviews.length > 0 ? (

                                    filteredInterviews.map((item) => (

                                        <tr
                                            key={item.id}
                                            className="border-b border-black last:border-b-0 hover:bg-gray-50"
                                        >

                                            {/* INTERVIEWER */}

                                            <td className="py-3 px-3">

                                                <div>

                                                    <p className="font-semibold text-gray-900">
                                                        {item.interviewer?.name ?? "Unknown"}
                                                    </p>

                                                    <p className="text-xs text-gray-500">
                                                        {item.interviewer?.headline ?? "-"}
                                                    </p>

                                                </div>

                                            </td>


                                            {/* POSITION */}

                                            <td className="py-3 px-3">

                                                    <span className="font-medium">
                                                        {item.position?.position_title ?? "-"}
                                                    </span>

                                            </td>


                                            {/* ORGANIZATION */}

                                            <td className="py-3 px-3">

                                                    <span className="font-medium">
                                                        {item.position?.organization?.company_name ?? "-"}
                                                    </span>

                                            </td>


                                            {/* INTERVIEW DATE */}

                                            <td className="py-3 px-3 whitespace-nowrap">

                                                <p>
                                                    {formatScheduledDate(item.scheduled_at)}
                                                </p>

                                                <p className="text-xs text-gray-500 mt-1">
                                                    {formatScheduledTime(item.scheduled_at)}
                                                </p>

                                            </td>


                                            {/* MODE */}

                                            <td className="py-3 px-3">

                                                {item.interview_mode ?? "-"}

                                            </td>


                                            {/* STATUS */}

                                            <td className="py-3 px-3">

                                                    <span
                                                        className={`inline-block border px-2 py-1 text-[11px] font-semibold rounded-sm ${getStatusClass(
                                                            item.interview_status
                                                        )}`}
                                                    >

                                                        {getStatusLabel(item.interview_status)}

                                                    </span>

                                            </td>


                                            {/* RESULT */}

                                            <td className="py-3 px-3">

                                                    <span
                                                        className={`inline-block border px-2 py-1 text-[11px] font-semibold rounded-sm ${getResultClass(
                                                            item.interview_result
                                                        )}`}
                                                    >

                                                        {getResultLabel(item.interview_result)}

                                                    </span>

                                            </td>


                                            {/* ACTIONS */}

                                            <td className="py-3 px-3">

                                                <div className="flex justify-end items-center gap-1.5">

                                                    {/* VIEW */}

                                                    <button
                                                        type="button"
                                                        onClick={() => handleView(item)}
                                                        title="View interview"
                                                        className="w-8 h-8 border border-black rounded-full flex items-center justify-center hover:bg-black hover:text-white transition"
                                                    >

                                                        <Eye size={15} />

                                                    </button>

                                                </div>

                                            </td>

                                        </tr>

                                    ))

                                ) : (

                                    <tr>

                                        <td
                                            colSpan="8"
                                            className="text-center py-12"
                                        >

                                            <div className="flex flex-col items-center gap-2">

                                                <CalendarDays
                                                    size={32}
                                                    className="text-gray-400"
                                                />

                                                <p className="font-semibold text-gray-700">
                                                    No interviews found
                                                </p>

                                                <p className="text-xs text-gray-500">
                                                    You don't have any {activeTab.toLowerCase()} interviews.
                                                </p>

                                            </div>

                                        </td>

                                    </tr>

                                )}

                                </tbody>

                            </table>

                        </div>

                    </section>

                </section>

            </div>


            {/* INTERVIEW DETAIL MODAL */}

            {isModalOpen && (

                <InterviewDetail
                    closeModal={closeModal}
                    isLoadingDetails={isLoadingDetails}
                    selectedInterview={selectedInterview}
                    getStatusLabel={getStatusLabel}
                    getStatusClass={getStatusClass}
                    getResultLabel={getResultLabel}
                    getResultClass={getResultClass}
                    processingId={processingId}
                    handleInterviewAction={handleInterviewAction}
                />

            )}


            {/* CONFIRM MODAL */}

            <ConfirmAlertModal
                isOpen={isConfirmOpen}
                action={confirmAction}
                isLoading={processingId !== null}
                onConfirm={executeInterviewAction}
                onCancel={() => {

                    if (processingId !== null) return;

                    setIsConfirmOpen(false);
                    setConfirmAction(null);

                }}
            />


            {/* SUCCESS MODAL */}

            <SuccessAlertModal
                isOpen={isSuccessOpen}
                message={successMessage}
                onClose={() => {

                    setIsSuccessOpen(false);
                    setSuccessMessage("");

                }}
            />

        </>

    );

};

export default Interviews;
