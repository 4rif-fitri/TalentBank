
import {
    X,
    Check,
    Building2,
    BriefcaseBusiness,
    CalendarDays,
    Clock,
    LoaderCircle,
} from "lucide-react";

import { formatDate } from "@/shared/utils/format.js";

const InvitationDetail = ({
                              closeModal,
                              isLoadingDetails,
                              selectedInvitation,
                              getStatusLabel,
                              getStatusClass,
                              processingId,
                              handleInvitationAction,
                          }) => {
    if (!selectedInvitation) return null;

    const isProcessing = processingId === selectedInvitation.id;

    return (
        <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) {
                    closeModal();
                }
            }}
        >
            <div className="w-full max-w-[520px] bg-white border border-black shadow-[6px_6px_0_#000]">

                <div className="flex items-center justify-between px-5 py-4 border-b border-black">
                    <h2 className="text-base font-bold text-black">
                        Invitation Details
                    </h2>

                    <button
                        type="button"
                        onClick={closeModal}
                        className="w-8 h-8 rounded-full border border-black flex items-center justify-center hover:bg-black hover:text-white transition"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="p-5 space-y-5">
                    {isLoadingDetails ? (
                        <div className="flex justify-center items-center py-10 gap-2 text-gray-500">
                            <LoaderCircle size={20} className="animate-spin" />
                            Loading details...
                        </div>
                    ) : (
                        <>
                            <div>
                                <h3 className="font-bold text-lg">
                                    {selectedInvitation.sender?.name ?? "Unknown"}
                                </h3>

                                <p className="text-sm text-gray-500">
                                    {selectedInvitation.sender?.headline ?? "-"}
                                </p>
                            </div>

                            <div className="border-t border-gray-200 pt-4 space-y-4">

                                <div>
                                    <p className="text-xs text-gray-500 uppercase mb-1">
                                        Invitation Title
                                    </p>

                                    <h3 className="font-bold text-base">
                                        {selectedInvitation.title ?? "-"}
                                    </h3>
                                </div>

                                <div className="flex items-center gap-3">
                                    <Building2 size={20} className="text-gray-500" />

                                    <div>
                                        <p className="text-xs text-gray-500">
                                            Organization
                                        </p>

                                        <p className="font-semibold">
                                            {selectedInvitation.position?.organization?.company_name ?? "-"}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <BriefcaseBusiness size={20} className="text-gray-500" />

                                    <div>
                                        <p className="text-xs text-gray-500">
                                            Position
                                        </p>

                                        <p className="font-semibold">
                                            {selectedInvitation.position?.position_title ?? "-"}
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500 uppercase mb-2">
                                        Invitation Message
                                    </p>

                                    <div className="bg-gray-50 border border-gray-200 p-3 text-sm leading-relaxed">
                                        {selectedInvitation.invitation_message ?? "No message provided."}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="flex items-center gap-2">
                                        <CalendarDays size={17} className="text-gray-500" />

                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Received
                                            </p>

                                            <p className="text-sm font-medium">
                                                {formatDate(selectedInvitation.created_at)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Clock size={17} className="text-gray-500" />

                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Expires
                                            </p>

                                            <p className="text-sm font-medium">
                                                {formatDate(selectedInvitation.expires_at)}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500 mb-2">
                                        Invitation Status
                                    </p>

                                    <span
                                        className={`inline-block border px-3 py-1.5 text-xs font-semibold ${getStatusClass(selectedInvitation.invitation_status)}`}
                                    >
                                        {getStatusLabel(selectedInvitation.invitation_status)}
                                    </span>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                <div className="flex flex-wrap justify-end gap-2 px-5 py-3.5 border-t border-black">

                    {!isLoadingDetails &&
                        selectedInvitation.invitation_status === "Pending" && (
                            <>
                                <button
                                    type="button"
                                    disabled={isProcessing}
                                    onClick={() =>
                                        handleInvitationAction(selectedInvitation.id, "accept")
                                    }
                                    className="flex items-center gap-2 border border-green-700 bg-green-600 text-white px-4 py-2 text-sm font-semibold hover:bg-green-700 transition disabled:opacity-50"
                                >
                                    {isProcessing ? (
                                        <LoaderCircle size={16} className="animate-spin" />
                                    ) : (
                                        <Check size={16} />
                                    )}

                                    {isProcessing ? "Processing..." : "Accept"}
                                </button>

                                <button
                                    type="button"
                                    disabled={isProcessing}
                                    onClick={() =>
                                        handleInvitationAction(selectedInvitation.id, "reject")
                                    }
                                    className="flex items-center gap-2 border border-red-700 bg-red-600 text-white px-4 py-2 text-sm font-semibold hover:bg-red-700 transition disabled:opacity-50"
                                >
                                    <X size={16} />
                                    Reject
                                </button>
                            </>
                        )}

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

export default InvitationDetail;
