import React, { useEffect, useMemo, useState } from "react";

import { useRecuiter } from "@/pages/recruiter/context/RecuiterContext.jsx";
import StatCard from "@/components/atoms/StatCard/Index.jsx";
import TabNavigation from "@/components/molecules/TabNavigation/Index.jsx";

import {
    Eye,
    Pencil,
    Mail,
    BriefcaseBusiness,
    Building2,
    CalendarDays,
    Clock3,
    Wallet,
    LoaderCircle,
    X,
    Gift,
    ClipboardCheck,
} from "lucide-react";

import api from "@/shared/appApi.js";
import {
    SuccessAlertModal,
    ConfirmAlertModal,
} from "@/components/modals/AlertModal/Index.jsx";
import { formatDateShort } from "@/components/utils/DateFormat.js";

const tabs = [
    { id: "All", label: "All" },
    { id: "Pending", label: "Pending" },
    { id: "Accepted", label: "Accepted" },
    { id: "Rejected", label: "Rejected" },
    { id: "Expired", label: "Expired" },
    { id: "Withdrawn", label: "Withdrawn" },
];

const initialEditForm = {
    title: "",
    salary_amount: "",
    salary_period: "",
    start_date: "",
    end_date: "",
    expires_at: "",
    benefits: "",
    terms_and_conditions: "",
};

const extractData = (response) =>
    response?.data?.data ?? response?.data ?? null;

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
        accepted: "Accepted",
        accept: "Accepted",
        rejected: "Rejected",
        reject: "Rejected",
        expired: "Expired",
        withdrawn: "Withdrawn",
    };
    return map[value] ?? (status || "-");
};

const statusClass = (status) => {
    const styles = {
        Pending: "bg-amber-200 border-amber-500 text-amber-900",
        Accepted: "bg-green-200 border-green-600 text-green-900",
        Rejected: "bg-red-200 border-red-500 text-red-900",
        Expired: "bg-gray-200 border-gray-400 text-gray-700",
        Withdrawn: "bg-gray-200 border-gray-400 text-gray-700",
    };
    return styles[normalizeStatus(status)] || "bg-gray-200 border-gray-400 text-gray-700";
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

const toDateInput = (value) => {
    if (!value) return "";
    return String(value).split("T")[0].split(" ")[0];
};

const getCandidateName = (offer) =>
    offer?.receiver?.name || offer?.candidate?.name || "Unknown Candidate";

const getCandidateEmail = (offer) =>
    offer?.receiver?.email || offer?.candidate?.email || "";

const formatSalary = (amount, period) => {
    if (amount === null || amount === undefined || amount === "") return "-";
    const numeric = Number(amount);
    const formatted = Number.isFinite(numeric)
        ? numeric.toLocaleString("en-MY", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })
        : String(amount);
    return period ? `${formatted} / ${period}` : formatted;
};

