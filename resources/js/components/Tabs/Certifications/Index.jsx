import TabHeading from "@/components/atoms/TabHeading/Index.jsx";
import EmptyState from "@/components/atoms/EmptyState/Index.jsx";

const CertificationsTab = ({profile}) => {
    const certifications = profile.certifications ?? [];

    return (
        <div className="space-y-5">

            <TabHeading
                title="Certifications"
                description="Your professional certificates and achievements."
            />

            {certifications.length > 0 ? (
                certifications.map((item, index) => (
                    <div
                        key={item.id ?? index}
                        className="border border-black p-5"
                    >
                        <h4 className="font-black">
                            {item.name ?? item.title ?? "-"}
                        </h4>

                        <p className="text-sm text-gray-600 mt-1">
                            {item.issuer ?? item.organization ?? "-"}
                        </p>

                        <p className="text-xs text-gray-500 mt-2">
                            {item.issue_date ?? "-"}
                        </p>
                    </div>
                ))
            ) : (
                <EmptyState message="No certifications available." />
            )}

        </div>
    );
}
export default CertificationsTab
