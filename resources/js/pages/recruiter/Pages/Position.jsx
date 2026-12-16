import React, { useEffect, useState } from "react";
import api from "@/shared/appApi.js";
import { useRecuiter } from "@/pages/recruiter/context/RecuiterContext.jsx";
import { SuccessAlertModal, ConfirmAlertModal } from "@/components/modals/AlertModal/Index.jsx";

// ============================================================
// HELPERS
// ============================================================

const initialPositionForm = {
    organization_id: "",
    position_title: "",
    employment_type: "Full-Time",
    department: "",
    work_location: "",
    vacancies: 1,
    description: "",
};

const initialInvitationForm = {
    title: "",
    expires_at: "",
    invitation_message: "",
};

const initialInterviewForm = {
    title: "",
    interview_date: "",
    start_time: "10:00",
    interview_mode: "Online",
    meeting_url: "",
    location: "",
    recruiter_comment: "",
};

const initialJobOfferForm = {
    title: "",
    start_date: "",
    end_date: "",
    salary_amount: "",
    salary_period: "",
    expires_at: "",
    benefits: "",
    terms_and_conditions: "",
};

// Axios response -> Laravel ApiResponse data
const responseData = (response) => response?.data?.data ?? response?.data ?? null;

const responseList = (response) => {
    const data = responseData(response);
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    return [];
};

const formatDate = (value) => {
    if (!value) return "-";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
};

const dateInputValue = (value) => {
    if (!value) return "";
    return String(value).split("T")[0].split(" ")[0];
};

const getErrorMessage = (error) => {
    const validationErrors = error?.response?.data?.errors;
    if (validationErrors) {
        const firstError = Object.values(validationErrors).flat()[0];
        if (firstError) return firstError;
    }

    return (
        error?.response?.data?.message ||
        error?.message ||
        "Something went wrong. Please try again."
    );
};

const mapPosition = (position) => ({
    ...position,
    name: position.position_title,
    createdAt: formatDate(position.created_at),
    location: position.work_location,
    type: position.employment_type,
    candidates: [],
});

const mapCandidate = (user) => {
    const skills = Array.isArray(user.skills)
        ? user.skills
            .map((skill) => {
                if (typeof skill === "string") return skill;
                return (
                    skill.skill_name ||
                    skill.name ||
                    skill.skill?.name ||
                    null
                );
            })
            .filter(Boolean)
        : [];

    return {
        ...user,
        skills,
        invitations_count: Number(user.invitations_count || 0),
        interviews_count: Number(user.interviews_count || 0),
        job_offers_count: Number(user.job_offers_count || 0),
    };
};

// Candidate progress is determined by the highest completed recruitment stage.
const getCandidateStatus = (candidate) => {
    if (Number(candidate.job_offers_count) > 0) return "Job Offered";
    if (Number(candidate.interviews_count) > 0) return "Interview";
    if (Number(candidate.invitations_count) > 0) return "Invited";
    return "Shortlisted";
};

// ============================================================
// POSITION PAGE - ALL FEATURES IN ONE JSX FILE
// ============================================================

