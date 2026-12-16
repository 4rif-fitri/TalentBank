import React, { useEffect, useMemo, useState } from "react";

import { useRecuiter } from "@/pages/recruiter/context/RecuiterContext.jsx";
import StatCard from "@/components/atoms/StatCard/Index.jsx";
import TabNavigation from "@/components/molecules/TabNavigation/Index.jsx";

import {
    Eye,
    Mail,
    Building2,
    BriefcaseBusiness,
    MapPin,
    CalendarDays,
    Pencil,
    Trash2,
    LoaderCircle,
    X,
} from "lucide-react";

import api from "@/shared/appApi.js";
import {
    SuccessAlertModal,
    ConfirmAlertModal,
} from "@/components/modals/AlertModal/Index.jsx";
import { formatDateShort } from "@/components/utils/DateFormat.js";

// API/database status values used by the existing Laravel application.
const API_STATUSES = ["Pending", "Accept", "Reject", "Withdrawn", "Expired"];

const tabs = [
    { id: "All", label: "All" },
    { id: "Pending", label: "Pending" },
    { id: "Accepted", label: "Accepted" },
    { id: "Rejected", label: "Rejected" },
    { id: "Withdrawn", label: "Withdrawn" },
    { id: "Expired", label: "Expired" },
];

const initialEditForm = {
    title: "",
    expires_at: "",
    invitation_message: "",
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
        pending: "Pending",
        accept: "Accepted",
        accepted: "Accepted",
        reject: "Rejected",
        rejected: "Rejected",
        withdrawn: "Withdrawn",
        expired: "Expired",
    };

    return map[value] ?? (status || "-");
};

const getStatusClass = (status) => {
    const normalized = normalizeStatus(status);

    const styles = {
        Pending: "bg-amber-300 border-amber-500 text-amber-900",
        Accepted: "bg-green-300 border-green-500 text-green-900",
        Rejected: "bg-red-300 border-red-500 text-red-900",
        Withdrawn: "bg-gray-300 border-gray-500 text-gray-700",
        Expired: "bg-gray-300 border-gray-500 text-gray-700",
    };

    return styles[normalized] ?? "bg-gray-300 border-gray-500 text-gray-700";
};

const formatDate = (value) => {
    if (!value) return "-";

    try {
        return formatDateShort(value);
    } catch {
        const parsed = new Date(value);
        if (Number.isNaN(parsed.getTime())) return "-";

        return parsed.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    }
};

