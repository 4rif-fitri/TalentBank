import React, { useEffect, useMemo, useState } from "react";

import { useRecuiter } from "@/pages/recruiter/context/RecuiterContext.jsx";
import StatCard from "@/components/atoms/StatCard/Index.jsx";
import TabNavigation from "@/components/molecules/TabNavigation/Index.jsx";

import {
    Eye,
    CalendarDays,
    Clock3,
    Building2,
    BriefcaseBusiness,
    MapPin,
    Video,
    Phone,
    Pencil,
    X,
    LoaderCircle,
    Mail,
    CalendarX,
    CheckCircle2,
} from "lucide-react";

import api from "@/shared/appApi.js";
import {
    SuccessAlertModal,
    ConfirmAlertModal,
} from "@/components/modals/AlertModal/Index.jsx";
import { formatDateShort } from "@/components/utils/DateFormat.js";

// Backend values from the interview workflow.
const INTERVIEW_STATUSES = ["Scheduled", "Completed", "Cancelled"];
const INTERVIEW_MODES = ["Online", "On-site", "Phone"];

const tabs = [
    { id: "Scheduled", label: "Scheduled" },
    { id: "Completed", label: "Completed" },
    { id: "Cancelled", label: "Cancelled" },
];

const initialEditForm = {
    title: "",
    interview_date: "",
    start_time: "10:00",
    interview_mode: "Online",
    meeting_url: "",
    location: "",
    recruiter_comment: "",
};

const extractData = (response) => response?.data?.data ?? response?.data ?? null;

const extractList = (response) => {
    const data = extractData(response);
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    return [];
};

const normalizeStatus = (status) => {
    const value = String(status ?? "").trim().toLowerCase();
    const map = {
        scheduled: "Scheduled",
        completed: "Completed",
        cancelled: "Cancelled",
        canceled: "Cancelled",
        rescheduled: "Rescheduled",
    };
    return map[value] ?? (status || "-");
};

const normalizeResult = (result) => {
    const value = String(result ?? "").trim().toLowerCase();
    const map = {
        pending: "Pending",
        pass: "Passed",
        passed: "Passed",
        fail: "Failed",
        failed: "Failed",
    };
    return map[value] ?? (result || "Pending");
};

const statusClass = (status) => {
    const styles = {
        Scheduled: "bg-sky-200 border-sky-500 text-sky-900",
        Completed: "bg-green-200 border-green-600 text-green-900",
        Cancelled: "bg-red-200 border-red-500 text-red-900",
        Rescheduled: "bg-violet-200 border-violet-500 text-violet-900",
    };
    return styles[normalizeStatus(status)] || "bg-gray-200 border-gray-400 text-gray-700";
};

const resultClass = (result) => {
    const styles = {
        Pending: "bg-amber-200 border-amber-500 text-amber-900",
        Passed: "bg-green-200 border-green-600 text-green-900",
        Failed: "bg-red-200 border-red-500 text-red-900",
    };
    return styles[normalizeResult(result)] || "bg-gray-200 border-gray-400 text-gray-700";
};

const getErrorMessage = (error) => {
    const errors = error?.response?.data?.errors;
    if (errors) {
        const first = Object.values(errors).flat()[0];
        if (first) return first;
    }
    return (
        error?.response?.data?.message ||
        error?.message ||
        "Something went wrong. Please try again."
    );
};

const getCsrfToken = () =>
    document.querySelector('meta[name="csrf-token"]')?.getAttribute("content") || "";

const getScheduledParts = (value) => {
    if (!value) return { date: "", time: "" };

    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
        const pad = (number) => String(number).padStart(2, "0");
        return {
            date: `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}`,
            time: `${pad(parsed.getHours())}:${pad(parsed.getMinutes())}`,
        };
    }

    const [datePart = "", timePart = ""] = String(value).split(/[T ]/);
    return { date: datePart, time: timePart.slice(0, 5) };
};

const formatDate = (value) => {
    if (!value) return "-";
    try {
        return formatDateShort(value);
    } catch {
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return "-";
        return date.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    }
};

