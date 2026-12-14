import TabHeading from "@/components/atoms/TabHeading/Index.jsx";

const ResumeTab = ({profile}) => {
    return (
        <div className="space-y-5">

            <TabHeading
                title="My Resume"
                description="Manage your professional resume."
            />

            <div className="border border-dashed border-black p-8 text-center">

                <div className="text-4xl mb-3">📄</div>

                <h4 className="font-black text-lg">
                    {profile.resume ? "Resume Available" : "No Resume Uploaded"}
                </h4>

                <p className="text-sm text-gray-500 mt-2">
                    {profile.resume
                        ? "Your resume is available in your profile."
                        : "Upload your resume to help recruiters understand your qualifications."
                    }
                </p>

                <button
                    type="button"
                    className="brutal-button px-5 py-2 mt-5 font-bold text-sm"
                >
                    {profile.resume ? "Update Resume" : "Upload Resume"}
                </button>

            </div>

        </div>
    );
}
export default ResumeTab
