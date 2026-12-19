
import {
    CheckCircle2,
    XCircle,
    AlertTriangle,
    HelpCircle,
    X,
} from "lucide-react";

const AlertWrapper = ({ children, onClose }) => (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4">
        <div className="w-full max-w-sm border-2 border-black bg-[#f1f0f5] p-6 shadow-[8px_8px_0px_#000]">
            <div className="flex justify-end">
                <button
                    type="button"
                    onClick={onClose}
                    className="border-2 border-black bg-white p-1 hover:bg-gray-200"
                >
                    <X size={18} />
                </button>
            </div>
            {children}
        </div>
    </div>
);

const AlertContent = ({
                          Icon,
                          color,
                          title,
                          message,
                          onClose,
                          children,
                      }) => (
    <div className="flex flex-col items-center text-center">
        <div className={`mb-4 flex h-16 w-16 items-center justify-center border-2 border-black ${color}`}>
            <Icon size={34} strokeWidth={2.5} />
        </div>

        <h2 className="text-xl font-black">{title}</h2>

        <p className="mt-2 text-sm font-medium text-gray-600">
            {message}
        </p>

        {children || (
            <button
                type="button"
                onClick={onClose}
                className="mt-6 w-full border-2 border-black bg-[#c5f36a] px-4 py-2 font-black shadow-[3px_3px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
            >
                OK
            </button>
        )}
    </div>
);

// SUCCESS ALERT
export const AlertSuccess = ({
                                 isOpen,
                                 title = "Success!",
                                 message,
                                 onClose,
                             }) => {
    if (!isOpen) return null;

    return (
        <AlertWrapper onClose={onClose}>
            <AlertContent
                Icon={CheckCircle2}
                color="bg-[#c5f36a]"
                title={title}
                message={message}
                onClose={onClose}
            />
        </AlertWrapper>
    );
};

// DANGER ALERT
export const AlertDanger = ({
                                isOpen,
                                title = "Error!",
                                message,
                                onClose,
                            }) => {
    if (!isOpen) return null;

    return (
        <AlertWrapper onClose={onClose}>
            <AlertContent
                Icon={XCircle}
                color="bg-red-300"
                title={title}
                message={message}
                onClose={onClose}
            />
        </AlertWrapper>
    );
};

// WARNING ALERT
export const AlertWarning = ({
                                 isOpen,
                                 title = "Warning!",
                                 message,
                                 onClose,
                             }) => {
    if (!isOpen) return null;

    return (
        <AlertWrapper onClose={onClose}>
            <AlertContent
                Icon={AlertTriangle}
                color="bg-yellow-300"
                title={title}
                message={message}
                onClose={onClose}
            />
        </AlertWrapper>
    );
};

// CONFIRM ALERT
export const AlertConfirm = ({
                                 isOpen,
                                 title = "Are you sure?",
                                 message,
                                 confirmText = "Confirm",
                                 cancelText = "Cancel",
                                 onConfirm,
                                 onClose,
                             }) => {
    if (!isOpen) return null;

    return (
        <AlertWrapper onClose={onClose}>
            <AlertContent
                Icon={HelpCircle}
                color="bg-[#c5f36a]"
                title={title}
                message={message}
                onClose={onClose}
            >
                <div className="mt-6 flex w-full gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex-1 border-2 border-black bg-white px-4 py-2 text-sm font-black hover:bg-gray-100"
                    >
                        {cancelText}
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        className="flex-1 border-2 border-black bg-[#c5f36a] px-4 py-2 text-sm font-black shadow-[3px_3px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
                    >
                        {confirmText}
                    </button>
                </div>
            </AlertContent>
        </AlertWrapper>
    );
};