const toDateInput = (value) => {
    if (!value) return "";
    return String(value).split("T")[0].split(" ")[0];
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

const RecruiterInvitations = () => {
    const { profile, loading: profileLoading } = useRecuiter();

    const [activeTab, setActiveTab] = useState("Pending");
    const [allInvitations, setAllInvitations] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [pageError, setPageError] = useState("");

    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [selectedInvitation, setSelectedInvitation] = useState(null);
    const [isLoadingDetails, setIsLoadingDetails] = useState(false);

    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editForm, setEditForm] = useState(initialEditForm);
    const [isSaving, setIsSaving] = useState(false);
    const [editError, setEditError] = useState("");

    const [confirmAction, setConfirmAction] = useState(null);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);

    const [isSuccessOpen, setIsSuccessOpen] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");

    // =====================================================
    // GET INVITATIONS BY SENDER + STATUS
    // Route: GET /api/invitations/getInvitationsByStatusAndSenderId
    // This route reads sender_profile_id from the authenticated session.
    // =====================================================

    const getInvitationsByStatusAndSenderId = async (status) => {
        const response = await api.get(
            "/api/invitations/getInvitationsByStatusAndSenderId",
            {
                params: { status },
            }
        );

        return extractList(response);
    };

    const fetchAllInvitations = async () => {
        setIsLoading(true);
        setPageError("");

        try {
            // The service validates a status value, so "All" is assembled
            // from the supported status-specific endpoint calls.
            const results = await Promise.allSettled(
                API_STATUSES.map((status) =>
                    getInvitationsByStatusAndSenderId(status)
                )
            );

            const successfulLists = results
                .filter((result) => result.status === "fulfilled")
                .map((result) => result.value);

            const failedStatuses = results
                .map((result, index) => result.status === "rejected" ? API_STATUSES[index] : null)
                .filter(Boolean);

            const unique = new Map();
            successfulLists.flat().forEach((invitation) => {
                if (invitation?.id != null) {
                    unique.set(invitation.id, invitation);
                }
            });

            const data = Array.from(unique.values()).sort((a, b) => {
                return new Date(b.created_at || 0) - new Date(a.created_at || 0);
            });

            setAllInvitations(data);

            if (failedStatuses.length > 0) {
                console.warn("Some invitation status requests failed:", failedStatuses);
            }

            if (successfulLists.length === 0) {
                throw new Error("Unable to retrieve invitations for any status.");
            }
        } catch (error) {
            console.error("Get Recruiter Invitations Error:", error);
            console.error("API response:", error?.response?.data);
            setAllInvitations([]);
            setPageError(getErrorMessage(error));
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (profileLoading) return;

        if (!profile?.id) {
            setAllInvitations([]);
            setIsLoading(false);
            return;
        }

        fetchAllInvitations();
        // The API uses the authenticated session's user_profile_id as sender.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [profile?.id, profileLoading]);

    const filteredInvitations = useMemo(() => {
        if (activeTab === "All") return allInvitations;

        return allInvitations.filter(
            (item) => normalizeStatus(item.invitation_status) === activeTab
        );
    }, [allInvitations, activeTab]);

    // =====================================================
    // STATISTICS - same cards as Student Invitations page
    // =====================================================

    const pendingCount = allInvitations.filter(
        (item) => normalizeStatus(item.invitation_status) === "Pending"
    ).length;

    const acceptedCount = allInvitations.filter(
        (item) => normalizeStatus(item.invitation_status) === "Accepted"
    ).length;

    const rejectedCount = allInvitations.filter(
        (item) => normalizeStatus(item.invitation_status) === "Rejected"
    ).length;

    const withdrawnCount = allInvitations.filter(
        (item) => normalizeStatus(item.invitation_status) === "Withdrawn"
    ).length;

    // =====================================================
    // VIEW DETAILS
    // =====================================================

    const handleView = async (item) => {
        setSelectedInvitation(item);
        setIsDetailOpen(true);
        setIsLoadingDetails(true);

        try {
            const response = await api.get(
                `/api/invitations/getInvitationById/${item.id}`
            );

            const details = extractData(response);
            if (details && !Array.isArray(details)) {
                setSelectedInvitation(details);
            }
        } catch (error) {
            console.error("Get Invitation Details Error:", error);
            setPageError(getErrorMessage(error));
        } finally {
            setIsLoadingDetails(false);
        }
    };

    const closeDetail = () => {
        if (isProcessing) return;
        setIsDetailOpen(false);
        setSelectedInvitation(null);
        setIsLoadingDetails(false);
    };

    // =====================================================
    // EDIT INVITATION
    // =====================================================

    const openEdit = () => {
        if (!selectedInvitation) return;

        setEditForm({
            title: selectedInvitation.title || "",
            expires_at: toDateInput(selectedInvitation.expires_at),
            invitation_message: selectedInvitation.invitation_message || "",
        });
        setEditError("");
        setIsEditOpen(true);
    };

    const openEditFromList = async (item) => {
        setSelectedInvitation(item);
        setIsLoadingDetails(true);
        setEditError("");

        try {
            const response = await api.get(
                `/api/invitations/getInvitationById/${item.id}`
            );
            const details = extractData(response);
            const invitation = details && !Array.isArray(details) ? details : item;

            setSelectedInvitation(invitation);
            setEditForm({
                title: invitation.title || "",
                expires_at: toDateInput(invitation.expires_at),
                invitation_message: invitation.invitation_message || "",
            });
            setIsEditOpen(true);
        } catch (error) {
            console.error("Get Invitation Before Edit Error:", error);
            setSelectedInvitation(item);
            setEditForm({
                title: item.title || "",
                expires_at: toDateInput(item.expires_at),
                invitation_message: item.invitation_message || "",
            });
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

    const handleUpdateInvitation = async (event) => {
        event.preventDefault();
        if (!selectedInvitation?.id) return;

        const title = editForm.title.trim();
        const invitationMessage = editForm.invitation_message.trim();

        if (!title || !invitationMessage || !editForm.expires_at) {
            setEditError("Please complete all required fields.");
            return;
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const expiry = new Date(`${editForm.expires_at}T00:00:00`);
        if (Number.isNaN(expiry.getTime()) || expiry <= today) {
            setEditError("Expires date must be a future date.");
            return;
        }

        try {
            setIsSaving(true);
            const csrfToken = getCsrfToken();

            const response = await api.put(
                `/api/invitations/update/${selectedInvitation.id}`,
                {
                    title,
                    invitation_message: invitationMessage,
                    expires_at: editForm.expires_at,
                    ...(csrfToken ? { _token: csrfToken } : {}),
                },
                {
                    headers: csrfToken ? { "X-CSRF-TOKEN": csrfToken } : {},
                }
            );

            const updated = extractData(response);
            const updatedInvitation = {
                ...selectedInvitation,
                ...(updated && typeof updated === "object" ? updated : {}),
                title,
                invitation_message: invitationMessage,
                expires_at: editForm.expires_at,
            };

            setSelectedInvitation(updatedInvitation);
            setAllInvitations((previous) =>
                previous.map((item) =>
                    item.id === selectedInvitation.id
                        ? { ...item, ...updatedInvitation }
                        : item
                )
            );

            setIsEditOpen(false);
            setSuccessMessage(
                response?.data?.message || "Invitation updated successfully."
            );
            setIsSuccessOpen(true);

            // Refresh status if an expired invitation was reset to Pending.
            await fetchAllInvitations();
        } catch (error) {
            console.error("Update Invitation Error:", error);
            setEditError(getErrorMessage(error));
        } finally {
            setIsSaving(false);
        }
    };

    // =====================================================
    // WITHDRAW INVITATION
    // =====================================================

    const openWithdrawConfirmation = (invitation) => {
        setConfirmAction({
            id: invitation.id,
            type: "withdraw",
            title: "Withdraw Invitation",
            message: `Are you sure you want to withdraw the invitation sent to ${invitation.receiver?.name || "this student"}?`,
        });
        setIsConfirmOpen(true);
    };

    const executeWithdrawInvitation = async () => {
        if (!confirmAction?.id) return;

        const invitationId = confirmAction.id;

        try {
            setIsProcessing(true);

            const csrfToken = getCsrfToken();
            const response = await api.put(
                `/api/invitations/withdrawInvitation/${invitationId}`,
                csrfToken ? { _token: csrfToken } : {},
                {
                    headers: csrfToken ? { "X-CSRF-TOKEN": csrfToken } : {},
                }
            );

            const updated = extractData(response);
            const updatedStatus = updated?.invitation_status || "Withdrawn";

            setAllInvitations((previous) =>
                previous.map((item) =>
                    item.id === invitationId
                        ? { ...item, ...(updated || {}), invitation_status: updatedStatus }
                        : item
                )
            );

            setSelectedInvitation((previous) =>
                previous?.id === invitationId
                    ? { ...previous, ...(updated || {}), invitation_status: updatedStatus }
                    : previous
            );

            setIsConfirmOpen(false);
            setConfirmAction(null);
            setSuccessMessage(
                response?.data?.message || "Invitation withdrawn successfully."
            );
            setIsSuccessOpen(true);

            await fetchAllInvitations();
        } catch (error) {
            console.error("Withdraw Invitation Error:", error);
            setPageError(getErrorMessage(error));
            setIsConfirmOpen(false);
            setConfirmAction(null);
        } finally {
            setIsProcessing(false);
        }
    };

    const canEdit = (invitation) => {
        const status = normalizeStatus(invitation?.invitation_status);
        return status === "Pending" || status === "Expired";
    };

    const canWithdraw = (invitation) => {
        const status = normalizeStatus(invitation?.invitation_status);
        return status === "Pending" || status === "Expired";
    };

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <>
            <div className="space-y-8">
                <section>
                    <h1 className="text-3xl font-bold text-[#101B2D] mt-2">
                        Invitations
                    </h1>

                    <p className="text-sm text-gray-500 mt-2">
                        Manage invitations sent to students.
                    </p>

                    {/* STATISTICS - same layout as Student Invitations */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 mt-5">
                        <StatCard title="Pending Invitations" value={pendingCount} />
                        <StatCard title="Accepted Invitations" value={acceptedCount} />
                        <StatCard title="Rejected Invitations" value={rejectedCount} />
                        <StatCard title="Withdrawn Invitations" value={withdrawnCount} />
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
                            <table className="w-full min-w-[900px] border-collapse text-sm">
                                <thead>
                                <tr className="border-b border-black text-left text-gray-500 uppercase text-xs">
                                    <th className="py-4 px-3">Candidate</th>
                                    <th className="py-4 px-3">Position</th>
                                    <th className="py-4 px-3">Organization</th>
                                    <th className="py-4 px-3">Sent Date</th>
                                    <th className="py-4 px-3">Expires At</th>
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
                                                Loading invitations...
                                            </div>
                                        </td>
                                    </tr>
                                ) : filteredInvitations.length > 0 ? (
                                    filteredInvitations.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="border-b border-black last:border-b-0 hover:bg-gray-50"
                                        >
                                            <td className="py-3 px-3">
                                                <div>
                                                    <p className="font-semibold text-gray-900">
                                                        {item.receiver?.name || "Unknown Student"}
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        {item.receiver?.headline || item.receiver?.email || "-"}
                                                    </p>
                                                </div>
                                            </td>

                                            <td className="py-3 px-3">
                                                    <span className="font-medium">
                                                        {item.position?.position_title || "-"}
                                                    </span>
                                            </td>

                                            <td className="py-3 px-3">
                                                    <span className="font-medium">
                                                        {item.position?.organization?.company_name || "-"}
                                                    </span>
                                            </td>

                                            <td className="py-3 px-3 whitespace-nowrap">
                                                {formatDate(item.created_at)}
                                            </td>

                                            <td className="py-3 px-3 whitespace-nowrap">
                                                {formatDate(item.expires_at)}
                                            </td>

                                            <td className="py-3 px-3">
                                                    <span className={`inline-block border px-2 py-1 text-[11px] font-semibold rounded-sm ${getStatusClass(item.invitation_status)}`}>
                                                        {normalizeStatus(item.invitation_status)}
                                                    </span>
                                            </td>

                                            <td className="py-3 px-3">
                                                <div className="flex justify-end items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleView(item)}
                                                        title="View invitation"
                                                        className="w-8 h-8 border border-black rounded-full flex items-center justify-center hover:bg-black hover:text-white transition"
                                                    >
                                                        <Eye size={15} />
                                                    </button>

                                                    {canEdit(item) && (
                                                        <button
                                                            type="button"
                                                            onClick={() => openEditFromList(item)}
                                                            title="Edit invitation"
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
                                                <Mail size={32} className="text-gray-400" />
                                                <p className="font-semibold text-gray-700">No invitations found</p>
                                                <p className="text-xs text-gray-500">
                                                    You don't have any {activeTab.toLowerCase()} invitations.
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

            {/* INVITATION DETAIL MODAL */}
            {isDetailOpen && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) closeDetail();
                    }}
                >
                    <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white border-2 border-black shadow-[6px_6px_0_#000]">
                        <div className="flex items-center justify-between px-5 py-4 border-b border-black">
                            <h2 className="text-lg font-bold text-black">Invitation Details</h2>
                            <button
                                type="button"
                                onClick={closeDetail}
                                className="w-8 h-8 rounded-full border border-black flex items-center justify-center hover:bg-black hover:text-white transition"
                                aria-label="Close invitation details"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {isLoadingDetails ? (
                            <div className="flex justify-center items-center py-16 gap-2 text-gray-500">
                                <LoaderCircle size={20} className="animate-spin" />
                                Loading invitation details...
                            </div>
                        ) : selectedInvitation ? (
                            <div className="p-5 sm:p-7">
                                <div className="flex items-center gap-4 mb-7">
                                    <div className="w-20 h-20 shrink-0 border border-gray-200 bg-gray-50 flex items-center justify-center text-2xl font-bold text-gray-500">
                                        {(selectedInvitation.receiver?.name || "S").charAt(0).toUpperCase()}
                                    </div>
                                    <div className="min-w-0">
                                        <h3 className="text-xl sm:text-2xl font-extrabold text-gray-900">
                                            {selectedInvitation.receiver?.name || "Unknown Student"}
                                        </h3>
                                        <p className="text-sm text-gray-500">
                                            {selectedInvitation.receiver?.headline || selectedInvitation.receiver?.location || "Student"}
                                        </p>
                                        {selectedInvitation.receiver?.email && (
                                            <p className="text-xs text-gray-500 mt-1">
                                                {selectedInvitation.receiver.email}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-7">
                                    <div className="space-y-0">
                                        <DetailRow
                                            label="Company"
                                            value={selectedInvitation.position?.organization?.company_name}
                                            icon={<Building2 size={16} />}
                                        />
                                        <DetailRow
                                            label="Position"
                                            value={selectedInvitation.position?.position_title}
                                            icon={<BriefcaseBusiness size={16} />}
                                        />
                                        <DetailRow
                                            label="Department"
                                            value={selectedInvitation.position?.department}
                                        />
                                        <DetailRow
                                            label="Employment type"
                                            value={selectedInvitation.position?.employment_type}
                                        />
                                        <DetailRow
                                            label="Work location"
                                            value={selectedInvitation.position?.work_location}
                                            icon={<MapPin size={16} />}
                                        />
                                    </div>

                                    <div className="space-y-0">
                                        <DetailRow
                                            label="Invitation status"
                                            value={normalizeStatus(selectedInvitation.invitation_status)}
                                            badgeClass={getStatusClass(selectedInvitation.invitation_status)}
                                        />
                                        <DetailRow
                                            label="Message"
                                            value={selectedInvitation.invitation_message}
                                            multiline
                                        />
                                        <DetailRow
                                            label="Sent"
                                            value={formatDate(selectedInvitation.created_at)}
                                            icon={<CalendarDays size={16} />}
                                        />
                                        <DetailRow
                                            label="Expires"
                                            value={formatDate(selectedInvitation.expires_at)}
                                            icon={<CalendarDays size={16} />}
                                        />
                                        <DetailRow
                                            label="Created by"
                                            value={selectedInvitation.sender?.name || profile?.name}
                                        />
                                    </div>
                                </div>

                                <div className="mt-8">
                                    <h3 className="text-lg font-extrabold text-gray-900 mb-3">Actions</h3>
                                    <div className="flex flex-wrap gap-3">
                                        {selectedInvitation.receiver?.email && (
                                            <a
                                                href={`mailto:${selectedInvitation.receiver.email}`}
                                                className="inline-flex items-center gap-2 rounded-full border border-black bg-sky-300 px-4 py-2 text-sm font-semibold text-gray-900 hover:bg-sky-400 transition"
                                            >
                                                <Mail size={15} />
                                                Message Student
                                            </a>
                                        )}

                                        {canWithdraw(selectedInvitation) && (
                                            <button
                                                type="button"
                                                onClick={() => openWithdrawConfirmation(selectedInvitation)}
                                                disabled={isProcessing}
                                                className="inline-flex items-center gap-2 rounded-full border border-red-600 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 transition disabled:opacity-50"
                                            >
                                                <Trash2 size={15} />
                                                Withdraw Invitation
                                            </button>
                                        )}

                                        {canEdit(selectedInvitation) && (
                                            <button
                                                type="button"
                                                onClick={openEdit}
                                                className="inline-flex items-center gap-2 rounded-full border border-black px-4 py-2 text-sm font-semibold text-gray-900 hover:bg-black hover:text-white transition"
                                            >
                                                <Pencil size={15} />
                                                Edit Invitation
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="py-12 text-center text-gray-500">
                                Invitation details not available.
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* EDIT INVITATION MODAL */}
            {isEditOpen && (
                <div
                    className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-4"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) closeEdit();
                    }}
                >
                    <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white border-2 border-black shadow-[6px_6px_0_#000]">
                        <div className="flex items-center justify-between px-5 py-4 border-b border-black">
                            <h2 className="text-lg font-bold text-black">Edit Invitation</h2>
                            <button
                                type="button"
                                onClick={closeEdit}
                                disabled={isSaving}
                                className="w-8 h-8 rounded-full border border-black flex items-center justify-center hover:bg-black hover:text-white transition disabled:opacity-50"
                                aria-label="Close edit invitation"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleUpdateInvitation}>
                            <div className="p-5 sm:p-6 space-y-5">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold mb-2">Candidate</label>
                                        <input
                                            type="text"
                                            value={selectedInvitation?.receiver?.name || ""}
                                            readOnly
                                            className="w-full border border-gray-300 rounded-lg px-4 py-3 bg-gray-100 text-gray-600"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold mb-2">Position</label>
                                        <input
                                            type="text"
                                            value={selectedInvitation?.position?.position_title || ""}
                                            readOnly
                                            className="w-full border border-gray-300 rounded-lg px-4 py-3 bg-gray-100 text-gray-600"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold mb-2">Invitation Title</label>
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

                                <div>
                                    <label className="block text-sm font-semibold mb-2">Expires Date</label>
                                    <input
                                        type="date"
                                        name="expires_at"
                                        min={new Date().toISOString().split("T")[0]}
                                        value={editForm.expires_at}
                                        onChange={handleEditChange}
                                        required
                                        className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-400"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold mb-2">Message to Candidate</label>
                                    <textarea
                                        name="invitation_message"
                                        rows={5}
                                        maxLength={1000}
                                        value={editForm.invitation_message}
                                        onChange={handleEditChange}
                                        required
                                        className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-400 resize-y"
                                    />
                                    <p className="text-xs text-gray-400 text-right mt-1">
                                        {editForm.invitation_message.length}/1000
                                    </p>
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
                                    {isSaving ? "Updating..." : "Update"}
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
                onConfirm={executeWithdrawInvitation}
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

export default RecruiterInvitations;
