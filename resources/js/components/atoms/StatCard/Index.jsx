const StatCard = ({title, value, description}) => {
    return (
        <div className="border border-black bg-white p-5 brutal-shadow">
            <p className="text-sm text-gray-500">
                {title}
            </p>

            <h3 className="text-xl font-black mt-2">
                {value}
            </h3>

            <p className="text-xs text-gray-500 mt-2">
                {description}
            </p>
        </div>
    );
}
export default StatCard
