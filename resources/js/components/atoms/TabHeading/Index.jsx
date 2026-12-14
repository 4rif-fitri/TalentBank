const TabHeading = ({ title, description }) => {
    return (
        <div className="border-b border-black pb-4">
            <h3 className="text-xl font-black">
                {title}
            </h3>
        </div>
    );
}

export default TabHeading
