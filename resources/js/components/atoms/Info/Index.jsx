const Info = ({label, value}) => {
    return (
        <div className="min-w-0">
            <p className="text-xs text-gray-500 mb-1">
                {label}
            </p>

            <p className="font-bold text-sm break-words">
                {value || "-"}
            </p>
        </div>
    );
}
export default Info