const formatDateTime = (value) => {
    if (!value) return "-";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return date.toLocaleString("en-GB", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
};

const getCandidateName = (interview) =>
    interview?.interviewee?.name || interview?.candidate?.name || "Unknown Candidate";

const getCandidateEmail = (interview) =>
    interview?.interviewee?.email || interview?.candidate?.email || "";

const RecruiterInterviews = () => {
    const { profile, loading: profileLoading } = useRecuiter();

    const [activeTab, setActiveTab] = useState("Scheduled");
    const [allInterviews, setAllInterviews] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [pageError, setPageError] = useState("");

    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [selectedInterview, setSelectedInterview] = useState(null);
    const [isLoadingDetails, setIsLoadingDetails] = useState(false);

    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editForm, setEditForm] = useState(initialEditForm);
    const [editError, setEditError] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    const [confirmAction, setConfirmAction] = useState(null);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);

    const [isSuccessOpen, setIsSuccessOpen] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");

    // =====================================================
    // GET INTERVIEWS BY AUTHENTICATED INTERVIEWER
    // GET /api/interviews/getInterviewsByStatusAndInterviewerId
    // Omitting status returns all interviews for this interviewer.
    // =====================================================

    const fetchInterviews = async () => {
        setIsLoading(true);
        setPageError("");

        try {
            const response = await api.get(
                "/api/interviews/getInterviewsByStatusAndInterviewerId"
            );
            const data = extractList(response);
            setAllInterviews(data);
            console.log("Recruiter Interviews:", data);
        } catch (error) {
            console.error("Get Recruiter Interviews Error:", error);
            console.error("API response:", error?.response?.data);
            setAllInterviews([]);
            setPageError(getErrorMessage(error));
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (profileLoading) return;

        if (!profile?.id) {
            setAllInterviews([]);
            setIsLoading(false);
            return;
        }

        fetchInterviews();
        // Backend identifies interviewer from the authenticated session.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [profile?.id, profileLoading]);

    const filteredInterviews = useMemo(() => {
        return allInterviews.filter(
            (item) => normalizeStatus(item.interview_status) === activeTab
        );
    }, [allInterviews, activeTab]);

    // =====================================================
    // STATISTICS
    // =====================================================

    const scheduledCount = allInterviews.filter(
        (item) => normalizeStatus(item.interview_status) === "Scheduled"
    ).length;
    const completedCount = allInterviews.filter(
        (item) => normalizeStatus(item.interview_status) === "Completed"
    ).length;
    const cancelledCount = allInterviews.filter(
        (item) => normalizeStatus(item.interview_status) === "Cancelled"
    ).length;
    const totalCount = allInterviews.length;

    // =====================================================
    // VIEW INTERVIEW DETAILS
    // =====================================================

    const handleView = async (item) => {
        setSelectedInterview(item);
        setIsDetailOpen(true);
        setIsLoadingDetails(true);

        try {
            const response = await api.get(
                `/api/interviews/getInterviewById/${item.id}`
            );
            const details = extractData(response);
            if (details && !Array.isArray(details)) {
                setSelectedInterview(details);
            }
        } catch (error) {
            console.error("Get Interview Details Error:", error);
            setPageError(getErrorMessage(error));
        } finally {
            setIsLoadingDetails(false);
        }
    };

    const closeDetail = () => {
        if (isProcessing || isSaving) return;
        setIsDetailOpen(false);
        setSelectedInterview(null);
        setIsLoadingDetails(false);
    };

    // =====================================================
    // EDIT INTERVIEW
    // =====================================================

    const prepareEditForm = (interview) => {
        const scheduled = getScheduledParts(interview?.scheduled_at);
        setEditForm({
            title: interview?.title || "",
            interview_date: scheduled.date,
            start_time: scheduled.time || "10:00",
            interview_mode: interview?.interview_mode || "Online",
            meeting_url: interview?.meeting_url || "",
            location: interview?.location || "",
            recruiter_comment: interview?.recruiter_comment || "",
        });
        setEditError("");
    };

    const openEdit = () => {
        if (!selectedInterview) return;
        prepareEditForm(selectedInterview);
        setIsEditOpen(true);
    };

    const openEditFromList = async (item) => {
        setSelectedInterview(item);
        setIsDetailOpen(true);
        setIsLoadingDetails(true);
        try {
            const response = await api.get(
                `/api/interviews/getInterviewById/${item.id}`
            );
            const details = extractData(response);
            const interview = details && !Array.isArray(details) ? details : item;
            setSelectedInterview(interview);
            prepareEditForm(interview);
            setIsEditOpen(true);
        } catch (error) {
            console.error("Get Interview Before Edit Error:", error);
            prepareEditForm(item);
            setIsEditOpen(true);
        } finally {
            setIsLoadingDetails(false);
        }
    };

    const closeEdit = () => {
        if (isSaving) return;
        setIsEditOpen(false);
        setEditError("");
    };

    const handleEditChange = (event) => {
        const { name, value } = event.target;
        setEditForm((previous) => ({ ...previous, [name]: value }));
        setEditError("");
    };

    const handleUpdateInterview = async (event) => {
        event.preventDefault();
        if (!selectedInterview?.id) return;

        const title = editForm.title.trim();
        const mode = editForm.interview_mode;
        const meetingUrl = editForm.meeting_url.trim();
        const location = editForm.location.trim();
        const recruiterComment = editForm.recruiter_comment.trim();

        if (!title || !editForm.interview_date || !editForm.start_time || !mode) {
            setEditError("Please complete all required fields.");
            return;
        }
        if (mode === "Online" && !meetingUrl) {
            setEditError("Please enter the meeting URL for an online interview.");
            return;
        }
        if (mode === "On-site" && !location) {
            setEditError("Please enter the physical interview location.");
            return;
        }

        const scheduledAt = `${editForm.interview_date} ${editForm.start_time}:00`;
        const scheduledDate = new Date(`${editForm.interview_date}T${editForm.start_time}:00`);
        if (Number.isNaN(scheduledDate.getTime()) || scheduledDate <= new Date()) {
            setEditError("Interview date and time must be in the future.");
            return;
        }

        const payload = {
            title,
            scheduled_at: scheduledAt,
            interview_mode: mode,
            location: mode === "On-site" ? location : null,
            meeting_url: mode === "Online" ? meetingUrl : null,
            recruiter_comment: recruiterComment || null,
            // Preserve the existing result when editing the interview details.
            interview_result: selectedInterview.interview_result || "Pending",
        };

        try {
            setIsSaving(true);
            const csrfToken = getCsrfToken();
            const response = await api.put(
                `/api/interviews/update/${selectedInterview.id}`,
                {
                    ...payload,
                    ...(csrfToken ? { _token: csrfToken } : {}),
                },
                {
                    headers: csrfToken ? { "X-CSRF-TOKEN": csrfToken } : {},
                }
            );

            const updated = extractData(response);
            const updatedInterview = {
                ...selectedInterview,
                ...(updated && typeof updated === "object" ? updated : {}),
                ...payload,
            };

            setSelectedInterview(updatedInterview);
            setAllInterviews((previous) =>
                previous.map((item) =>
                    item.id === selectedInterview.id
                        ? { ...item, ...updatedInterview }
                        : item
                )
            );

            setIsEditOpen(false);
            setSuccessMessage(
                response?.data?.message || "Interview updated successfully."
            );
            setIsSuccessOpen(true);
            await fetchInterviews();
        } catch (error) {
            console.error("Update Interview Error:", error);
            setEditError(getErrorMessage(error));
        } finally {
            setIsSaving(false);
        }
    };

    // =====================================================
    // COMPLETE / CANCEL INTERVIEW
    // =====================================================

    const openStatusConfirmation = (interview, action) => {
        if (!interview?.id) return;

        const isComplete = action === "complete";

        // The shared ConfirmAlertModal displays the confirmation dialog.
        // Keep the detail modal underneath, matching the supplied screenshot.
        setConfirmAction({
            id: interview.id,
            type: action,
            title: isComplete ? "Complete Interview?" : "Cancel Interview?",
            message: isComplete
                ? "Are you sure you want to mark this interview as completed? This action will update your interview status."
                : "Are you sure you want to cancel this interview? This action will update your interview status.",
        });
        setIsConfirmOpen(true);
    };

    const executeInterviewStatusAction = async () => {
        if (!confirmAction?.id) return;

        const { id, type } = confirmAction;
        const isComplete = type === "complete";
        const endpoint = isComplete
            ? `/api/interviews/completeInterview/${id}`
            : `/api/interviews/cancelInterview/${id}`;

        try {
            setIsProcessing(true);
            const csrfToken = getCsrfToken();
            const response = await api.put(
                endpoint,
                csrfToken ? { _token: csrfToken } : {},
                {
                    headers: csrfToken ? { "X-CSRF-TOKEN": csrfToken } : {},
                }
            );

            const updated = extractData(response);
            const updatedStatus = isComplete ? "Completed" : "Cancelled";

            setAllInterviews((previous) =>
                previous.map((item) =>
                    item.id === id
                        ? { ...item, ...(updated || {}), interview_status: updatedStatus }
                        : item
                )
            );
            setSelectedInterview((previous) =>
                previous?.id === id
                    ? { ...previous, ...(updated || {}), interview_status: updatedStatus }
                    : previous
            );

            setIsConfirmOpen(false);
            setConfirmAction(null);
            setSuccessMessage(
                response?.data?.message ||
                (isComplete
                    ? "Interview marked as completed successfully."
                    : "Interview cancelled successfully.")
            );
            setIsSuccessOpen(true);
            await fetchInterviews();
        } catch (error) {
            console.error("Update Interview Status Error:", error);
            setPageError(getErrorMessage(error));
            setIsConfirmOpen(false);
            setConfirmAction(null);
        } finally {
            setIsProcessing(false);
        }
    };

    const canEdit = (interview) =>
        normalizeStatus(interview?.interview_status) !== "Cancelled";

    const canComplete = (interview) =>
        normalizeStatus(interview?.interview_status) === "Scheduled";

    // Keep Cancel available for completed interviews to match the supplied
    // recruiter detail UI; cancelled interviews cannot be cancelled again.
    const canCancel = (interview) =>
        normalizeStatus(interview?.interview_status) !== "Cancelled";

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <>
            <div className="space-y-8">
                <section>
                    <h1 className="text-3xl font-bold text-[#101B2D] mt-2">
                        Interviews
                    </h1>
                    <p className="text-sm text-gray-500 mt-2">
                        Manage interviews scheduled with your candidates.
                    </p>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 mt-5">
                        <StatCard title="Total Interviews" value={totalCount} />
                        <StatCard title="Scheduled" value={scheduledCount} />
                        <StatCard title="Completed" value={completedCount} />
                        <StatCard title="Cancelled" value={cancelledCount} />
                    </div>

                    <section className="border border-black bg-white brutal-shadow mt-5">
                        <TabNavigation
                            tabs={tabs}
                            activeTab={activeTab}
                            setActiveTab={setActiveTab}
                        />

                        {pageError && (
                            <div className="mx-4 mt-4 border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700 rounded-sm">
                                {pageError}
                            </div>
                        )}

                        <div className="w-full overflow-x-auto px-4 pb-4">
                            <table className="w-full min-w-[950px] border-collapse text-sm">
                                <thead>
                                <tr className="border-b border-black text-left text-gray-500 uppercase text-xs">
                                    <th className="py-4 px-3">Candidate</th>
                                    <th className="py-4 px-3">Position</th>
                                    <th className="py-4 px-3">Organization</th>
                                    <th className="py-4 px-3">Scheduled At</th>
                                    <th className="py-4 px-3">Mode</th>
                                    <th className="py-4 px-3">Status</th>
                                    <th className="py-4 px-3 text-right">Actions</th>
                                </tr>
                                </thead>

                                <tbody>
                                {isLoading || profileLoading ? (
                                    <tr>
                                        <td colSpan="7" className="text-center py-10 text-gray-500">
                                            <div className="flex items-center justify-center gap-2">
                                                <LoaderCircle size={18} className="animate-spin" />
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
                                            <td className="py-3 px-3">
                                                <p className="font-semibold text-gray-900">
                                                    {getCandidateName(item)}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {item.interviewee?.headline || item.interviewee?.location || "-"}
                                                </p>
                                            </td>
                                            <td className="py-3 px-3 font-medium">
                                                {item.position?.position_title || "-"}
                                            </td>
                                            <td className="py-3 px-3 font-medium">
                                                {item.position?.organization?.company_name || "-"}
                                            </td>
                                            <td className="py-3 px-3 whitespace-nowrap">
                                                {formatDateTime(item.scheduled_at)}
                                            </td>
                                            <td className="py-3 px-3">
                                                {item.interview_mode || "-"}
                                            </td>
                                            <td className="py-3 px-3">
                                                    <span className={`inline-block border px-2 py-1 text-[11px] font-semibold rounded-sm ${statusClass(item.interview_status)}`}>
                                                        {normalizeStatus(item.interview_status)}
                                                    </span>
                                            </td>
                                            <td className="py-3 px-3">
                                                <div className="flex justify-end items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleView(item)}
                                                        title="View interview"
                                                        className="w-8 h-8 border border-black rounded-full flex items-center justify-center hover:bg-black hover:text-white transition"
                                                    >
                                                        <Eye size={15} />
                                                    </button>
                                                    {canEdit(item) && (
                                                        <button
                                                            type="button"
                                                            onClick={() => openEditFromList(item)}
                                                            title="Edit interview"
                                                            className="w-8 h-8 border border-black rounded-full flex items-center justify-center hover:bg-black hover:text-white transition"
                                                        >
                                                            <Pencil size={15} />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="7" className="text-center py-12">
                                            <div className="flex flex-col items-center gap-2">
                                                <CalendarDays size={32} className="text-gray-400" />
                                                <p className="font-semibold text-gray-700">No interviews found</p>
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
            {isDetailOpen && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) closeDetail();
                    }}
                >
                    <div className="w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-white border-2 border-black shadow-[6px_6px_0_#000]">
                        <div className="flex items-center justify-between px-5 py-4 border-b border-black">
                            <h2 className="text-lg font-bold text-black">Interview Details</h2>
                            <button
                                type="button"
                                onClick={closeDetail}
                                className="w-8 h-8 rounded-full border border-black flex items-center justify-center hover:bg-black hover:text-white transition"
                                aria-label="Close interview details"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {isLoadingDetails ? (
                            <div className="flex justify-center items-center py-16 gap-2 text-gray-500">
                                <LoaderCircle size={20} className="animate-spin" />
                                Loading interview details...
                            </div>
                        ) : selectedInterview ? (
                            <div className="p-5 sm:p-7">
                                <div className="flex items-start gap-4 mb-7">
                                    <div className="w-20 h-20 shrink-0 border border-gray-200 bg-gray-50 flex items-center justify-center text-2xl font-bold text-gray-500 overflow-hidden">
                                        {selectedInterview.interviewee?.profile_image && selectedInterview.interviewee.profile_image !== "default.png" ? (
                                            <img
                                                src={selectedInterview.interviewee.profile_image}
                                                alt={getCandidateName(selectedInterview)}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            getCandidateName(selectedInterview).charAt(0).toUpperCase()
                                        )}
                                    </div>
                                    <div className="min-w-0">
                                        <h3 className="text-xl sm:text-2xl font-extrabold text-gray-900">
                                            {getCandidateName(selectedInterview)}
                                        </h3>
                                        <p className="text-sm text-gray-500">
                                            {selectedInterview.interviewee?.location || "-"}
                                        </p>
                                        <p className="text-sm font-semibold text-gray-700 mt-3">
                                            {selectedInterview.interviewee?.headline || "Candidate"}
                                        </p>
                                        {selectedInterview.interviewee?.email && (
                                            <p className="text-xs text-gray-500 mt-1">
                                                {selectedInterview.interviewee.email}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-7">
                                    <div className="space-y-0">
                                        <DetailRow
                                            label="Company"
                                            value={selectedInterview.position?.organization?.company_name}
                                            icon={<Building2 size={16} />}
                                        />
                                        <DetailRow
                                            label="Position"
                                            value={selectedInterview.position?.position_title}
                                            icon={<BriefcaseBusiness size={16} />}
                                        />
                                        <DetailRow
                                            label="Department"
                                            value={selectedInterview.position?.department}
                                        />
                                        <DetailRow
                                            label="Interview mode"
                                            value={selectedInterview.interview_mode}
                                            icon={selectedInterview.interview_mode === "Online" ? <Video size={16} /> : selectedInterview.interview_mode === "Phone" ? <Phone size={16} /> : <MapPin size={16} />}
                                        />
                                        {selectedInterview.interview_mode === "Online" && (
                                            <DetailRow
                                                label="Meeting URL"
                                                value={selectedInterview.meeting_url}
                                                multiline
                                            />
                                        )}
                                        {selectedInterview.interview_mode === "On-site" && (
                                            <DetailRow
                                                label="Location"
                                                value={selectedInterview.location}
                                                multiline
                                            />
                                        )}
                                    </div>

                                    <div className="space-y-0">
                                        <DetailRow
                                            label="Scheduled"
                                            value={formatDateTime(selectedInterview.scheduled_at)}
                                            icon={<CalendarDays size={16} />}
                                        />
                                        <DetailRow
                                            label="Interview result"
                                            value={normalizeResult(selectedInterview.interview_result)}
                                            badgeClass={resultClass(selectedInterview.interview_result)}
                                        />
                                        <DetailRow
                                            label="Interview status"
                                            value={normalizeStatus(selectedInterview.interview_status)}
                                            badgeClass={statusClass(selectedInterview.interview_status)}
                                        />
                                        <DetailRow
                                            label="Recruiter comment"
                                            value={selectedInterview.recruiter_comment}
                                            multiline
                                        />
                                        <DetailRow
                                            label="Created At"
                                            value={formatDate(selectedInterview.created_at)}
                                            icon={<Clock3 size={16} />}
                                        />
                                        <DetailRow
                                            label="Created By"
                                            value={selectedInterview.interviewer?.name || profile?.name}
                                        />
                                    </div>
                                </div>

                                <div className="mt-8">
                                    <h3 className="text-lg font-extrabold text-gray-900 mb-3">Actions</h3>
                                    <div className="flex flex-wrap gap-3">
                                        {getCandidateEmail(selectedInterview) && (
                                            <a
                                                href={`mailto:${getCandidateEmail(selectedInterview)}`}
                                                className="inline-flex items-center gap-2 rounded-full border border-black bg-sky-300 px-4 py-2 text-sm font-semibold text-gray-900 hover:bg-sky-400 transition"
                                            >
                                                <Mail size={15} />
                                                Message Student
                                            </a>
                                        )}

                                        {canCancel(selectedInterview) && (
                                            <button
                                                type="button"
                                                onClick={() => openStatusConfirmation(selectedInterview, "cancel")}
                                                disabled={isProcessing}
                                                className="inline-flex items-center gap-2 rounded-full border border-red-600 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 transition disabled:opacity-50"
                                            >
                                                <CalendarX size={15} />
                                                Cancel
                                            </button>
                                        )}

                                        {canComplete(selectedInterview) ? (
                                            <button
                                                type="button"
                                                onClick={() => openStatusConfirmation(selectedInterview, "complete")}
                                                disabled={isProcessing}
                                                className="inline-flex items-center gap-2 rounded-full border border-gray-400 bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-200 transition disabled:opacity-50"
                                            >
                                                <CheckCircle2 size={15} />
                                                Completed
                                            </button>
                                        ) : normalizeStatus(selectedInterview.interview_status) === "Completed" ? (
                                            <span className="inline-flex items-center gap-2 rounded-full border border-gray-400 bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-500">
                                                <CheckCircle2 size={15} />
                                                Completed
                                            </span>
                                        ) : normalizeStatus(selectedInterview.interview_status) === "Cancelled" ? (
                                            <span className="inline-flex items-center gap-2 rounded-full border border-red-400 bg-red-50 px-4 py-2 text-sm font-semibold text-red-600">
                                                <CalendarX size={15} />
                                                Cancelled
                                            </span>
                                        ) : null}

                                        {canEdit(selectedInterview) && (
                                            <button
                                                type="button"
                                                onClick={openEdit}
                                                className="inline-flex items-center gap-2 rounded-full border border-black px-4 py-2 text-sm font-semibold text-gray-900 hover:bg-black hover:text-white transition"
                                            >
                                                <Pencil size={15} />
                                                Edit Interview
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="py-12 text-center text-gray-500">
                                Interview details not available.
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* EDIT INTERVIEW MODAL */}
            {isEditOpen && (
                <div
                    className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-4"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) closeEdit();
                    }}
                >
                    <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white border-2 border-black shadow-[6px_6px_0_#000]">
                        <div className="flex items-center justify-between px-5 py-4 border-b border-black">
                            <h2 className="text-lg font-bold text-black">Edit Interview</h2>
                            <button
                                type="button"
                                onClick={closeEdit}
                                disabled={isSaving}
                                className="w-8 h-8 rounded-full border border-black flex items-center justify-center hover:bg-black hover:text-white transition disabled:opacity-50"
                                aria-label="Close edit interview"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleUpdateInterview}>
                            <div className="p-5 sm:p-6 space-y-5">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold mb-2">Candidate</label>
                                        <input
                                            type="text"
                                            value={getCandidateName(selectedInterview)}
                                            readOnly
                                            className="w-full border border-gray-300 rounded-lg px-4 py-3 bg-gray-100 text-gray-600"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold mb-2">Position</label>
                                        <input
                                            type="text"
                                            value={selectedInterview?.position?.position_title || ""}
                                            readOnly
                                            className="w-full border border-gray-300 rounded-lg px-4 py-3 bg-gray-100 text-gray-600"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold mb-2">Title</label>
                                    <input
                                        type="text"
                                        name="title"
                                        value={editForm.title}
                                        onChange={handleEditChange}
                                        maxLength={255}
                                        required
                                        className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-400"
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold mb-2">Interview Date</label>
                                        <input
                                            type="date"
                                            name="interview_date"
                                            min={new Date().toISOString().split("T")[0]}
                                            value={editForm.interview_date}
                                            onChange={handleEditChange}
                                            required
                                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-400"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold mb-2">Start Time</label>
                                        <input
                                            type="time"
                                            name="start_time"
                                            value={editForm.start_time}
                                            onChange={handleEditChange}
                                            required
                                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-400"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold mb-3">
                                        Interview Mode <span className="text-red-600">*</span>
                                    </label>
                                    <div className="flex flex-wrap gap-6 sm:justify-evenly px-2">
                                        {INTERVIEW_MODES.map((mode) => (
                                            <label key={mode} className="inline-flex items-center gap-2 text-sm cursor-pointer">
                                                <input
                                                    type="radio"
                                                    name="interview_mode"
                                                    value={mode}
                                                    checked={editForm.interview_mode === mode}
                                                    onChange={handleEditChange}
                                                    required
                                                    className="accent-blue-600"
                                                />
                                                {mode}
                                                {mode === "Online" && <Video size={16} />}
                                                {mode === "On-site" && <Building2 size={16} />}
                                                {mode === "Phone" && <Phone size={16} />}
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                {editForm.interview_mode === "Online" && (
                                    <div>
                                        <label className="block text-sm font-semibold mb-2">
                                            Meeting Link / URL <span className="text-red-600">*</span>
                                        </label>
                                        <input
                                            type="url"
                                            name="meeting_url"
                                            value={editForm.meeting_url}
                                            onChange={handleEditChange}
                                            required
                                            placeholder="https://meet.google.com/..."
                                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-400"
                                        />
                                    </div>
                                )}

                                {editForm.interview_mode === "On-site" && (
                                    <div>
                                        <label className="block text-sm font-semibold mb-2">
                                            Physical Location <span className="text-red-600">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            name="location"
                                            value={editForm.location}
                                            onChange={handleEditChange}
                                            required
                                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-400"
                                        />
                                    </div>
                                )}

                                <div>
                                    <label className="block text-sm font-semibold mb-2">Recruiter Comment</label>
                                    <textarea
                                        name="recruiter_comment"
                                        rows={4}
                                        value={editForm.recruiter_comment}
                                        onChange={handleEditChange}
                                        className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-400 resize-y"
                                    />
                                </div>

                                {editError && (
                                    <div className="border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700 rounded-sm">
                                        {editError}
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-end gap-3 px-5 py-4 border-t border-gray-200">
                                <button
                                    type="button"
                                    onClick={closeEdit}
                                    disabled={isSaving}
                                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-100 disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 inline-flex items-center gap-2"
                                >
                                    {isSaving && <LoaderCircle size={15} className="animate-spin" />}
                                    {isSaving ? "Saving..." : "Save"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* SHARED PROJECT ALERT COMPONENTS */}
            <ConfirmAlertModal
                isOpen={isConfirmOpen}
                action={confirmAction}
                isLoading={isProcessing}
                onConfirm={executeInterviewStatusAction}
                onCancel={() => {
                    if (isProcessing) return;
                    setIsConfirmOpen(false);
                    setConfirmAction(null);
                }}
            />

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

const DetailRow = ({ label, value, icon, badgeClass, multiline = false }) => (
    <div className="grid grid-cols-[minmax(105px,0.8fr)_minmax(0,1.4fr)] gap-3 py-3 border-b border-gray-200">
        <div className="flex items-start gap-2 text-xs text-gray-500">
            {icon && <span className="mt-0.5">{icon}</span>}
            <span>{label}</span>
        </div>
        <div className="min-w-0 text-sm text-gray-900">
            {badgeClass ? (
                <span className={`inline-block border px-2 py-1 text-[11px] font-semibold rounded-sm ${badgeClass}`}>
                    {value || "-"}
                </span>
            ) : (
                <p className={multiline ? "whitespace-pre-line break-words leading-relaxed" : "break-words"}>
                    {value || "-"}
                </p>
            )}
        </div>
    </div>
);

export default RecruiterInterviews;
