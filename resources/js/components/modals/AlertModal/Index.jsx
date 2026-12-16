import {AlertTriangle, CheckCircle2, Check, X, LoaderCircle, Eye } from "lucide-react";
import React from "react";

export const SuccessAlertModal = ({isOpen, message, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[10001] flex items-center justify-center bg-black/60 p-4">
            <div className="bg-white border-2 border-black brutal-shadow w-full max-w-md p-6">

                <div className="flex justify-center mb-5">
                    <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                        <CheckCircle2 size={38} />
                    </div>
                </div>

                <div className="text-center">
                    <h2 className="text-xl font-bold text-[#101B2D]">
                        Successful!
                    </h2>

                    <p className="text-sm text-gray-500 mt-2">
                        {message}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={onClose}
                    className="w-full mt-7 bg-green-600 hover:bg-green-700 text-white font-semibold text-sm py-3 transition"
                >
                    OK
                </button>

            </div>
        </div>
    );
}

export const ConfirmAlertModal = ({isOpen, action, isLoading, onConfirm, onCancel}) => {
    if (!isOpen || !action) return null;

    const isAccept = action.type === "accept";

    return (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60 p-4">
            <div className="bg-white border-2 border-black brutal-shadow w-full max-w-md p-6">

                <div className="flex justify-between items-center mb-5">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                        isAccept
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                    }`}>
                        {isAccept
                            ? <Check size={25} />
                            : <AlertTriangle size={25} />
                        }
                    </div>

                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isLoading}
                        className="text-gray-500 hover:text-black"
                    >
                        <X size={22} />
                    </button>
                </div>

                <h2 className="text-xl font-bold text-[#101B2D]">
                    {isAccept
                        ? "Accept Invitation?"
                        : "Reject Invitation?"
                    }
                </h2>

                <p className="text-sm text-gray-500 mt-2">
                    {isAccept
                        ? "Are you sure you want to accept this invitation? This action will update your invitation status."
                        : "Are you sure you want to reject this invitation? This action will update your invitation status."
                    }
                </p>

                <div className="flex justify-end gap-3 mt-7">

                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isLoading}
                        className="px-5 py-2 border border-black text-sm font-semibold hover:bg-gray-100 disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isLoading}
                        className={`px-5 py-2 text-white text-sm font-semibold flex items-center gap-2 disabled:opacity-50 ${
                            isAccept
                                ? "bg-green-600 hover:bg-green-700"
                                : "bg-red-600 hover:bg-red-700"
                        }`}
                    >
                        {isLoading && (
                            <LoaderCircle
                                size={15}
                                className="animate-spin"
                            />
                        )}

                        {isLoading
                            ? "Processing..."
                            : "Confirm"
                        }
                    </button>

                </div>
            </div>
        </div>
    );

}
