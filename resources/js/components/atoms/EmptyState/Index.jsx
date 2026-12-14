const EmptyState = ({message}) => {
    return (
        <div className="border border-dashed border-black p-8 text-center">
            <p className="text-sm text-gray-500">
                {message}
            </p>
        </div>
    );
}

export default EmptyState
