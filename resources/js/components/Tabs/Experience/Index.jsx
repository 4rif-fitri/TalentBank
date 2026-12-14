import TabHeading from "@/components/atoms/TabHeading/Index.jsx";
import EmptyState from "@/components/atoms/EmptyState/Index.jsx";

const ExperienceTab = ({profile}) => {
    const experiences = profile.experiences ?? [];

    return (
        <div className="space-y-5">

            <TabHeading
                title="Work Experience"
                description="Your internship and professional experience."
            />

            {experiences.length > 0 ? (
                experiences.map((item, index) => (
                    <div
                        key={item.id ?? index}
                        className="border border-black p-5"
                    >
                        <h4 className="font-black">
                            {item.position ?? item.job_title ?? "-"}
                        </h4>

                        <p className="text-sm text-gray-600 mt-1">
                            {item.company ?? "-"}
                        </p>

                        <p className="text-xs text-gray-500 mt-2">
                            {item.start_date ?? "-"} - {item.end_date ?? "Present"}
                        </p>

                        <p className="text-sm mt-3">
                            {item.description ?? ""}
                        </p>
                    </div>
                ))
            ) : (
                <EmptyState message="No work experience available." />
            )}

        </div>
    );
}
export default ExperienceTab
