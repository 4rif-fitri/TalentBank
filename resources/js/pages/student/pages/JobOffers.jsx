
import React, { useEffect, useMemo, useState } from "react";
import { useStudent } from "@/pages/student/context/StudentContext.jsx";

import StatCard from "@/components/atoms/StatCard/Index.jsx";
import TabNavigation from "@/components/molecules/TabNavigation/Index.jsx";

import {
    Eye,
    BriefcaseBusiness,
    Check,
    XCircle,
    Clock,
    LoaderCircle,
} from "lucide-react";

import api from "@/shared/appApi.js";

import JobOfferDetail from "@/components/modals/JobOffer/Detail.jsx";

import {
    SuccessAlertModal,
    ConfirmAlertModal,
} from "@/components/modals/AlertModal/Index.jsx";

import { formatDateShort } from "@/components/utils/DateFormat.js";

const JobOffers = () => {
    const { profile, loading } = useStudent();

    const [activeTab, setActiveTab] = useState("All");
    const [allJobOffers, setAllJobOffers] = useState([]);

    const [isLoading, setIsLoading] = useState(true);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedJobOffer, setSelectedJobOffer] = useState(null);
    const [isLoadingDetails, setIsLoadingDetails] = useState(false);

    const [processingId, setProcessingId] = useState(null);

    const [confirmAction, setConfirmAction] = useState(null);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);

    const [isSuccessOpen, setIsSuccessOpen] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");

    const tabs = [
        { id: "All", label: "All" },
        { id: "Pending", label: "Pending" },
        { id: "Accepted", label: "Accepted" },
        { id: "Rejected", label: "Rejected" },
        { id: "Expired", label: "Expired" },
        { id: "Withdrawn", label: "Withdrawn" },
    ];

    const normalizeStatus = (status) =>
        String(status ?? "").trim().toLowerCase();

    const getStatusLabel = (status) => {
        const labels = {
            pending: "Pending",
            accepted: "Accepted",
            rejected: "Rejected",
            expired: "Expired",
            withdrawn: "Withdrawn",
        };

        return labels[normalizeStatus(status)] ?? status ?? "-";
    };

    const getStatusClass = (status) => {
        switch (normalizeStatus(status)) {
            case "pending":
                return "bg-yellow-100 text-yellow-700 border-yellow-300";

            case "accepted":
                return "bg-green-100 text-green-700 border-green-300";

            case "rejected":
                return "bg-red-100 text-red-700 border-red-300";

            case "expired":
                return "bg-gray-100 text-gray-700 border-gray-300";

            case "withdrawn":
                return "bg-orange-100 text-orange-700 border-orange-300";

            default:
                return "bg-gray-100 text-gray-700 border-gray-300";
        }
    };

    const formatSalary = (amount, period) => {
        if (!amount) return "-";

        const formattedAmount = Number(amount).toLocaleString("en-MY", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });

        return `RM ${formattedAmount}${period ? ` / ${period}` : ""}`;
    };

    const formatDate = (date) => {
        if (!date) return "-";
        return formatDateShort(date);
    };

    // GET ALL JOB OFFERS
    const fetchJobOffers = async () => {
        try {
            setIsLoading(true);

            const response = await api.get(
                "/api/job-offers/getJobOffersByReceiverId"
            );

            const data = response.data?.data ?? response.data;

            setAllJobOffers(Array.isArray(data) ? data : []);

        } catch (error) {
            console.error("Failed to fetch job offers:", error);
            setAllJobOffers([]);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (loading) return;

        if (!profile?.id) {
            setIsLoading(false);
            return;
        }

        fetchJobOffers();
    }, [profile?.id, loading]);

    // FILTER JOB OFFERS
    const filteredJobOffers = useMemo(() => {
        if (activeTab === "All") {
            return allJobOffers;
        }

        return allJobOffers.filter(
            (item) =>
                normalizeStatus(item.offer_status) ===
                normalizeStatus(activeTab)
        );
    }, [allJobOffers, activeTab]);

    // STATISTICS
    const statistics = useMemo(() => {
        return {
            total: allJobOffers.length,

            pending: allJobOffers.filter(
                (item) => normalizeStatus(item.offer_status) === "pending"
            ).length,

            accepted: allJobOffers.filter(
                (item) => normalizeStatus(item.offer_status) === "accepted"
            ).length,

            rejected: allJobOffers.filter(
                (item) => normalizeStatus(item.offer_status) === "rejected"
            ).length,
        };
    }, [allJobOffers]);

    // VIEW JOB OFFER DETAILS
    const handleView = async (item) => {
        setIsModalOpen(true);
        setSelectedJobOffer(item);
        setIsLoadingDetails(true);

        try {
            const response = await api.get(
                `/api/job-offers/getJobOfferById/${item.id}`
            );

            const data = response.data?.data ?? response.data;

            setSelectedJobOffer(
                data && !Array.isArray(data) ? data : item
            );

        } catch (error) {
            console.error("Failed to fetch job offer details:", error);
        } finally {
            setIsLoadingDetails(false);
        }
    };

    const closeModal = () => {
        if (processingId !== null) return;

        setIsModalOpen(false);
        setSelectedJobOffer(null);
    };

    // OPEN CONFIRMATION
    const handleJobOfferAction = (id, action) => {
        setConfirmAction({
            id,
            action,
        });

        setIsConfirmOpen(true);
    };

    // ACCEPT / REJECT JOB OFFER
    const executeJobOfferAction = async () => {
        if (!confirmAction) return;

        const { id, action } = confirmAction;

        try {
            setProcessingId(id);

            const endpoint =
                action === "accept"
                    ? `/api/job-offers/acceptJobOffer/${id}`
                    : `/api/job-offers/rejectJobOffer/${id}`;

            await api.put(endpoint);

            const updatedStatus =
                action === "accept" ? "Accepted" : "Rejected";

            setAllJobOffers((previous) =>
                previous.map((item) =>
                    item.id === id
                        ? { ...item, offer_status: updatedStatus }
                        : item
                )
            );

            setSelectedJobOffer((previous) =>
                previous?.id === id
                    ? { ...previous, offer_status: updatedStatus }
                    : previous
            );

            setIsConfirmOpen(false);
            setConfirmAction(null);

            setSuccessMessage(
                action === "accept"
                    ? "Job offer accepted successfully."
                    : "Job offer rejected successfully."
            );

            setIsSuccessOpen(true);

        } catch (error) {
            console.error("Failed to process job offer:", error);

            const message =
                error.response?.data?.message ??
                "Something went wrong. Please try again.";

            setSuccessMessage(message);
            setIsConfirmOpen(false);
            setConfirmAction(null);
            setIsSuccessOpen(true);

        } finally {
            setProcessingId(null);
        }
    };

    return (
        <>
            <div className="space-y-8">

                {/* PAGE HEADER */}

                <section>

                    <h1 className="text-3xl font-bold text-[#101B2D] mt-2">
                        Job Offers
                    </h1>

                    <p className="text-sm text-gray-500 mt-2">
                        Manage and review job offers received from organizations.
                    </p>


                    {/* STATISTICS */}

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 mt-5">

                        <StatCard
                            title="Total Offers"
                            value={statistics.total}
                            icon={BriefcaseBusiness}
                        />

                        <StatCard
                            title="Pending"
                            value={statistics.pending}
                            icon={Clock}
                        />

                        <StatCard
                            title="Accepted"
                            value={statistics.accepted}
                            icon={Check}
                        />

                        <StatCard
                            title="Rejected"
                            value={statistics.rejected}
                            icon={XCircle}
                        />

                    </div>

                </section>


                {/* JOB OFFERS TABLE */}

                <section className="border border-black bg-white brutal-shadow mt-5">

                    <TabNavigation
                        tabs={tabs}
                        activeTab={activeTab}
                        setActiveTab={setActiveTab}
                    />

                    <div className="w-full overflow-x-auto px-4 pb-4">

                        <table className="w-full min-w-[1100px] border-collapse text-sm">

                            <thead>

                            <tr className="border-b border-black text-left text-gray-500 uppercase text-xs">

                                <th className="py-3 px-3">Job Offer</th>

                                <th className="py-3 px-3">Organization</th>

                                <th className="py-3 px-3">Position</th>

                                <th className="py-3 px-3">Salary</th>

                                <th className="py-3 px-3">Status</th>

                                <th className="py-3 px-3 text-center">Actions</th>

                            </tr>

                            </thead>

                            <tbody>

                            {isLoading ? (

                                <tr>

                                    <td colSpan="8" className="py-10 text-center text-gray-500">

                                        <div className="flex justify-center items-center gap-2">

                                            <LoaderCircle
                                                size={18}
                                                className="animate-spin"
                                            />

                                            Loading job offers...

                                        </div>

                                    </td>

                                </tr>

                            ) : filteredJobOffers.length === 0 ? (

                                <tr>

                                    <td colSpan="8" className="py-10 text-center text-gray-500">

                                        No job offers found.

                                    </td>

                                </tr>

                            ) : (

                                filteredJobOffers.map((item) => (

                                    <tr
                                        key={item.id}
                                        className="border-b border-black last:border-b-0 hover:bg-gray-50"
                                    >

                                        <td className="py-3 px-3">

                                            <p className="font-semibold text-[#101B2D]">
                                                {item.title ?? "-"}
                                            </p>

                                            <p className="text-xs text-gray-500 mt-1">
                                                Offer #{item.id}
                                            </p>

                                        </td>


                                        <td className="py-3 px-3">

                                            <p className="font-medium">
                                                {item.position?.organization?.company_name ?? "-"}
                                            </p>

                                        </td>


                                        <td className="py-3 px-3">

                                            {item.position?.position_title ?? "-"}

                                        </td>


                                        <td className="py-3 px-3 font-medium">

                                            {formatSalary(
                                                item.salary_amount,
                                                item.salary_period
                                            )}

                                        </td>


                                        <td className="py-3 px-3">

                                                <span
                                                    className={`inline-block border px-3 py-1.5 text-xs font-semibold ${getStatusClass(item.offer_status)}`}
                                                >
                                                    {getStatusLabel(item.offer_status)}
                                                </span>

                                        </td>


                                        <td className="py-3 px-3">

                                            <div className="flex items-center justify-center gap-2">

                                                <button
                                                    type="button"
                                                    onClick={() => handleView(item)}
                                                    title="View Details"
                                                    className="w-8 h-8 border border-black rounded-full flex items-center justify-center hover:bg-black hover:text-white transition"
                                                >
                                                    <Eye size={15} />
                                                </button>

                                            </div>

                                        </td>

                                    </tr>

                                ))

                            )}

                            </tbody>

                        </table>

                    </div>

                </section>

            </div>


            {/* DETAIL MODAL */}

            {isModalOpen && (

                <JobOfferDetail
                    closeModal={closeModal}
                    isLoadingDetails={isLoadingDetails}
                    selectedJobOffer={selectedJobOffer}
                    getStatusLabel={getStatusLabel}
                    getStatusClass={getStatusClass}
                    processingId={processingId}
                    handleJobOfferAction={handleJobOfferAction}
                />

            )}


            {/* CONFIRM MODAL */}

            <ConfirmAlertModal
                isOpen={isConfirmOpen}
                action={confirmAction?.action}
                isLoading={processingId !== null}
                onConfirm={executeJobOfferAction}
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
                onClose={() => setIsSuccessOpen(false)}
            />

        </>
    );
};

export default JobOffers;
