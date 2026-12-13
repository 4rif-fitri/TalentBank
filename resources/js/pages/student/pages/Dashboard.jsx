
import { useStudent } from "@/pages/student/context/StudentContext.jsx";

export default function Dashboard() {
    const { profile, loading, error } = useStudent();

    if (loading) {
        return (
            <div className="p-6">
                Loading student profile...
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6 text-red-500">
                {error.message || error}
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="p-6">
                Student profile not found.
            </div>
        );
    }

    return (
        <div className="space-y-8">

            <section>
                <h1 className="text-3xl font-bold text-[#101B2D] mt-2">
                    Student Dashboard {profile.name}
                </h1>

                <p className="text-sm text-gray-500 mt-2">
                    Welcome back! Here's your career overview.
                </p>
            </section>

        </div>
    );
}
