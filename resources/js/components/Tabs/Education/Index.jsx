import TabHeading from "@/components/atoms/TabHeading/Index.jsx";
import EmptyState from "@/components/atoms/EmptyState/Index.jsx";

const EducationTab = ({profile}) => {
    const education = profile.education ?? [];

    return (
        <div className="space-y-5">

            <TabHeading
                title="Education"
                description="Your academic background and qualifications."
            />

            {education.length > 0 ? (
                education.map((item, index) => (
                    <div
                        key={item.id ?? index}
                        className="border border-black p-5"
                    >
                        <h4 className="font-black">
                            {item.institution ?? item.university ?? "-"}
                        </h4>

                        <p className="text-sm text-gray-600 mt-2">
                            {item.course ?? item.programme ?? "-"}
                        </p>

                        <p className="text-xs text-gray-500 mt-2">
                            {item.start_date ?? "-"} - {item.end_date ?? "Present"}
                        </p>
                    </div>
                ))
            ) : (
                <EmptyState message="No education records available." />
            )}

        </div>
    );
}

export default EducationTab