const getTomorrowDate = () => {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    const pad = (value) => String(value).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

const RecruiterJobOffers = () => {
    const { profile, loading: profileLoading } = useRecuiter();

    const [activeTab, setActiveTab] = useState("All");
    const [allJobOffers, setAllJobOffers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [pageError, setPageError] = useState("");

    // Detail modal
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [selectedJobOffer, setSelectedJobOffer] = useState(null);
    const [isLoadingDetails, setIsLoadingDetails] = useState(false);

    // Edit modal
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editForm, setEditForm] = useState(initialEditForm);
    const [editError, setEditError] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    // Shared confirmation and success alerts
    const [confirmAction, setConfirmAction] = useState(null);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isSuccessOpen, setIsSuccessOpen] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");

    // =====================================================
    // GET JOB OFFERS CREATED BY THE AUTHENTICATED RECRUITER
    // GET /api/job-offers/getJobOffersBySenderId
    // The backend gets sender_profile_id from the session.
    // =====================================================

    const fetchJobOffers = async () => {
        setIsLoading(true);
        setPageError("");

        try {
            const response = await api.get(
                "/api/job-offers/getJobOffersBySenderId"
            );
            const data = extractList(response);
            setAllJobOffers(data);
            console.log("Recruiter Job Offers:", data);
        } catch (error) {
            console.error("Get Recruiter Job Offers Error:", error);
            console.error("API response:", error?.response?.data);
            setAllJobOffers([]);
            setPageError(getErrorMessage(error));
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (profileLoading) return;

        if (!profile?.id) {
            setAllJobOffers([]);
            setIsLoading(false);
            return;
        }

        fetchJobOffers();
        // Backend identifies sender from the authenticated Laravel session.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [profile?.id, profileLoading]);

    const filteredJobOffers = useMemo(() => {
        if (activeTab === "All") return allJobOffers;
        return allJobOffers.filter(
            (item) => normalizeStatus(item.offer_status) === activeTab
        );
    }, [allJobOffers, activeTab]);

    // =====================================================
    // STATISTICS
    // =====================================================

    const totalCount = allJobOffers.length;
    const pendingCount = allJobOffers.filter(
        (item) => normalizeStatus(item.offer_status) === "Pending"
    ).length;
    const acceptedCount = allJobOffers.filter(
        (item) => normalizeStatus(item.offer_status) === "Accepted"
    ).length;
    const rejectedCount = allJobOffers.filter(
        (item) => normalizeStatus(item.offer_status) === "Rejected"
    ).length;

    // =====================================================
    // VIEW JOB OFFER DETAILS
    // =====================================================

    const handleView = async (item) => {
        setSelectedJobOffer(item);
        setIsDetailOpen(true);
        setIsLoadingDetails(true);

        try {
            const response = await api.get(
                `/api/job-offers/getJobOfferById/${item.id}`
            );
            const details = extractData(response);
            if (details && !Array.isArray(details)) {
                setSelectedJobOffer(details);
            }
        } catch (error) {
            console.error("Get Job Offer Details Error:", error);
            setPageError(getErrorMessage(error));
        } finally {
            setIsLoadingDetails(false);
        }
    };

    const closeDetail = () => {
        if (isProcessing || isSaving) return;
        setIsDetailOpen(false);
        setSelectedJobOffer(null);
        setIsLoadingDetails(false);
    };

    // =====================================================
    // EDIT JOB OFFER
    // Only statuses not locked by the backend can be edited.
    // Accepted, Rejected and Withdrawn are locked in the service.
    // =====================================================

    const canEdit = (offer) =>
        !["Accepted", "Rejected", "Withdrawn"].includes(
            normalizeStatus(offer?.offer_status)
        );

    const canWithdraw = (offer) =>
        ["Pending", "Expired"].includes(normalizeStatus(offer?.offer_status));

    const prepareEditForm = (offer) => {
        setEditForm({
            title: offer?.title || "",
            salary_amount: offer?.salary_amount ?? "",
            salary_period: offer?.salary_period || "",
            start_date: toDateInput(offer?.start_date),
            end_date: toDateInput(offer?.end_date),
            expires_at: toDateInput(offer?.expires_at),
            benefits: offer?.benefits || "",
            terms_and_conditions: offer?.terms_and_conditions || "",
        });
        setEditError("");
    };

    const openEdit = () => {
        if (!selectedJobOffer || !canEdit(selectedJobOffer)) return;
        prepareEditForm(selectedJobOffer);
        setIsEditOpen(true);
    };

    const openEditFromList = async (item) => {
        if (!canEdit(item)) return;

        setSelectedJobOffer(item);
        setIsDetailOpen(true);
        setIsLoadingDetails(true);

        try {
            const response = await api.get(
                `/api/job-offers/getJobOfferById/${item.id}`
            );
            const details = extractData(response);
            const offer = details && !Array.isArray(details) ? details : item;
            setSelectedJobOffer(offer);
            prepareEditForm(offer);
            setIsEditOpen(true);
        } catch (error) {
            console.error("Get Job Offer Before Edit Error:", error);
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

    const handleUpdateJobOffer = async (event) => {
        event.preventDefault();
        if (!selectedJobOffer?.id) return;

        const title = editForm.title.trim();
        const salaryAmount = Number(editForm.salary_amount);

        if (!title) {
            setEditError("Please enter a job offer title.");
            return;
        }
        if (editForm.salary_amount === "" || !Number.isFinite(salaryAmount) || salaryAmount < 0) {
            setEditError("Please enter a valid salary amount.");
            return;
        }
        if (!editForm.salary_period) {
            setEditError("Please select a salary period.");
            return;
        }
        if (!editForm.expires_at) {
            setEditError("Please select an expiration date.");
            return;
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const expiresAt = new Date(`${editForm.expires_at}T00:00:00`);
        if (Number.isNaN(expiresAt.getTime()) || expiresAt <= today) {
            setEditError("Expiration date must be in the future.");
            return;
        }

        if (editForm.start_date && editForm.end_date && editForm.end_date < editForm.start_date) {
            setEditError("End date cannot be before start date.");
            return;
        }

        const payload = {
            title,
            salary_amount: salaryAmount,
            salary_period: editForm.salary_period,
            start_date: editForm.start_date || null,
            end_date: editForm.end_date || null,
            terms_and_conditions: editForm.terms_and_conditions.trim() || null,
            benefits: editForm.benefits.trim() || null,
            expires_at: editForm.expires_at,
        };

        try {
            setIsSaving(true);
            const csrfToken = getCsrfToken();

            const response = await api.put(
                `/api/job-offers/update/${selectedJobOffer.id}`,
                {
                    ...payload,
                    ...(csrfToken ? { _token: csrfToken } : {}),
                },
                {
                    headers: csrfToken ? { "X-CSRF-TOKEN": csrfToken } : {},
                }
            );

            const updated = extractData(response);
            const updatedOffer = {
                ...selectedJobOffer,
                ...(updated && typeof updated === "object" ? updated : {}),
                ...payload,
            };

            setSelectedJobOffer(updatedOffer);
            setAllJobOffers((previous) =>
                previous.map((item) =>
                    item.id === selectedJobOffer.id
                        ? { ...item, ...updatedOffer }
                        : item
                )
            );

            setIsEditOpen(false);
            setSuccessMessage(
                response?.data?.message || "Job offer updated successfully."
            );
            setIsSuccessOpen(true);
            await fetchJobOffers();
        } catch (error) {
            console.error("Update Job Offer Error:", error);
            setEditError(getErrorMessage(error));
        } finally {
            setIsSaving(false);
        }
    };

    // =====================================================
    // WITHDRAW JOB OFFER
    // =====================================================

    const openWithdrawConfirmation = (offer) => {
        if (!offer?.id || !canWithdraw(offer)) return;

        setConfirmAction({
            id: offer.id,
            type: "withdraw",
            title: "Withdraw Job Offer?",
            message: `Are you sure you want to withdraw the job offer sent to ${getCandidateName(offer)}? This action will update the offer status.`,
        });
        setIsConfirmOpen(true);
    };

    const executeWithdrawJobOffer = async () => {
        if (!confirmAction?.id) return;

        const offerId = confirmAction.id;

        try {
            setIsProcessing(true);
            const csrfToken = getCsrfToken();

            const response = await api.put(
                `/api/job-offers/withdrawJobOffer/${offerId}`,
                csrfToken ? { _token: csrfToken } : {},
                {
                    headers: csrfToken ? { "X-CSRF-TOKEN": csrfToken } : {},
                }
            );

            const updated = extractData(response);
            const updatedStatus = updated?.offer_status || "Withdrawn";

            setAllJobOffers((previous) =>
                previous.map((item) =>
                    item.id === offerId
                        ? { ...item, ...(updated || {}), offer_status: updatedStatus }
                        : item
                )
            );
            setSelectedJobOffer((previous) =>
                previous?.id === offerId
                    ? { ...previous, ...(updated || {}), offer_status: updatedStatus }
                    : previous
            );

            setIsConfirmOpen(false);
            setConfirmAction(null);
            setSuccessMessage(
                response?.data?.message || "Job offer withdrawn successfully."
            );
            setIsSuccessOpen(true);
            await fetchJobOffers();
        } catch (error) {
            console.error("Withdraw Job Offer Error:", error);
            setPageError(getErrorMessage(error));
            setIsConfirmOpen(false);
            setConfirmAction(null);
        } finally {
            setIsProcessing(false);
        }
    };

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <>
            <div className="space-y-8">
                <section>
                    <h1 className="text-3xl font-bold text-[#101B2D] mt-2">
                        Job Offers
                    </h1>
                    <p className="text-sm text-gray-500 mt-2">
                        Manage job offers sent to your candidates.
                    </p>

                    {/* STATISTICS - same style as the Student pages */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 mt-5">
                        <StatCard title="Total Job Offers" value={totalCount} />
                        <StatCard title="Pending Offers" value={pendingCount} />
                        <StatCard title="Accepted Offers" value={acceptedCount} />
                        <StatCard title="Rejected Offers" value={rejectedCount} />
                    </div>

                    <section className="border border-black bg-white brutal-shadow mt-5">
                        <TabNavigation
                            tabs={tabs}
                            activeTab={activeTab}
                            setActiveTab={setActiveTab}
                        />

                        {pageError && (
                            <div className="mx-5 mt-4 p-3 border border-red-300 bg-red-50 text-red-700 text-sm">
                                {pageError}
                            </div>
                        )}

                        {isLoading ? (
                            <div className="flex justify-center items-center gap-2 py-16 text-gray-500">
                                <LoaderCircle size={20} className="animate-spin" />
                                Loading job offers...
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[850px] text-sm text-left">
                                    <thead className="bg-gray-50 border-y border-gray-200">
                                    <tr>
                                        <th className="py-3 px-4 font-bold text-gray-700">Candidate</th>
                                        <th className="py-3 px-4 font-bold text-gray-700">Position</th>
                                        <th className="py-3 px-4 font-bold text-gray-700">Organization</th>
                                        <th className="py-3 px-4 font-bold text-gray-700">Salary</th>
                                        <th className="py-3 px-4 font-bold text-gray-700">Expires</th>
                                        <th className="py-3 px-4 font-bold text-gray-700">Status</th>
                                        <th className="py-3 px-4 font-bold text-gray-700 text-right">Actions</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {filteredJobOffers.length > 0 ? (
                                        filteredJobOffers.map((item) => (
                                            <tr key={item.id} className="border-b border-gray-200 hover:bg-gray-50 transition">
                                                <td className="py-3 px-4">
                                                    <div className="font-semibold text-gray-900">
                                                        {getCandidateName(item)}
                                                    </div>
                                                    <div className="text-xs text-gray-500 mt-1">
                                                        {item.receiver?.headline || "Candidate"}
                                                    </div>
                                                </td>
                                                <td className="py-3 px-4">
                                                    <div className="font-medium text-gray-800">
                                                        {item.position?.position_title || "-"}
                                                    </div>
                                                    <div className="text-xs text-gray-500 mt-1">
                                                        {item.position?.department || "-"}
                                                    </div>
                                                </td>
                                                <td className="py-3 px-4 text-gray-700">
                                                    {item.position?.organization?.company_name || "-"}
                                                </td>
                                                <td className="py-3 px-4 whitespace-nowrap text-gray-700">
                                                    {formatSalary(item.salary_amount, item.salary_period)}
                                                </td>
                                                <td className="py-3 px-4 whitespace-nowrap text-gray-700">
                                                    {formatDate(item.expires_at)}
                                                </td>
                                                <td className="py-3 px-4">
                                                        <span className={`inline-block border px-2 py-1 text-[11px] font-semibold ${statusClass(item.offer_status)}`}>
                                                            {normalizeStatus(item.offer_status)}
                                                        </span>
                                                </td>
                                                <td className="py-3 px-4">
                                                    <div className="flex justify-end items-center gap-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleView(item)}
                                                            title="View job offer"
                                                            className="w-8 h-8 border border-black rounded-full flex items-center justify-center hover:bg-black hover:text-white transition"
                                                        >
                                                            <Eye size={15} />
                                                        </button>
                                                        {canEdit(item) && (
                                                            <button
                                                                type="button"
                                                                onClick={() => openEditFromList(item)}
                                                                title="Edit job offer"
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
                                                    <BriefcaseBusiness size={32} className="text-gray-400" />
                                                    <p className="font-semibold text-gray-700">No job offers found</p>
                                                    <p className="text-xs text-gray-500">
                                                        You don't have any {activeTab === "All" ? "job offers" : activeTab.toLowerCase() + " job offers"}.
                                                    </p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </section>
            </div>

            {/* JOB OFFER DETAIL MODAL */}
            {isDetailOpen && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) closeDetail();
                    }}
                >
                    <div className="w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-white border-2 border-black shadow-[6px_6px_0_#000]">
                        <div className="flex items-center justify-between px-5 py-4 border-b border-black">
                            <h2 className="text-lg font-bold text-black">Job Offer Details</h2>
                            <button
                                type="button"
                                onClick={closeDetail}
                                className="w-8 h-8 rounded-full border border-black flex items-center justify-center hover:bg-black hover:text-white transition"
                                aria-label="Close job offer details"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {isLoadingDetails ? (
                            <div className="flex justify-center items-center py-16 gap-2 text-gray-500">
                                <LoaderCircle size={20} className="animate-spin" />
                                Loading job offer details...
                            </div>
                        ) : selectedJobOffer ? (
                            <div className="p-5 sm:p-7">
                                <div className="flex items-start gap-4 mb-7">
                                    <div className="w-20 h-20 shrink-0 border border-gray-200 bg-gray-50 flex items-center justify-center text-2xl font-bold text-gray-500 overflow-hidden">
                                        {selectedJobOffer.receiver?.profile_image && selectedJobOffer.receiver.profile_image !== "default.png" ? (
                                            <img
                                                src={selectedJobOffer.receiver.profile_image}
                                                alt={getCandidateName(selectedJobOffer)}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            getCandidateName(selectedJobOffer).charAt(0).toUpperCase()
                                        )}
                                    </div>
                                    <div className="min-w-0">
                                        <h3 className="text-xl sm:text-2xl font-extrabold text-gray-900">
                                            {getCandidateName(selectedJobOffer)}
                                        </h3>
                                        <p className="text-sm text-gray-500">
                                            {selectedJobOffer.receiver?.location || "-"}
                                        </p>
                                        <p className="text-sm font-semibold text-gray-700 mt-3">
                                            {selectedJobOffer.receiver?.headline || "Candidate"}
                                        </p>
                                        {getCandidateEmail(selectedJobOffer) && (
                                            <p className="text-xs text-gray-500 mt-1">
                                                {getCandidateEmail(selectedJobOffer)}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-7">
                                    <div className="space-y-0">
                                        <DetailRow
                                            label="Company"
                                            value={selectedJobOffer.position?.organization?.company_name}
                                            icon={<Building2 size={16} />}
                                        />
                                        <DetailRow
                                            label="Position"
                                            value={selectedJobOffer.position?.position_title}
                                            icon={<BriefcaseBusiness size={16} />}
                                        />
                                        <DetailRow
                                            label="Department"
                                            value={selectedJobOffer.position?.department}
                                        />
                                        <DetailRow
                                            label="Employment type"
                                            value={selectedJobOffer.position?.employment_type}
                                        />
                                        <DetailRow
                                            label="Work location"
                                            value={selectedJobOffer.position?.work_location}
                                            multiline
                                        />
                                        <DetailRow
                                            label="Salary"
                                            value={formatSalary(selectedJobOffer.salary_amount, selectedJobOffer.salary_period)}
                                            icon={<Wallet size={16} />}
                                        />
                                    </div>

                                    <div className="space-y-0">
                                        <DetailRow
                                            label="Start date"
                                            value={formatDate(selectedJobOffer.start_date)}
                                            icon={<CalendarDays size={16} />}
                                        />
                                        <DetailRow
                                            label="End date"
                                            value={formatDate(selectedJobOffer.end_date)}
                                            icon={<CalendarDays size={16} />}
                                        />
                                        <DetailRow
                                            label="Expires"
                                            value={formatDateTime(selectedJobOffer.expires_at)}
                                            icon={<Clock3 size={16} />}
                                        />
                                        <DetailRow
                                            label="Offer status"
                                            value={normalizeStatus(selectedJobOffer.offer_status)}
                                            badgeClass={statusClass(selectedJobOffer.offer_status)}
                                        />
                                        <DetailRow
                                            label="Created at"
                                            value={formatDate(selectedJobOffer.created_at)}
                                        />
                                        <DetailRow
                                            label="Created by"
                                            value={profile?.name || "-"}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6">
                                    <div className="border border-gray-200 p-4">
                                        <div className="flex items-center gap-2 font-semibold text-sm text-gray-800 mb-2">
                                            <Gift size={16} /> Benefits
                                        </div>
                                        <p className="text-sm text-gray-600 whitespace-pre-line break-words">
                                            {selectedJobOffer.benefits || "-"}
                                        </p>
                                    </div>
                                    <div className="border border-gray-200 p-4">
                                        <div className="flex items-center gap-2 font-semibold text-sm text-gray-800 mb-2">
                                            <ClipboardCheck size={16} /> Terms and Conditions
                                        </div>
                                        <p className="text-sm text-gray-600 whitespace-pre-line break-words">
                                            {selectedJobOffer.terms_and_conditions || "-"}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-8">
                                    <h3 className="text-xl font-extrabold text-[#101B2D] mb-3">Actions</h3>
                                    <div className="flex flex-wrap gap-3">
                                        {getCandidateEmail(selectedJobOffer) && (
                                            <a
                                                href={`mailto:${getCandidateEmail(selectedJobOffer)}`}
                                                className="px-5 py-2.5 rounded-full border border-black bg-sky-300 hover:bg-sky-400 text-sm font-semibold inline-flex items-center gap-2"
                                            >
                                                <Mail size={16} /> Message Student
                                            </a>
                                        )}

                                        {canWithdraw(selectedJobOffer) && (
                                            <button
                                                type="button"
                                                onClick={() => openWithdrawConfirmation(selectedJobOffer)}
                                                disabled={isProcessing}
                                                className="px-5 py-2.5 rounded-full border border-red-600 text-red-700 hover:bg-red-50 text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50"
                                            >
                                                <X size={16} /> Withdraw Job Offer
                                            </button>
                                        )}

                                        {canEdit(selectedJobOffer) && (
                                            <button
                                                type="button"
                                                onClick={openEdit}
                                                className="px-5 py-2.5 rounded-full border border-black hover:bg-gray-100 text-sm font-semibold inline-flex items-center gap-2"
                                            >
                                                <Pencil size={16} /> Edit Job Offer
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="py-12 text-center text-gray-500">
                                Job offer details are unavailable.
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* EDIT JOB OFFER MODAL */}
            {isEditOpen && (
                <div
                    className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 p-4"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) closeEdit();
                    }}
                >
                    <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white border-2 border-black shadow-[6px_6px_0_#000]">
                        <div className="flex items-center justify-between px-5 py-4 border-b border-black">
                            <h2 className="text-lg font-bold text-black">Edit Job Offer</h2>
                            <button
                                type="button"
                                onClick={closeEdit}
                                disabled={isSaving}
                                className="w-8 h-8 rounded-full border border-black flex items-center justify-center hover:bg-black hover:text-white transition disabled:opacity-50"
                                aria-label="Close edit job offer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleUpdateJobOffer}>
                            <div className="p-5 sm:p-6">
                                <div className="mb-4 rounded-md bg-gray-50 border border-gray-200 p-3 text-sm text-gray-700">
                                    Candidate: <strong>{getCandidateName(selectedJobOffer)}</strong>
                                    <br />
                                    Position: <strong>{selectedJobOffer?.position?.position_title || "-"}</strong>
                                </div>

                                {editError && (
                                    <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm">
                                        {editError}
                                    </div>
                                )}

                                <div className="mb-4">
                                    <label className={labelClass}>Job Offer Title</label>
                                    <input
                                        type="text"
                                        name="title"
                                        value={editForm.title}
                                        onChange={handleEditChange}
                                        maxLength={255}
                                        className={inputClass}
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="mb-4">
                                        <label className={labelClass}>Salary Amount</label>
                                        <input
                                            type="number"
                                            name="salary_amount"
                                            value={editForm.salary_amount}
                                            onChange={handleEditChange}
                                            min="0"
                                            step="0.01"
                                            className={inputClass}
                                            required
                                        />
                                    </div>
                                    <div className="mb-4">
                                        <label className={labelClass}>Salary Period</label>
                                        <select
                                            name="salary_period"
                                            value={editForm.salary_period}
                                            onChange={handleEditChange}
                                            className={inputClass}
                                            required
                                        >
                                            <option value="">Select salary period</option>
                                            <option value="Hourly">Hourly</option>
                                            <option value="Daily">Daily</option>
                                            <option value="Weekly">Weekly</option>
                                            <option value="Monthly">Monthly</option>
                                            <option value="Yearly">Yearly</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="mb-4">
                                        <label className={labelClass}>Start Date</label>
                                        <input
                                            type="date"
                                            name="start_date"
                                            value={editForm.start_date}
                                            onChange={handleEditChange}
                                            className={inputClass}
                                        />
                                    </div>
                                    <div className="mb-4">
                                        <label className={labelClass}>End Date</label>
                                        <input
                                            type="date"
                                            name="end_date"
                                            value={editForm.end_date}
                                            onChange={handleEditChange}
                                            min={editForm.start_date || undefined}
                                            className={inputClass}
                                        />
                                    </div>
                                </div>

                                <div className="mb-4">
                                    <label className={labelClass}>Expires Date</label>
                                    <input
                                        type="date"
                                        name="expires_at"
                                        value={editForm.expires_at}
                                        onChange={handleEditChange}
                                        min={getTomorrowDate()}
                                        className={inputClass}
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="mb-4">
                                        <label className={labelClass}>Benefits</label>
                                        <textarea
                                            name="benefits"
                                            value={editForm.benefits}
                                            onChange={handleEditChange}
                                            rows={4}
                                            className={inputClass}
                                        />
                                    </div>
                                    <div className="mb-4">
                                        <label className={labelClass}>Terms and Conditions</label>
                                        <textarea
                                            name="terms_and_conditions"
                                            value={editForm.terms_and_conditions}
                                            onChange={handleEditChange}
                                            rows={4}
                                            className={inputClass}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="px-5 py-4 border-t border-gray-200 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={closeEdit}
                                    disabled={isSaving}
                                    className="px-4 py-2 border border-gray-300 hover:bg-gray-100 disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="px-5 py-2 bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-50 inline-flex items-center gap-2"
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
                onConfirm={executeWithdrawJobOffer}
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

const inputClass = "w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-400";
const labelClass = "block text-sm font-semibold mb-2 text-gray-800";

export default RecruiterJobOffers;
