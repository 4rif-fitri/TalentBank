
import React, { useEffect, useMemo, useState } from "react";

import { useStudent } from "@/pages/student/context/StudentContext.jsx";
import StatCard from "@/components/atoms/StatCard/Index.jsx";
import TabNavigation from "@/components/molecules/TabNavigation/Index.jsx";

import {
    Eye,
    Mail,
    XCircle,
    LoaderCircle,
} from "lucide-react";

import api from "@/shared/appApi.js";
import InvitationDetail from "@/components/modals/Invitation/Detail.jsx";

const Invitations = () => {
    const [activeTab, setActiveTab] = useState("All");

    const [allInvitations, setAllInvitations] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedInvitation, setSelectedInvitation] = useState(null);
    const [isLoadingDetails, setIsLoadingDetails] = useState(false);

    const [processingId, setProcessingId] = useState(null);

    const { profile, loading } = useStudent();

    // ==========================================
    // TABS
    // ==========================================

    const tabs = [
        { id: "All", label: "All" },
        { id: "Pending", label: "Pending" },
        { id: "Accepted", label: "Accepted" },
        { id: "Rejected", label: "Rejected" },
        { id: "Withdrawn", label: "Withdrawn" },
        { id: "Expired", label: "Expired" },
    ];

    // ==========================================
    // HELPER: EXTRACT API DATA
    // ==========================================

    const extractResponseData = (responseData) => {
        return responseData?.data ?? responseData;
    };

    // ==========================================
    // HELPER: NORMALIZE STATUS
    // Support both Accept/Accepted and Reject/Rejected
    // ==========================================

    const normalizeStatus = (status) => {
        const normalized = String(status ?? "").trim().toLowerCase();

        const statusMapping = {
            pending: "Pending",
            accept: "Accepted",
            accepted: "Accepted",
            reject: "Rejected",
            rejected: "Rejected",
            withdrawn: "Withdrawn",
            expired: "Expired",
        };

        return statusMapping[normalized] ?? status;
    };

    // ==========================================
    // GET ALL INVITATIONS
    // ==========================================

    const getInvitationsByReceiverId = async () => {
        setIsLoading(true);

        try {
            const response = await api.get(
                "/api/invitations/getInvitationsByReceiverId"
            );

            const data = extractResponseData(response.data);

            setAllInvitations(Array.isArray(data) ? data : []);

            console.log("All Invitations:", data);

        } catch (error) {
            console.error("Get All Invitations Error:", error);
            console.error("Error Response:", error.response?.data);

            setAllInvitations([]);

        } finally {
            setIsLoading(false);
        }
    };

    // ==========================================
    // USE EFFECT
    // ==========================================

    useEffect(() => {
        if (loading) return;

        if (!profile?.id) {
            setAllInvitations([]);
            setIsLoading(false);
            return;
        }

        getInvitationsByReceiverId();

    }, [profile?.id, loading]);

    // ==========================================
    // FILTER INVITATIONS BY TAB (FRONTEND)
    // ==========================================

    const filteredInvitations = useMemo(() => {
        if (activeTab === "All") {
            return allInvitations;
        }

        return allInvitations.filter(
            (item) => normalizeStatus(item.invitation_status) === activeTab
        );

    }, [allInvitations, activeTab]);

    // ==========================================
    // STATISTICS
    // ==========================================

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

    // ==========================================
    // ACCEPT / REJECT INVITATION
    // ==========================================

    const handleInvitationAction = async (id, action) => {
        const actionName = action === "accept" ? "Accept" : "Reject";

        try {
            setProcessingId(id);

            const response = await api.put(
                `/api/invitations/${action}Invitation/${id}`
            );

            console.log(
                `${actionName} Invitation Response:`,
                response.data
            );

            // Keep the API/database status values
            const updatedStatus = action === "accept" ? "Accept" : "Reject";

            // Update all invitations
            setAllInvitations((prev) =>
                prev.map((item) =>
                    item.id === id
                        ? {
                            ...item,
                            invitation_status: updatedStatus,
                        }
                        : item
                )
            );

            // Update selected invitation in modal
            setSelectedInvitation((prev) => {
                if (!prev || prev.id !== id) return prev;

                return {
                    ...prev,
                    invitation_status: updatedStatus,
                };
            });

        } catch (error) {
            console.error(
                `${actionName} Invitation Error:`,
                error
            );

            console.error(
                "Error Response:",
                error.response?.data
            );

            alert(
                error.response?.data?.message ||
                `Failed to ${actionName.toLowerCase()} invitation.`
            );

        } finally {
            setProcessingId(null);
        }
    };

    // ==========================================
    // GET INVITATION BY ID
    // ==========================================

    const handleView = async (item) => {
        console.log("VIEW BUTTON CLICKED:", item);

        setIsModalOpen(true);
        setSelectedInvitation(item);
        setIsLoadingDetails(true);

        try {
            const response = await api.get(
                `/api/invitations/getInvitationById/${item.id}`
            );

            const data = extractResponseData(response.data);

            if (data && !Array.isArray(data)) {
                setSelectedInvitation(data);
            }

            console.log("Invitation Details:", data);

        } catch (error) {
            console.error("Get Invitation Details Error:", error);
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
        setSelectedInvitation(null);
        setIsLoadingDetails(false);
    };

    // ==========================================
    // STATUS STYLE
    // ==========================================

    const getStatusClass = (status) => {
        const normalizedStatus = normalizeStatus(status);

        const styles = {
            Pending: "bg-amber-300 border-amber-500 text-amber-900",
            Accepted: "bg-green-300 border-green-500 text-green-900",
            Rejected: "bg-red-300 border-red-500 text-red-900",
            Withdrawn: "bg-gray-300 border-gray-500 text-gray-700",
            Expired: "bg-gray-300 border-gray-500 text-gray-700",
        };

        return styles[normalizedStatus] ?? "bg-gray-300 border-gray-500";
    };

    // ==========================================
    // STATUS LABEL
    // ==========================================

    const getStatusLabel = (status) => {
        return normalizeStatus(status) ?? "-";
    };

    // ==========================================
    // FORMAT DATE
    // ==========================================

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    // ==========================================
    // RENDER
    // ==========================================

    return (
        <div className="space-y-8">

            {/* PAGE HEADER */}

            <section>
                <h1 className="text-3xl font-bold text-[#101B2D] mt-2">
                    Invitations
                </h1>

                <p className="text-sm text-gray-500 mt-2">
                    Manage your job invitations from organizations.
                </p>

                {/* STATISTICS */}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 mt-5">

                    <StatCard
                        title="Pending Invitations"
                        value={pendingCount}
                    />

                    <StatCard
                        title="Accepted Invitations"
                        value={acceptedCount}
                    />

                    <StatCard
                        title="Rejected Invitations"
                        value={rejectedCount}
                    />

                    <StatCard
                        title="Withdrawn Invitations"
                        value={withdrawnCount}
                    />

                </div>

                {/* TABLE SECTION */}

                <section className="border border-black bg-white brutal-shadow mt-5">

                    {/* TABS */}

                    <TabNavigation
                        tabs={tabs}
                        activeTab={activeTab}
                        setActiveTab={setActiveTab}
                    />

                    {/* TABLE */}

                    <div className="w-full overflow-x-auto px-4 pb-4">

                        <table className="w-full min-w-[900px] border-collapse text-sm">

                            <thead>
                            <tr className="border-b border-black text-left text-gray-500 uppercase text-xs">

                                <th className="py-4 px-3">
                                    Sender
                                </th>

                                <th className="py-4 px-3">
                                    Position
                                </th>

                                <th className="py-4 px-3">
                                    Organization
                                </th>

                                <th className="py-4 px-3">
                                    Invitation Date
                                </th>

                                <th className="py-4 px-3">
                                    Expires At
                                </th>

                                <th className="py-4 px-3">
                                    Status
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
                                        colSpan="7"
                                        className="text-center py-10 text-gray-500"
                                    >
                                        <div className="flex items-center justify-center gap-2">
                                            <LoaderCircle
                                                size={18}
                                                className="animate-spin"
                                            />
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

                                        {/* SENDER */}

                                        <td className="py-3 px-3">
                                            <div>
                                                <p className="font-semibold text-gray-900">
                                                    {item.sender?.name ?? "Unknown"}
                                                </p>

                                                <p className="text-xs text-gray-500">
                                                    {item.sender?.headline ?? "-"}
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

                                        {/* INVITATION DATE */}

                                        <td className="py-3 px-3 whitespace-nowrap">
                                            {formatDate(item.created_at)}
                                        </td>

                                        {/* EXPIRATION DATE */}

                                        <td className="py-3 px-3 whitespace-nowrap">
                                            {formatDate(item.expires_at)}
                                        </td>

                                        {/* STATUS */}

                                        <td className="py-3 px-3">
                                                <span
                                                    className={`inline-block border px-2 py-1 text-[11px] font-semibold rounded-sm ${getStatusClass(
                                                        item.invitation_status
                                                    )}`}
                                                >
                                                    {getStatusLabel(item.invitation_status)}
                                                </span>
                                        </td>

                                        {/* ACTIONS */}

                                        <td className="py-3 px-3">
                                            <div className="flex justify-end items-center gap-1.5">

                                                {/* VIEW */}

                                                <button
                                                    type="button"
                                                    onClick={() => handleView(item)}
                                                    title="View invitation"
                                                    className="w-8 h-8 border border-black rounded-full flex items-center justify-center hover:bg-black hover:text-white transition"
                                                >
                                                    <Eye size={15} />
                                                </button>

                                                {/* ACCEPT & REJECT */}

                                                {normalizeStatus(item.invitation_status) === "Pending" && (
                                                    <>

                                                        <button
                                                            type="button"
                                                            disabled={processingId === item.id}
                                                            onClick={() =>
                                                                handleInvitationAction(
                                                                    item.id,
                                                                    "accept"
                                                                )
                                                            }
                                                            title="Accept invitation"
                                                            className="w-8 h-8 border border-green-600 text-green-700 rounded-full flex items-center justify-center hover:bg-green-600 hover:text-white transition disabled:opacity-50"
                                                        >
                                                            {processingId === item.id ? (
                                                                <LoaderCircle
                                                                    size={15}
                                                                    className="animate-spin"
                                                                />
                                                            ) : (
                                                                <Check size={15} />
                                                            )}
                                                        </button>

                                                        <button
                                                            type="button"
                                                            disabled={processingId === item.id}
                                                            onClick={() =>
                                                                handleInvitationAction(
                                                                    item.id,
                                                                    "reject"
                                                                )
                                                            }
                                                            title="Reject invitation"
                                                            className="w-8 h-8 border border-red-600 text-red-700 rounded-full flex items-center justify-center hover:bg-red-600 hover:text-white transition disabled:opacity-50"
                                                        >
                                                            <XCircle size={15} />
                                                        </button>

                                                    </>
                                                )}

                                            </div>
                                        </td>

                                    </tr>

                                ))

                            ) : (

                                <tr>
                                    <td
                                        colSpan="7"
                                        className="text-center py-12"
                                    >
                                        <div className="flex flex-col items-center gap-2">

                                            <Mail
                                                size={32}
                                                className="text-gray-400"
                                            />

                                            <p className="font-semibold text-gray-700">
                                                No invitations found
                                            </p>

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

                <InvitationDetail
                    closeModal={closeModal}
                    isLoadingDetails={isLoadingDetails}
                    selectedInvitation={selectedInvitation}
                    getStatusLabel={getStatusLabel}
                    getStatusClass={getStatusClass}
                    processingId={processingId}
                    handleInvitationAction={handleInvitationAction}
                />

        </div>
    );
};

export default Invitations;
