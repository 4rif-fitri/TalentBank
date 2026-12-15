
const badgeStyles = {
    Draft: "bg-gray-100 border-gray-500 text-gray-800",
    Featured: "bg-green-200 border-green-700 text-green-900",
    Paid: "bg-green-300 border-green-700 text-green-900",
    Pending: "bg-yellow-200 border-yellow-600 text-yellow-900",
    Overdue: "bg-red-300 border-red-700 text-red-900",
    Shipped: "bg-sky-300 border-sky-700 text-sky-900",
};

export const NormalBadge = ({ status, className = "" }) => {
    return (
        <span
            className={`
                inline-flex items-center justify-center
                px-3 py-1
                text-xs font-semibold
                border whitespace-nowrap
                ${badgeStyles[status] || badgeStyles.Draft}
                ${className}
            `}
        >
            {status}
        </span>
    );
};

export const TextBadge = ({ status, className = "", text }) => {
    return (
        <span
            className={`
                inline-flex items-center justify-center
                px-3 py-1
                text-xs font-semibold
                border whitespace-nowrap
                ${badgeStyles[status] || badgeStyles.Draft}
                ${className}
            `}
        >
            {text}
        </span>
    );
};