const Position = () => {

    // Recruiter profile is already loaded by RecuiterProvider.
    const { profile, loading: profileLoading, error: profileError } = useRecuiter();

    // --------------------------------------------------------
    // MAIN PAGE STATES
    // --------------------------------------------------------

    const [organizations, setOrganizations] = useState([]);
    const [selectedOrganizationId, setSelectedOrganizationId] = useState("");

    const [positions, setPositions] = useState([]);
    const [selectedPosition, setSelectedPosition] = useState(null);
    const [candidates, setCandidates] = useState([]);

    const [isLoadingPage, setIsLoadingPage] = useState(true);
    const [isLoadingPositions, setIsLoadingPositions] = useState(false);
    const [isLoadingDetails, setIsLoadingDetails] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [pageError, setPageError] = useState("");
    const [positionFormError, setPositionFormError] = useState("");

    // Reuse the application's existing alert components.
    const [isSuccessOpen, setIsSuccessOpen] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [confirmAction, setConfirmAction] = useState(null);
    const [isConfirmLoading, setIsConfirmLoading] = useState(false);

    const showAlert = (title, message, icon = "info") => {
        if (icon === "success") {
            setSuccessMessage(message);
            setIsSuccessOpen(true);
            setPageError("");
            return;
        }

        // The existing shared components include Success and Confirm alerts.
        // Display validation/API errors in the page's existing error area.
        setPageError(`${title}: ${message}`);
    };

    const [showDrawer, setShowDrawer] = useState(false);
    const [showPositionMenu, setShowPositionMenu] = useState(false);

    // --------------------------------------------------------
    // MODAL STATES
    // --------------------------------------------------------

    // positionForm | invitationList | invitationForm |
    // interviewList | interviewForm | jobOfferList | jobOfferForm
    const [activeModal, setActiveModal] = useState("");
    const [editingItem, setEditingItem] = useState(null);
    const [activeCandidate, setActiveCandidate] = useState(null);

    const [listItems, setListItems] = useState([]);
    const [isLoadingList, setIsLoadingList] = useState(false);

    const [positionForm, setPositionForm] = useState(initialPositionForm);
    const [invitationForm, setInvitationForm] = useState(initialInvitationForm);
    const [interviewForm, setInterviewForm] = useState(initialInterviewForm);
    const [jobOfferForm, setJobOfferForm] = useState(initialJobOfferForm);

    // ========================================================
    // LOAD POSITIONS FOR ALL RECRUITER ORGANIZATIONS
    // Uses profile.organization_users from RecuiterContext
    // GET /api/positions/org/{orgId}
    // ========================================================

    const loadPositionsForOrganizations = async (organizationUsers, preferredPositionId = null) => {
        if (!organizationUsers?.length) {
            setPositions([]);
            setSelectedPosition(null);
            setCandidates([]);
            return;
        }

        try {
            setIsLoadingPositions(true);

            const uniqueOrganizationIds = [
                ...new Set(
                    organizationUsers
                        .map((item) => Number(item.organization_id))
                        .filter(Boolean)
                ),
            ];

            const responses = await Promise.all(
                uniqueOrganizationIds.map((organizationId) =>
                    api.get(`/api/positions/org/${organizationId}`)
                )
            );

            const allPositions = responses.flatMap((response) =>
                responseList(response)
            );

            const mappedPositions = allPositions.map(mapPosition);

            setPositions(mappedPositions);

            const nextSelected =
                mappedPositions.find((item) => item.id === preferredPositionId) ||
                mappedPositions.find((item) => item.id === selectedPosition?.id) ||
                mappedPositions[0] ||
                null;

            setSelectedPosition(nextSelected);
        } catch (error) {
            console.error("Error loading organization positions:", error);
            setPageError(getErrorMessage(error));
        } finally {
            setIsLoadingPositions(false);
        }
    };

    useEffect(() => {
        // Wait until RecuiterContext finishes loading the profile.
        if (profileLoading) return;

        let isActive = true;

        const initializePage = async () => {
            try {
                setIsLoadingPage(true);
                setPageError("");

                if (profileError) {
                    throw profileError;
                }

                if (!profile) {
                    setOrganizations([]);
                    setSelectedOrganizationId("");
                    setPositions([]);
                    setSelectedPosition(null);
                    setCandidates([]);
                    return;
                }

                // Use the existing recruiter profile from RecuiterContext.
                // No additional /api/auth/me or profile API request is needed.
                const organizationUsers = Array.isArray(profile.organization_users)
                    ? profile.organization_users
                    : [];

                if (!isActive) return;

                setOrganizations(organizationUsers);

                const firstOrganizationId =
                    organizationUsers[0]?.organization_id || "";

                setSelectedOrganizationId(String(firstOrganizationId));

                await loadPositionsForOrganizations(organizationUsers);
            } catch (error) {
                if (isActive) {
                    console.error("Error initializing Position page:", error);
                    setPageError(getErrorMessage(error));
                }
            } finally {
                if (isActive) setIsLoadingPage(false);
            }
        };

        initializePage();

        return () => {
            isActive = false;
        };
    }, [profile, profileLoading, profileError]);

    // ========================================================
    // LOAD SELECTED POSITION DETAILS + SHORTLIST CANDIDATES
    // GET /api/positions/{id}
    // ========================================================

    useEffect(() => {
        const positionId = selectedPosition?.id;
        if (!positionId) {
            setCandidates([]);
            return;
        }

        let isActive = true;

        const loadPositionDetails = async () => {
            try {
                setIsLoadingDetails(true);

                const response = await api.get(`/api/positions/${positionId}`);
                const details = responseData(response);

                if (!details || !isActive) return;

                const shortlistedUsers =
                    details.shortlist_users || details.shortlistUsers || [];

                const mappedCandidates = shortlistedUsers.map(mapCandidate);
                const mappedDetails = {
                    ...mapPosition(details),
                    candidates: mappedCandidates,
                };

                setSelectedPosition((previous) =>
                    previous?.id === positionId ? mappedDetails : previous
                );
                setCandidates(mappedCandidates);
                setPositions((previous) =>
                    previous.map((item) =>
                        item.id === positionId ? mappedDetails : item
                    )
                );
            } catch (error) {
                if (isActive) {
                    console.error("Error loading position details:", error);
                    setPageError(getErrorMessage(error));
                }
            } finally {
                if (isActive) setIsLoadingDetails(false);
            }
        };

        loadPositionDetails();

        return () => {
            isActive = false;
        };
    }, [selectedPosition?.id]);

    // Refresh the selected position so withCount values reflect newly
    // created invitations, interviews and job offers.
    const refreshPositionDetails = async (positionId = selectedPosition?.id) => {
        if (!positionId) return;

        try {
            const response = await api.get(`/api/positions/${positionId}`);
            const details = responseData(response);
            if (!details) return;

            const shortlistedUsers =
                details.shortlist_users || details.shortlistUsers || [];
            const mappedCandidates = shortlistedUsers.map(mapCandidate);
            const mappedDetails = {
                ...mapPosition(details),
                candidates: mappedCandidates,
            };

            setCandidates(mappedCandidates);
            setSelectedPosition((previous) =>
                previous?.id === positionId ? mappedDetails : previous
            );
            setPositions((previous) =>
                previous.map((item) =>
                    item.id === positionId ? mappedDetails : item
                )
            );

            // Keep the currently opened candidate in sync as well.
            setActiveCandidate((previous) => {
                if (!previous) return previous;
                return (
                    mappedCandidates.find((candidate) => candidate.id === previous.id) ||
                    previous
                );
            });
        } catch (error) {
            console.error("Error refreshing position candidate counts:", error);
            setPageError(getErrorMessage(error));
        }
    };

    // ========================================================
    // SELECT POSITION
    // ========================================================

    const handleSelectPosition = (position) => {
        setSelectedPosition(position);
        setShowPositionMenu(false);
        setShowDrawer(false);
    };

    // ========================================================
    // POSITION CREATE / UPDATE
    // POST /api/positions/store
    // PUT  /api/positions/update/{id}
    // ========================================================

    const openAddPosition = () => {
        setEditingItem(null);
        setPositionFormError("");

        // Default to the organization of the selected position,
        // otherwise use the recruiter's currently selected organization.
        setPositionForm({
            ...initialPositionForm,
            organization_id: String(
                selectedPosition?.organization_id || selectedOrganizationId || ""
            ),
        });

        setShowPositionMenu(false);
        setShowDrawer(false);
        setActiveModal("positionForm");
    };

    const openEditPosition = () => {
        if (!selectedPosition) return;

        setPositionFormError("");
        setEditingItem(selectedPosition);
        setPositionForm({
            organization_id: String(selectedPosition.organization_id || ""),
            position_title: selectedPosition.position_title || selectedPosition.name || "",
            employment_type: selectedPosition.employment_type || selectedPosition.type || "Full-Time",
            department: selectedPosition.department || "",
            work_location: selectedPosition.work_location || selectedPosition.location || "",
            vacancies: selectedPosition.vacancies || 1,
            description: selectedPosition.description || "",
        });

        setShowPositionMenu(false);
        setActiveModal("positionForm");
    };

    const handleSavePosition = async (event) => {
        event.preventDefault();
        setPositionFormError("");

        const organizationId = Number(positionForm.organization_id);
        const organizationExists = organizations.some(
            (organization) => Number(organization.organization_id) === organizationId
        );

        // Client-side checks mirror PositionController::store validation.
        if (!editingItem && (!organizationId || !organizationExists)) {
            setPositionFormError("Please select a valid organization.");
            return;
        }

        if (!positionForm.position_title.trim()) {
            setPositionFormError("Please enter a position title.");
            return;
        }

        if (!positionForm.department.trim()) {
            setPositionFormError("Please enter a department.");
            return;
        }

        if (!positionForm.work_location.trim()) {
            setPositionFormError("Please enter a work location.");
            return;
        }

        const vacancies = Number(positionForm.vacancies);
        if (!Number.isInteger(vacancies) || vacancies < 1) {
            setPositionFormError("Vacancies must be a whole number and at least 1.");
            return;
        }

        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || "";

        const payload = {
            position_title: positionForm.position_title.trim(),
            employment_type: positionForm.employment_type,
            department: positionForm.department.trim(),
            work_location: positionForm.work_location.trim(),
            vacancies,
            description: positionForm.description.trim() || null,
            _token: csrfToken,
        };

        try {
            setIsSaving(true);

            if (editingItem) {
                // PUT /api/positions/update/{id}
                await api.put(
                    `/api/positions/update/${editingItem.id}`,
                    payload,
                    {
                        headers: {
                            Accept: "application/json",
                            "X-Requested-With": "XMLHttpRequest",
                            ...(csrfToken ? { "X-CSRF-TOKEN": csrfToken } : {}),
                        },
                    }
                );

                await loadPositionsForOrganizations(organizations, editingItem.id);
                setActiveModal("");
                setEditingItem(null);
                showAlert("Success", "Position updated successfully.", "success");
            } else {
                // POST /api/positions/store
                // organization_id is required by PositionController::store.
                const createResponse = await api.post(
                    "/api/positions/store",
                    {
                        ...payload,
                        organization_id: organizationId,
                    },
                    {
                        headers: {
                            Accept: "application/json",
                            "X-Requested-With": "XMLHttpRequest",
                            ...(csrfToken ? { "X-CSRF-TOKEN": csrfToken } : {}),
                        },
                    }
                );

                const createdPosition = responseData(createResponse);

                // Keep the newly created position's organization selected,
                // then reload positions and select the new record.
                setSelectedOrganizationId(String(organizationId));
                await loadPositionsForOrganizations(
                    organizations,
                    createdPosition?.id ? Number(createdPosition.id) : null
                );

                setActiveModal("");
                setEditingItem(null);
                setPositionForm(initialPositionForm);
                showAlert("Success", "Position created successfully.", "success");
            }
        } catch (error) {
            console.error("Error saving position:", error);

            const validationErrors = error?.response?.data?.errors;
            const firstValidationError = validationErrors
                ? Object.values(validationErrors).flat()[0]
                : null;

            setPositionFormError(
                firstValidationError ||
                error?.response?.data?.message ||
                error?.message ||
                "Unable to save position. Please try again."
            );
        } finally {
            setIsSaving(false);
        }
    };

    // ========================================================
    // CANDIDATE ACTION LISTS
    // ========================================================

    const getCandidateListEndpoint = (type, candidate) => {
        const candidateId = candidate.id;
        const positionId = selectedPosition?.id;

        if (type === "invitation") {
            return `/api/invitations/getInvitationsByPositionIdAndReceiverId/${candidateId}/${positionId}`;
        }

        if (type === "interview") {
            return `/api/interviews/getInterviewsByPositionIdAndIntervieweeId/${candidateId}/${positionId}`;
        }

        // This URI is defined in the supplied routes/web.php.
        // The Laravel route name has a typo, but the URI itself is job-offers.
        if (type === "jobOffer") {
            return `/api/job-offers/getJobOffersByPositionIdAndReceiverId/${candidateId}/${positionId}`;
        }

        return null;
    };

    const loadCandidateActionList = async (type, candidate) => {
        if (!selectedPosition?.id || !candidate?.id) {
            showAlert("Error", "Position or candidate information is missing.", "error");
            return;
        }

        setActiveCandidate(candidate);
        setActiveModal(`${type}List`);
        setListItems([]);

        try {
            setIsLoadingList(true);
            const endpoint = getCandidateListEndpoint(type, candidate);
            const response = await api.get(endpoint);
            setListItems(responseList(response));
        } catch (error) {
            console.error(`Error loading ${type} list:`, error);
            showAlert("Error", getErrorMessage(error), "error");
        } finally {
            setIsLoadingList(false);
        }
    };

    const refreshCandidateActionList = async () => {
        if (!activeCandidate || !activeModal.endsWith("List")) return;

        const type = activeModal.replace("List", "");
        try {
            setIsLoadingList(true);
            const response = await api.get(
                getCandidateListEndpoint(type, activeCandidate)
            );
            setListItems(responseList(response));
        } catch (error) {
            console.error("Error refreshing action list:", error);
            showAlert("Error", getErrorMessage(error), "error");
        } finally {
            setIsLoadingList(false);
        }
    };

    // ========================================================
    // INVITATION FORM
    // POST /api/invitations/store
    // PUT  /api/invitations/update/{id}
    // ========================================================

    const openAddInvitation = () => {
        setEditingItem(null);
        setInvitationForm(initialInvitationForm);
        setActiveModal("invitationForm");
    };

    const openEditInvitation = (item) => {
        setEditingItem(item);
        setInvitationForm({
            title: item.title || "",
            expires_at: dateInputValue(item.expires_at),
            invitation_message: item.invitation_message || "",
        });
        setActiveModal("invitationForm");
    };

    const saveInvitation = async (event) => {
        event.preventDefault();

        if (!activeCandidate?.id || !selectedPosition?.id) {
            showAlert("Error", "Candidate or position information is missing.", "error");
            return;
        }

        const payload = {
            title: invitationForm.title.trim(),
            expires_at: invitationForm.expires_at,
            invitation_message: invitationForm.invitation_message.trim(),
        };

        try {
            setIsSaving(true);

            if (editingItem?.id) {
                await api.put(
                    `/api/invitations/update/${editingItem.id}`,
                    payload
                );
                showAlert("Success", "Invitation updated successfully.", "success");
            } else {
                await api.post("/api/invitations/store", {
                    ...payload,
                    receiver_profile_id: activeCandidate.id,
                    position_id: selectedPosition.id,
                });
                showAlert("Success", "Invitation created successfully.", "success");
            }

            setEditingItem(null);
            await refreshPositionDetails();
            setActiveModal("invitationList");
            await refreshCandidateActionListFor("invitation");
        } catch (error) {
            console.error("Error saving invitation:", error);
            showAlert("Error", getErrorMessage(error), "error");
        } finally {
            setIsSaving(false);
        }
    };

    const withdrawInvitation = (item) => {
        setConfirmAction({
            id: item.id,
            type: "withdraw",
            entity: "invitation",
        });
        setIsConfirmOpen(true);
    };

    // ========================================================
    // INTERVIEW FORM

    // POST /api/interviews/store
    // PUT  /api/interviews/update/{id}
    // ========================================================

    const openAddInterview = () => {
        setEditingItem(null);
        setInterviewForm({
            ...initialInterviewForm,
            interview_date: new Date().toISOString().split("T")[0],
        });
        setActiveModal("interviewForm");
    };

    const openEditInterview = (item) => {
        const scheduledAt = String(item.scheduled_at || "").replace("T", " ");
        const [interviewDate = "", interviewTime = "10:00"] = scheduledAt.split(" ");

        setEditingItem(item);
        setInterviewForm({
            title: item.title || "",
            interview_date: interviewDate,
            start_time: interviewTime.slice(0, 5) || "10:00",
            interview_mode: item.interview_mode || "Online",
            meeting_url: item.meeting_url || "",
            location: item.location || "",
            recruiter_comment: item.recruiter_comment || "",
        });
        setActiveModal("interviewForm");
    };

    const saveInterview = async (event) => {
        event.preventDefault();

        if (!activeCandidate?.id || !selectedPosition?.id) {
            showAlert("Error", "Candidate or position information is missing.", "error");
            return;
        }

        const payload = {
            title: interviewForm.title.trim(),
            scheduled_at: `${interviewForm.interview_date} ${interviewForm.start_time}:00`,
            interview_mode: interviewForm.interview_mode,
            location: interviewForm.interview_mode === "On-site" ? interviewForm.location.trim() : null,
            meeting_url: interviewForm.interview_mode === "Online" ? interviewForm.meeting_url.trim() : null,
            recruiter_comment: interviewForm.recruiter_comment.trim() || null,
        };

        try {
            setIsSaving(true);

            if (editingItem?.id) {
                await api.put(`/api/interviews/update/${editingItem.id}`, {
                    ...payload,
                    interview_result: editingItem.interview_result || "Pending",
                });
                showAlert("Success", "Interview updated successfully.", "success");
            } else {
                await api.post("/api/interviews/store", {
                    ...payload,
                    position_id: selectedPosition.id,
                    interviewee_profile_id: activeCandidate.id,
                });
                showAlert("Success", "Interview scheduled successfully.", "success");
            }

            setEditingItem(null);
            await refreshPositionDetails();
            setActiveModal("interviewList");
            await refreshCandidateActionListFor("interview");
        } catch (error) {
            console.error("Error saving interview:", error);
            showAlert("Error", getErrorMessage(error), "error");
        } finally {
            setIsSaving(false);
        }
    };

    // ========================================================
    // JOB OFFER FORM
    // POST /api/job-offers/store
    // PUT  /api/job-offers/update/{id}
    // ========================================================

    const openAddJobOffer = () => {
        setEditingItem(null);
        setJobOfferForm(initialJobOfferForm);
        setActiveModal("jobOfferForm");
    };

    const openEditJobOffer = (item) => {
        setEditingItem(item);
        setJobOfferForm({
            title: item.title || "",
            start_date: dateInputValue(item.start_date),
            end_date: dateInputValue(item.end_date),
            salary_amount: item.salary_amount || "",
            salary_period: item.salary_period || "",
            expires_at: dateInputValue(item.expires_at),
            benefits: item.benefits || "",
            terms_and_conditions: item.terms_and_conditions || "",
        });
        setActiveModal("jobOfferForm");
    };

    const saveJobOffer = async (event) => {
        event.preventDefault();

        if (!activeCandidate?.id || !selectedPosition?.id) {
            showAlert("Error", "Candidate or position information is missing.", "error");
            return;
        }

        const payload = {
            title: jobOfferForm.title.trim(),
            salary_amount: Number(jobOfferForm.salary_amount),
            salary_period: jobOfferForm.salary_period,
            start_date: jobOfferForm.start_date,
            end_date: jobOfferForm.end_date,
            expires_at: jobOfferForm.expires_at,
            benefits: jobOfferForm.benefits.trim(),
            terms_and_conditions: jobOfferForm.terms_and_conditions.trim(),
        };

        if (payload.end_date < payload.start_date) {
            showAlert("Validation Error", "End date cannot be before start date.", "warning");
            return;
        }

        try {
            setIsSaving(true);

            if (editingItem?.id) {
                await api.put(`/api/job-offers/update/${editingItem.id}`, payload);
                showAlert("Success", "Job offer updated successfully.", "success");
            } else {
                await api.post("/api/job-offers/store", {
                    ...payload,
                    position_id: selectedPosition.id,
                    receiver_profile_id: activeCandidate.id,
                });
                showAlert("Success", "Job offer created successfully.", "success");
            }

            setEditingItem(null);
            await refreshPositionDetails();
            setActiveModal("jobOfferList");
            await refreshCandidateActionListFor("jobOffer");
        } catch (error) {
            console.error("Error saving job offer:", error);
            showAlert("Error", getErrorMessage(error), "error");
        } finally {
            setIsSaving(false);
        }
    };

    const withdrawJobOffer = (item) => {
        setConfirmAction({
            id: item.id,
            type: "withdraw",
            entity: "jobOffer",
        });
        setIsConfirmOpen(true);
    };

    const executeConfirmedAction = async () => {
        if (!confirmAction?.id || !confirmAction?.entity) return;

        const { id, entity } = confirmAction;
        const endpoint = entity === "invitation"
            ? `/api/invitations/withdrawInvitation/${id}`
            : `/api/job-offers/withdrawJobOffer/${id}`;
        const successText = entity === "invitation"
            ? "Invitation withdrawn successfully."
            : "Job offer withdrawn successfully.";

        try {
            setIsConfirmLoading(true);
            setIsSaving(true);

            await api.put(endpoint, {});

            setIsConfirmOpen(false);
            setConfirmAction(null);
            showAlert("Success", successText, "success");

            await refreshPositionDetails();
            await refreshCandidateActionListFor(entity);
        } catch (error) {
            console.error(`Error withdrawing ${entity}:`, error);
            setIsConfirmOpen(false);
            setConfirmAction(null);
            showAlert("Error", getErrorMessage(error), "error");
        } finally {
            setIsConfirmLoading(false);
            setIsSaving(false);
        }
    };


    // Refresh a particular list after create/update/withdraw.
    const refreshCandidateActionListFor = async (type) => {
        if (!activeCandidate || !selectedPosition?.id) return;

        try {
            setIsLoadingList(true);
            const response = await api.get(
                getCandidateListEndpoint(type, activeCandidate)
            );
            setListItems(responseList(response));
        } catch (error) {
            console.error(`Error refreshing ${type} list:`, error);
            setListItems([]);
        } finally {
            setIsLoadingList(false);
        }
    };

    // ========================================================
    // RENDER POSITION SIDEBAR LIST
    // ========================================================

    const renderPositionList = () => (
        <div className="h-full min-h-0 flex flex-col">
            <div className="shrink-0">
                <button
                    type="button"
                    onClick={openAddPosition}
                    className="w-full flex items-center justify-center px-4 py-3 bg-white border-2 border-[#111827] shadow-[3px_3px_0px_#111827] text-sm font-bold text-gray-900 hover:bg-gray-50 active:translate-y-px transition"
                    aria-haspopup="dialog"
                    aria-label="Add Position"
                >
                    Add Position
                </button>
            </div>

            {/* All positions are grouped inside one scrollable box. */}
            <div className="mt-4 flex-1 min-h-0 overflow-y-auto overscroll-contain rounded-sm border-2 border-[#111827] bg-white shadow-[3px_3px_0px_#111827]">
                {positions.map((position, index) => (
                    <button
                        key={position.id}
                        type="button"
                        onClick={() => handleSelectPosition(position)}
                        className={`w-full flex items-center gap-3 px-4 py-4 text-left transition border-b border-gray-200 last:border-b-0 ${
                            selectedPosition?.id === position.id
                                ? "bg-gray-100 border-l-4 border-l-blue-600"
                                : "hover:bg-gray-50 border-l-4 border-l-transparent"
                        }`}
                    >
                        <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-sm text-gray-900 truncate">
                                {position.position_title || position.name}
                            </h3>
                            <p className="text-xs sm:text-sm text-gray-500 mt-1">
                                Created {formatDate(position.created_at)}
                            </p>
                            <p className="text-xs text-gray-500 mt-1 truncate">
                                {position.employment_type || position.type}
                            </p>
                        </div>

                        <span className="text-xl font-bold shrink-0">→</span>
                    </button>
                ))}

                {isLoadingPositions && (
                    <p className="text-sm text-gray-500 text-center py-5">
                        Loading positions...
                    </p>
                )}

                {!isLoadingPositions && positions.length === 0 && (
                    <p className="text-sm text-gray-500 text-center py-8">
                        No positions available.
                    </p>
                )}
            </div>
        </div>
    );

    // ========================================================
    // ACTION LIST MODAL CONTENT
    // ========================================================

    const getListTitle = () => {
        if (activeModal === "invitationList") return "Invitations";
        if (activeModal === "interviewList") return "Interviews";
        if (activeModal === "jobOfferList") return "Job Offers";
        return "";
    };

    const renderActionList = () => {
        const type = activeModal.replace("List", "");

        return (
            <div className="fixed inset-0 z-[70] bg-black/40 flex items-center justify-center p-4">
                <div className="bg-white w-full max-w-3xl max-h-[90vh] overflow-hidden border-2 border-[#111827] shadow-[6px_6px_0px_#111827] flex flex-col">
                    <div className="flex items-center justify-between gap-3 p-5 border-b border-gray-200">
                        <div>
                            <h2 className="text-xl font-extrabold text-gray-900">
                                {getListTitle()}
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                                {activeCandidate?.name} · {selectedPosition?.position_title}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setActiveModal("")}
                            className="px-3 py-2 border border-gray-300 hover:bg-gray-100"
                        >
                            Close
                        </button>
                    </div>

                    <div className="p-5 overflow-y-auto flex-1">
                        {isLoadingList ? (
                            <p className="text-center text-gray-500 py-8">Loading...</p>
                        ) : listItems.length === 0 ? (
                            <p className="text-center text-gray-500 py-8">
                                No {type === "jobOffer" ? "job offer" : type} found.
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {listItems.map((item) => (
                                    <div
                                        key={item.id}
                                        className="border border-gray-200 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                                    >
                                        <div className="min-w-0">
                                            <p className="font-bold text-gray-900 break-words">
                                                {item.title || "Untitled"}
                                            </p>
                                            <p className="text-xs text-gray-500 mt-1">
                                                {type === "invitation" && `Expires: ${formatDate(item.expires_at)}`}
                                                {type === "interview" && `Scheduled: ${item.scheduled_at || "-"}`}
                                                {type === "jobOffer" && `Status: ${item.offer_status || "-"}`}
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap gap-2 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (type === "invitation") openEditInvitation(item);
                                                    if (type === "interview") openEditInterview(item);
                                                    if (type === "jobOffer") openEditJobOffer(item);
                                                }}
                                                className="px-3 py-2 text-sm border border-gray-300 hover:bg-gray-100"
                                            >
                                                Edit
                                            </button>

                                            {type === "invitation" && item.invitation_status !== "Withdrawn" && (
                                                <button
                                                    type="button"
                                                    disabled={isSaving}
                                                    onClick={() => withdrawInvitation(item)}
                                                    className="px-3 py-2 text-sm border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50"
                                                >
                                                    Withdraw
                                                </button>
                                            )}

                                            {type === "jobOffer" && item.offer_status !== "Withdrawn" && (
                                                <button
                                                    type="button"
                                                    disabled={isSaving}
                                                    onClick={() => withdrawJobOffer(item)}
                                                    className="px-3 py-2 text-sm border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50"
                                                >
                                                    Withdraw
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="p-5 border-t border-gray-200 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => setActiveModal("")}
                            className="px-4 py-2 border border-gray-300 hover:bg-gray-100"
                        >
                            Close
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                if (type === "invitation") openAddInvitation();
                                if (type === "interview") openAddInterview();
                                if (type === "jobOffer") openAddJobOffer();
                            }}
                            className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700"
                        >
                            {type === "invitation" ? "Add Invite" : type === "interview" ? "Add Interview" : "Add Job Offer"}
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    // ========================================================
    // FORM MODAL SHELL
    // ========================================================

    const renderFormModal = (title, onSubmit, children) => (
        <div className="fixed inset-0 z-[80] bg-black/40 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-hidden border-2 border-[#111827] shadow-[6px_6px_0px_#111827] flex flex-col">
                <div className="p-5 border-b border-gray-200 flex items-center justify-between">
                    <h2 className="text-xl font-extrabold text-gray-900">{title}</h2>
                    <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => {
                            setEditingItem(null);
                            setActiveModal(listTypeForCurrentForm());
                        }}
                        className="px-3 py-2 border border-gray-300 hover:bg-gray-100"
                    >
                        Close
                    </button>
                </div>
                <form onSubmit={onSubmit} className="flex-1 min-h-0 flex flex-col">
                    <div className="p-5 overflow-y-auto flex-1">{children}</div>
                    <div className="p-5 border-t border-gray-200 flex justify-end gap-3">
                        <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => {
                                setEditingItem(null);
                                setActiveModal(listTypeForCurrentForm());
                            }}
                            className="px-4 py-2 border border-gray-300 hover:bg-gray-100 disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="px-5 py-2 bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                            {isSaving ? "Saving..." : editingItem ? "Update" : "Save"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );

    const listTypeForCurrentForm = () => {
        if (activeModal === "invitationForm") return "invitationList";
        if (activeModal === "interviewForm") return "interviewList";
        if (activeModal === "jobOfferForm") return "jobOfferList";
        return "";
    };

    const inputClass = "w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-400";
    const labelClass = "block text-sm font-semibold mb-2 text-gray-800";

    // ========================================================
    // MAIN RENDER
    // ========================================================

    return (
        <div className="min-h-screen">
            {/* PAGE HEADER */}
            <div className="flex items-center justify-between gap-3 mb-5">
                <h1 className="text-4xl md:text-5xl font-extrabold text-[#111827]">
                    Positions
                </h1>

                <button
                    type="button"
                    onClick={() => setShowDrawer(true)}
                    className="lg:hidden shrink-0 flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-md text-sm font-medium"
                >
                    Positions
                </button>
            </div>

            {pageError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm">
                    {pageError}
                </div>
            )}

            {/* MAIN TWO-COLUMN LAYOUT */}
            <div className="grid grid-cols-1 lg:grid-cols-[410px_minmax(0,1fr)] gap-8">
                {/* DESKTOP POSITION SIDEBAR */}
                <aside className="hidden lg:block h-[calc(100vh-180px)] min-h-0 sticky top-6 overflow-hidden">
                    {renderPositionList()}
                </aside>

                {/* POSITION DETAILS */}
                <main className="min-w-0">
                    {isLoadingPage ? (
                        <div className="bg-white border-2 border-[#111827] p-8 text-center">
                            <p className="text-gray-500">Loading recruiter organizations and positions...</p>
                        </div>
                    ) : !selectedPosition ? (
                        <div className="bg-white border-2 border-[#111827] shadow-[4px_4px_0px_#111827] p-8 text-center">
                            <p className="text-gray-500">
                                {organizations.length === 0
                                    ? "No organization is associated with this recruiter."
                                    : "No positions available. Add a position to get started."}
                            </p>
                        </div>
                    ) : (
                        <div className="bg-white border-2 border-[#111827] shadow-[4px_4px_0px_#111827] p-4 sm:p-6 md:p-8">
                            {/* POSITION HEADER */}
                            <div className="flex justify-between items-start gap-3 mb-6">
                                <div className="min-w-0">
                                    <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 break-words">
                                        {selectedPosition.position_title || selectedPosition.name}
                                    </h2>

                                    <p className="text-xs sm:text-sm text-gray-600 mt-1 whitespace-pre-line">
                                        Location: {selectedPosition.work_location || selectedPosition.location || "-"}
                                    </p>

                                    <div className="flex flex-wrap gap-2 mt-3">
                                        {[
                                            selectedPosition.employment_type || selectedPosition.type,
                                            selectedPosition.department,
                                            `${selectedPosition.vacancies || 0} vacancies`,
                                            `${candidates.length} candidates`,
                                        ].filter(Boolean).map((tag, index) => (
                                            <span
                                                key={`${tag}-${index}`}
                                                className="px-2 py-1 text-xs font-semibold border border-gray-300 rounded-md text-gray-800"
                                            >
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                {/* POSITION MENU */}
                                <div className="relative shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => setShowPositionMenu((previous) => !previous)}
                                        className="p-2 hover:bg-gray-100 rounded-md"
                                        aria-label="Position options"
                                    >
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="20"
                                            height="20"
                                            viewBox="0 0 24 24"
                                            fill="currentColor"
                                        >
                                            <circle cx="12" cy="5" r="1.8" />
                                            <circle cx="12" cy="12" r="1.8" />
                                            <circle cx="12" cy="19" r="1.8" />
                                        </svg>
                                    </button>

                                    {showPositionMenu && (
                                        <div className="absolute right-0 top-10 z-20 bg-white border border-gray-200 shadow-lg rounded-md w-40">
                                            <button
                                                type="button"
                                                onClick={openEditPosition}
                                                className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                                            >
                                                Edit Position
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* DESCRIPTION */}
                            {selectedPosition.description && (
                                <div className="mb-6">
                                    <h3 className="text-sm font-bold text-gray-900 mb-2">Description</h3>
                                    <p className="text-sm text-gray-600 whitespace-pre-line">
                                        {selectedPosition.description}
                                    </p>
                                </div>
                            )}

                            {/* SHORTLISTED CANDIDATES */}
                            <div className="mb-4 flex items-center justify-between gap-3">
                                <h3 className="font-bold text-gray-900">Shortlisted Candidates</h3>
                                {isLoadingDetails && (
                                    <span className="text-xs text-gray-500">Loading candidates...</span>
                                )}
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[760px] text-sm text-left">
                                    <thead>
                                    <tr className="border-b border-gray-200">
                                        <th className="py-3 px-2 font-bold text-gray-900">Candidate</th>
                                        <th className="py-3 px-2 font-bold text-gray-900">Skills</th>
                                        <th className="py-3 px-2 font-bold text-gray-900">Status</th>
                                        <th className="py-3 px-2 font-bold text-gray-900">Actions</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {candidates.map((candidate) => {
                                        const status = getCandidateStatus(candidate);

                                        return (
                                            <tr key={candidate.id} className="border-b border-gray-200 align-top">
                                                <td className="py-3 px-2 font-semibold text-gray-900 min-w-[180px]">
                                                    {candidate.name || "Unknown Candidate"}
                                                    {candidate.headline && (
                                                        <p className="text-xs text-gray-500 font-normal mt-1">
                                                            {candidate.headline}
                                                        </p>
                                                    )}
                                                    {candidate.location && (
                                                        <p className="text-xs text-gray-500 font-normal mt-1">
                                                            {candidate.location}
                                                        </p>
                                                    )}
                                                </td>

                                                <td className="py-3 px-2 min-w-[160px]">
                                                    {candidate.skills.length > 0
                                                        ? candidate.skills.join(", ")
                                                        : "-"}
                                                </td>

                                                <td className="py-3 px-2">
                                                        <span className={`inline-block px-2 py-2 text-xs font-semibold ${
                                                            status === "Job Offered"
                                                                ? "bg-green-100 text-green-700"
                                                                : status === "Shortlisted"
                                                                    ? "bg-gray-200 text-gray-600"
                                                                    : "bg-blue-100 text-blue-700"
                                                        }`}>
                                                            {status}
                                                        </span>
                                                </td>

                                                <td className="py-3 px-2">
                                                    <div className="flex flex-wrap gap-2">
                                                        {/* Keep earlier stages available so the recruiter can review them. */}
                                                        <button
                                                            type="button"
                                                            onClick={() => loadCandidateActionList("invitation", candidate)}
                                                            className="border border-gray-200 rounded-lg px-3 py-2 hover:bg-gray-100 text-xs whitespace-nowrap"
                                                        >
                                                            Invitations
                                                        </button>

                                                        {candidate.invitations_count > 0 && (
                                                            <button
                                                                type="button"
                                                                onClick={() => loadCandidateActionList("interview", candidate)}
                                                                className="border border-gray-200 rounded-lg px-3 py-2 hover:bg-gray-100 text-xs whitespace-nowrap"
                                                            >
                                                                Interviews
                                                            </button>
                                                        )}

                                                        {candidate.interviews_count > 0 && (
                                                            <button
                                                                type="button"
                                                                onClick={() => loadCandidateActionList("jobOffer", candidate)}
                                                                className="border border-gray-200 rounded-lg px-3 py-2 hover:bg-gray-100 text-xs whitespace-nowrap"
                                                            >
                                                                Job Offers
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}

                                    {isLoadingDetails && candidates.length === 0 && (
                                        <tr>
                                            <td colSpan="4" className="text-center py-8 text-gray-500">
                                                Loading shortlisted candidates...
                                            </td>
                                        </tr>
                                    )}

                                    {!isLoadingDetails && candidates.length === 0 && (
                                        <tr>
                                            <td colSpan="4" className="text-center py-8 text-gray-500">
                                                No candidates found.
                                            </td>
                                        </tr>
                                    )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </main>
            </div>

            {/* MOBILE POSITION DRAWER */}
            {showDrawer && (
                <div
                    className="fixed inset-0 z-40 bg-black/40 lg:hidden"
                    onClick={() => setShowDrawer(false)}
                >
                    <aside
                        onClick={(event) => event.stopPropagation()}
                        className="absolute left-0 top-0 h-full w-[80%] max-w-[380px] bg-white p-5 shadow-xl overflow-hidden flex flex-col"
                    >
                        {renderPositionList()}
                    </aside>
                </div>
            )}

            {/* ================================================= */}
            {/* ADD / EDIT POSITION MODAL */}
            {/* ================================================= */}

            {activeModal === "positionForm" && (
                <div className="fixed inset-0 z-[60] bg-black/40 flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-xl max-h-[90vh] overflow-hidden border-2 border-[#111827] shadow-[6px_6px_0px_#111827] flex flex-col">
                        <div className="p-5 border-b border-gray-200">
                            <h2 className="text-xl font-bold">
                                {editingItem ? "Edit Position" : "Add Position"}
                            </h2>
                        </div>

                        <form onSubmit={handleSavePosition} className="flex-1 min-h-0 flex flex-col">
                            <div className="p-5 overflow-y-auto flex-1">
                                {positionFormError && (
                                    <div className="mb-4 border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700 rounded-md">
                                        {positionFormError}
                                    </div>
                                )}

                                {!editingItem && (
                                    <div className="mb-4">
                                        <label className={labelClass}>Organization</label>
                                        <select
                                            value={positionForm.organization_id}
                                            onChange={(event) => {
                                                setPositionFormError("");
                                                setPositionForm((previous) => ({ ...previous, organization_id: event.target.value }));
                                            }}
                                            className={inputClass}
                                            required
                                        >
                                            <option value="">Select organization</option>
                                            {organizations.map((organization) => {
                                                const organizationId = organization.organization_id;
                                                const organizationName =
                                                    organization.organization?.company_name ||
                                                    organization.company_name ||
                                                    `Organization #${organizationId}`;

                                                return (
                                                    <option key={organizationId} value={organizationId}>
                                                        {organizationName}
                                                    </option>
                                                );
                                            })}
                                        </select>
                                    </div>
                                )}

                                <div className="mb-4">
                                    <label className={labelClass}>Position Title</label>
                                    <input
                                        type="text"
                                        value={positionForm.position_title}
                                        onChange={(event) => {
                                            setPositionFormError("");
                                            setPositionForm((previous) => ({ ...previous, position_title: event.target.value }));
                                        }}
                                        className={inputClass}
                                        placeholder="Enter position title"
                                        maxLength="255"
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="mb-4">
                                        <label className={labelClass}>Employment Type</label>
                                        <select
                                            value={positionForm.employment_type}
                                            onChange={(event) => {
                                                setPositionFormError("");
                                                setPositionForm((previous) => ({ ...previous, employment_type: event.target.value }));
                                            }}
                                            className={inputClass}
                                            required
                                        >
                                            <option value="Full-Time">Full-Time</option>
                                            <option value="Part-Time">Part-Time</option>
                                            <option value="Internship">Internship</option>
                                            <option value="Freelance">Freelance</option>
                                        </select>
                                    </div>

                                    <div className="mb-4">
                                        <label className={labelClass}>Vacancies</label>
                                        <input
                                            type="number"
                                            min="1"
                                            value={positionForm.vacancies}
                                            onChange={(event) => {
                                                setPositionFormError("");
                                                setPositionForm((previous) => ({ ...previous, vacancies: event.target.value }));
                                            }}
                                            className={inputClass}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="mb-4">
                                    <label className={labelClass}>Department</label>
                                    <input
                                        type="text"
                                        value={positionForm.department}
                                        onChange={(event) => {
                                            setPositionFormError("");
                                            setPositionForm((previous) => ({ ...previous, department: event.target.value }));
                                        }}
                                        className={inputClass}
                                        placeholder="e.g. Information Technology"
                                        maxLength="255"
                                        required
                                    />
                                </div>

                                <div className="mb-4">
                                    <label className={labelClass}>Work Location</label>
                                    <input
                                        type="text"
                                        value={positionForm.work_location}
                                        onChange={(event) => {
                                            setPositionFormError("");
                                            setPositionForm((previous) => ({ ...previous, work_location: event.target.value }));
                                        }}
                                        className={inputClass}
                                        placeholder="e.g. Durian Tunggal, Melaka"
                                        maxLength="255"
                                        required
                                    />
                                </div>

                                <div className="mb-4">
                                    <label className={labelClass}>Description</label>
                                    <textarea
                                        rows="5"
                                        value={positionForm.description}
                                        onChange={(event) => {
                                            setPositionFormError("");
                                            setPositionForm((previous) => ({ ...previous, description: event.target.value }));
                                        }}
                                        className={inputClass}
                                        placeholder="Enter employment description..."
                                    />
                                </div>
                            </div>

                            <div className="p-5 border-t border-gray-200 flex justify-end gap-3">
                                <button
                                    type="button"
                                    disabled={isSaving}
                                    onClick={() => {
                                        setPositionFormError("");
                                        setActiveModal("");
                                    }}
                                    className="px-4 py-2 border rounded-lg hover:bg-gray-100 disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {isSaving ? "Saving..." : editingItem ? "Update" : "Save"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ================================================= */}
            {/* INVITATION LIST MODAL */}
            {/* ================================================= */}
            {activeModal === "invitationList" && renderActionList()}

            {/* INVITATION CREATE / UPDATE MODAL */}
            {activeModal === "invitationForm" && renderFormModal(
                editingItem ? "Update Invitation" : "Invite Candidate",
                saveInvitation,
                <>
                    <div className="mb-4">
                        <p className="text-sm text-gray-600">
                            Candidate: <strong>{activeCandidate?.name}</strong>
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                            Position: <strong>{selectedPosition?.position_title}</strong>
                        </p>
                    </div>
                    <div className="mb-4">
                        <label className={labelClass}>Invitation Title</label>
                        <input
                            type="text"
                            value={invitationForm.title}
                            onChange={(event) => setInvitationForm((previous) => ({ ...previous, title: event.target.value }))}
                            className={inputClass}
                            required
                        />
                    </div>
                    <div className="mb-4">
                        <label className={labelClass}>Expires Date</label>
                        <input
                            type="date"
                            min={new Date().toISOString().split("T")[0]}
                            value={invitationForm.expires_at}
                            onChange={(event) => setInvitationForm((previous) => ({ ...previous, expires_at: event.target.value }))}
                            className={inputClass}
                            required
                        />
                    </div>
                    <div className="mb-4">
                        <label className={labelClass}>Message to Candidate</label>
                        <textarea
                            rows="5"
                            value={invitationForm.invitation_message}
                            onChange={(event) => setInvitationForm((previous) => ({ ...previous, invitation_message: event.target.value }))}
                            className={inputClass}
                            required
                        />
                    </div>
                </>
            )}

            {/* ================================================= */}
            {/* INTERVIEW LIST MODAL */}
            {/* ================================================= */}
            {activeModal === "interviewList" && renderActionList()}

            {/* INTERVIEW CREATE / UPDATE MODAL */}
            {activeModal === "interviewForm" && renderFormModal(
                editingItem ? "Update Interview" : "Schedule Interview",
                saveInterview,
                <>
                    <div className="mb-4">
                        <p className="text-sm text-gray-600">
                            Candidate: <strong>{activeCandidate?.name}</strong>
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                            Position: <strong>{selectedPosition?.position_title}</strong>
                        </p>
                    </div>

                    <div className="mb-4">
                        <label className={labelClass}>Title</label>
                        <input
                            type="text"
                            value={interviewForm.title}
                            onChange={(event) => setInterviewForm((previous) => ({ ...previous, title: event.target.value }))}
                            className={inputClass}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="mb-4">
                            <label className={labelClass}>Interview Date</label>
                            <input
                                type="date"
                                min={new Date().toISOString().split("T")[0]}
                                value={interviewForm.interview_date}
                                onChange={(event) => setInterviewForm((previous) => ({ ...previous, interview_date: event.target.value }))}
                                className={inputClass}
                                required
                            />
                        </div>
                        <div className="mb-4">
                            <label className={labelClass}>Start Time</label>
                            <input
                                type="time"
                                value={interviewForm.start_time}
                                onChange={(event) => setInterviewForm((previous) => ({ ...previous, start_time: event.target.value }))}
                                className={inputClass}
                                required
                            />
                        </div>
                    </div>

                    <div className="mb-4">
                        <label className={labelClass}>Interview Mode</label>
                        <div className="flex flex-wrap gap-5">
                            {["Online", "On-site", "Phone"].map((mode) => (
                                <label key={mode} className="flex items-center gap-2 text-sm">
                                    <input
                                        type="radio"
                                        name="interview_mode"
                                        value={mode}
                                        checked={interviewForm.interview_mode === mode}
                                        onChange={(event) => setInterviewForm((previous) => ({ ...previous, interview_mode: event.target.value }))}
                                    />
                                    {mode}
                                </label>
                            ))}
                        </div>
                    </div>

                    {interviewForm.interview_mode === "Online" && (
                        <div className="mb-4">
                            <label className={labelClass}>Meeting Link / URL</label>
                            <input
                                type="url"
                                value={interviewForm.meeting_url}
                                onChange={(event) => setInterviewForm((previous) => ({ ...previous, meeting_url: event.target.value }))}
                                className={inputClass}
                                placeholder="https://meet.google.com/..."
                                required
                            />
                        </div>
                    )}

                    {interviewForm.interview_mode === "On-site" && (
                        <div className="mb-4">
                            <label className={labelClass}>Physical Location</label>
                            <input
                                type="text"
                                value={interviewForm.location}
                                onChange={(event) => setInterviewForm((previous) => ({ ...previous, location: event.target.value }))}
                                className={inputClass}
                                placeholder="Meeting room / office address"
                                required
                            />
                        </div>
                    )}

                    <div className="mb-4">
                        <label className={labelClass}>Recruiter Comment</label>
                        <textarea
                            rows="3"
                            value={interviewForm.recruiter_comment}
                            onChange={(event) => setInterviewForm((previous) => ({ ...previous, recruiter_comment: event.target.value }))}
                            className={inputClass}
                        />
                    </div>
                </>
            )}

            {/* ================================================= */}
            {/* JOB OFFER LIST MODAL */}
            {/* ================================================= */}
            {activeModal === "jobOfferList" && renderActionList()}

            {/* JOB OFFER CREATE / UPDATE MODAL */}
            {activeModal === "jobOfferForm" && renderFormModal(
                editingItem ? "Update Job Offer" : "Create Job Offer",
                saveJobOffer,
                <>
                    <div className="mb-4">
                        <p className="text-sm text-gray-600">
                            Candidate: <strong>{activeCandidate?.name}</strong>
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                            Position: <strong>{selectedPosition?.position_title}</strong>
                        </p>
                    </div>

                    <div className="mb-4">
                        <label className={labelClass}>Title</label>
                        <input
                            type="text"
                            value={jobOfferForm.title}
                            onChange={(event) => setJobOfferForm((previous) => ({ ...previous, title: event.target.value }))}
                            className={inputClass}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="mb-4">
                            <label className={labelClass}>Start Date</label>
                            <input
                                type="date"
                                value={jobOfferForm.start_date}
                                onChange={(event) => setJobOfferForm((previous) => ({ ...previous, start_date: event.target.value }))}
                                className={inputClass}
                                required
                            />
                        </div>
                        <div className="mb-4">
                            <label className={labelClass}>End Date</label>
                            <input
                                type="date"
                                min={jobOfferForm.start_date || undefined}
                                value={jobOfferForm.end_date}
                                onChange={(event) => setJobOfferForm((previous) => ({ ...previous, end_date: event.target.value }))}
                                className={inputClass}
                                required
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="mb-4">
                            <label className={labelClass}>Salary Amount</label>
                            <input
                                type="number"
                                min="0.01"
                                step="0.01"
                                value={jobOfferForm.salary_amount}
                                onChange={(event) => setJobOfferForm((previous) => ({ ...previous, salary_amount: event.target.value }))}
                                className={inputClass}
                                required
                            />
                        </div>
                        <div className="mb-4">
                            <label className={labelClass}>Salary Period</label>
                            <select
                                value={jobOfferForm.salary_period}
                                onChange={(event) => setJobOfferForm((previous) => ({ ...previous, salary_period: event.target.value }))}
                                className={inputClass}
                                required
                            >
                                <option value="">Select salary period</option>
                                <option value="Hourly">Hourly</option>
                                <option value="Daily">Daily</option>
                                <option value="Weekly">Weekly</option>
                                <option value="Monthly">Monthly</option>
                                <option value="Yearly">Yearly</option>
                            </select>
                        </div>
                    </div>

                    <div className="mb-4">
                        <label className={labelClass}>Expires Date</label>
                        <input
                            type="date"
                            min={new Date().toISOString().split("T")[0]}
                            value={jobOfferForm.expires_at}
                            onChange={(event) => setJobOfferForm((previous) => ({ ...previous, expires_at: event.target.value }))}
                            className={inputClass}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="mb-4">
                            <label className={labelClass}>Benefits</label>
                            <textarea
                                rows="4"
                                value={jobOfferForm.benefits}
                                onChange={(event) => setJobOfferForm((previous) => ({ ...previous, benefits: event.target.value }))}
                                className={inputClass}
                                required
                            />
                        </div>
                        <div className="mb-4">
                            <label className={labelClass}>Terms and Conditions</label>
                            <textarea
                                rows="4"
                                value={jobOfferForm.terms_and_conditions}
                                onChange={(event) => setJobOfferForm((previous) => ({ ...previous, terms_and_conditions: event.target.value }))}
                                className={inputClass}
                                required
                            />
                        </div>
                    </div>
                </>
            )}

            {/* Shared project alert components */}
            <ConfirmAlertModal
                isOpen={isConfirmOpen}
                action={confirmAction}
                isLoading={isConfirmLoading}
                onConfirm={executeConfirmedAction}
                onCancel={() => {
                    if (isConfirmLoading) return;
                    setIsConfirmOpen(false);
                    setConfirmAction(null);
                }}
            />

            <SuccessAlertModal
                isOpen={isSuccessOpen}
                message={successMessage}
                onClose={() => {
                    setIsSuccessOpen(false);
                    setSuccessMessage("");
                }}
            />
        </div>
    );
};

export default Position;
