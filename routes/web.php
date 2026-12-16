<?php

use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\RegisterController;
use App\Http\Controllers\EducationController;
use App\Http\Controllers\FacultyController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\internshipController;
use App\Http\Controllers\InterviewController;
use App\Http\Controllers\InvitationController;
use App\Http\Controllers\JobOfferController;
use App\Http\Controllers\OrganizationController;
use App\Http\Controllers\PositionController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ProgrammeController;
use App\Http\Controllers\ResumeController;
use App\Http\Controllers\SemesterController;
use App\Http\Controllers\ShortlistController;
use App\Http\Controllers\SkillController;
use App\Http\Controllers\SocialMediaLinkController;
use App\Http\Controllers\UserLanguageController;



/*
|--------------------------------------------------------------------------
| Authentication Routes
|--------------------------------------------------------------------------
|
| Here is where you can register authentication and authorization routes
| such as login, registration, password resets, and session management.
|
*/

Route::middleware('guest')->group(function () {

    Route::get("/landingPage", function(){
        return view('pages.landing-page');
    })->name("landingPage");

    // page routes
    Route::get('/login', [LoginController::class, 'showLoginForm'])->name('loginPage'); //+
    Route::get('/register', [RegisterController::class, 'showRegistrationForm'])->name('registerPage'); //+

    // crud routes
    Route::post('/login', [LoginController::class, 'login'])->name('login'); //+
    Route::post('/register', [RegisterController::class, 'register'])->name('register'); //+
});

Route::middleware('auth')->post('/logout', [LoginController::class, 'logout'])->name('logout'); //+



/*
|--------------------------------------------------------------------------
| Page Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web page and view routes for your
| application. These routes are loaded by the RouteServiceProvider.
|
*/

Route::middleware('auth')->get('/auth/me', function (Request $request) {

    return \App\Helpers\ApiResponse::success("Success",[
        'status' => 200,
        'message' => 'Success',
        'user_profile_id' => session('user_profile_id'),
        'roles' => session('roles', []),
    ])->toJsonResponse();

})->name('auth.me');

Route::view('/student/{any?}', 'App.studentApp')->where('any', '.*');
Route::view('/recruiterr/{any?}', 'App.recruiterApp')->where('any', '.*');

Route::get('/recruiterApp', function (){
    return view("App.recruiterApp");
});

Route::middleware('auth')->group(function () {
    Route::get('/', [internshipController::class, "index"])->name('home');

    Route::middleware('checkRole:Student')->group(function () {
        Route::get('/student', [internshipController::class, "studentIndex"])->name('student.index');
        Route::get('/student/invitations', [internshipController::class, "invitations"])->name('student.invitations');
        Route::get('/student/resume', [internshipController::class, "resume"])->name('student.resume');
        Route::get('/student/resume/edit', [internshipController::class, "editResume"])->name('student.edit.resume');
        Route::get('/student/interviews', [internshipController::class, "interviews"])->name('student.interviews');
        Route::get('/student/jobOffers', [internshipController::class, "jobOffers"])->name('student.jobOffers');
        Route::get('/student/messages', [internshipController::class, "messages"])->name('student.messages');
        Route::get('/student/settings', [internshipController::class, "settings"])->name('student.settings');
    });

    Route::middleware('checkRole:Recruiter')->group(function () {
        Route::get('/recruiter', [internshipController::class, "recruiterIndex"])->name('recruiter.index');
        Route::get('/recruiter/profile', [internshipController::class, "recruiterProfile"])->name('recruiter.profile');
        Route::get('/recruiter/position', [internshipController::class, "recruiterPosition"])->name('recruiter.position');
        Route::get('/recruiter/profiles', [internshipController::class, "recruiterProfiles"])->name('recruiter.profiles');
        Route::get('/recruiter/likeTalent', [internshipController::class, "recruiterLikeTalent"])->name('recruiter.likeTalent');
        Route::get('/recruiter/invitation', [internshipController::class, "recruiterInvitation"])->name('recruiter.invitation');
        Route::get('/recruiter/invitation/{id}', [internshipController::class, "recruiterInvitation"])->name('recruiter.invitation.id');
        Route::get('/recruiter/interview', [internshipController::class, "recruiterInterview"])->name('recruiter.interview');
        Route::get('/recruiter/interview/{id}', [internshipController::class, "recruiterInterview"])->name('recruiter.interview.id');
        Route::get('/recruiter/jobOffer', [internshipController::class, "recruiterJobOffers"])->name('recruiter.jobOffer');
        Route::get('/recruiter/jobOffer/{id}', [internshipController::class, "recruiterJobOffers"])->name('recruiter.jobOffer.id');
        Route::get('/recruiter/hiredTalent', [internshipController::class, "recruiterHiredTalent"])->name('recruiter.hiredTalent');
        Route::get('/recruiter/message', [internshipController::class, "recruiterMessage"])->name('recruiter.message');
        Route::get('/recruiter/setting', [internshipController::class, "recruiterSetting"])->name('recruiter.setting');
    });

    Route::prefix('profile')->group(function () {
        Route::get('/student', [internshipController::class, "profile"])->name('profile.student'); //+
        Route::get('/student/{id}', [internshipController::class, "studentView"])->name('profile.student.view'); //+
        Route::get('/education', [internshipController::class, "education"])->name('profile.education'); //+
        Route::get('/experience', [internshipController::class, "experience"])->name('profile.experience'); //+
    });
});

Route::get('/bruno/csrf', function (Illuminate\Http\Request $request) {
    return response()->json([
        'csrf_token' => $request->session()->token(),
    ]);
});

/*
|--------------------------------------------------------------------------
| Backend API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application.
|
*/
Route::middleware(['auth', 'ajax', 'throttle:api'])->prefix('api')->group(function () {

    Route::prefix('profile')->group(function () {
        Route::get('/getAllStudentUserProfiles', [ProfileController::class, 'getAllStudentUserProfiles'])->name('profile.getAllStudentUserProfiles');
        Route::get('/getProfileDataByProfileId/{id}', [ProfileController::class, 'getProfileDataByProfileId'])->name('profile.getProfileDataByProfileId');
        Route::put('/update', [ProfileController::class, 'update'])->name('profile.update');
        Route::put('/update/about', [ProfileController::class, 'updateAboutField'])->name('profile.updateAboutField');
        Route::post('/upload/profile-image', [ProfileController::class, 'uploadProfileImage'])->name('profile.uploadProfileImage');
        Route::post('/upload/cover-image', [ProfileController::class, 'uploadCoverImage'])->name('profile.uploadCoverImage');
        Route::post('/toggleLike', [ProfileController::class, 'toggleLike'])->name('profile.toggleLike');
    });

    Route::prefix('organizations')->group(function () {
        Route::get('/', [OrganizationController::class, 'getAllOrganizations'])->name('organization.getAllOrganizations'); //+
        Route::get('/getOrganizationById/{id}', [OrganizationController::class, 'getOrganizationById'])->name('organization.getOrganizationById'); //+
        Route::get('/types', [OrganizationController::class, 'getAllOrganizationTypes'])->name('organization.getAllOrganizationTypes'); //-
        Route::get('/industry-categories', [OrganizationController::class, 'getAllIndustryCategories'])->name('organization.getAllIndustryCategories'); //-
        Route::get('/industry-sectors', [OrganizationController::class, 'getAllIndustrySectors'])->name('organization.getAllIndustrySectors'); //-
        Route::post('/store', [OrganizationController::class, 'store'])->name('organization.store'); //-
        Route::middleware('checkRole:Organization Admin,Recruiter')->group(function () {
            Route::put('/update/{orgId}', [OrganizationController::class, 'update'])->name('organization.update'); //-
            Route::post('/upload-logo/{orgId}', [OrganizationController::class, 'uploadOrganizationLogo'])->name('organization.uploadOrganizationLogo');
        });
    });

    Route::prefix('faculties')->group(function () {
        Route::get('/org/{id}', [FacultyController::class, 'getFacultiesByOrgId'])->name('faculty.getFacultiesByOrgId'); //-
        Route::get('/{id}', [FacultyController::class, 'getFacultyById'])->name('faculty.getFacultyById'); //-
        Route::middleware('checkRole:Organization Admin')->post('/store', [FacultyController::class, 'store'])->name('faculty.store'); //-
        Route::middleware('checkRole:Organization Admin')->put('/update/{id}', [FacultyController::class, 'update'])->name('faculty.update'); //-
    });

    Route::prefix('programmes')->group(function () {
        Route::get('/getProgrammesByUserProfileId/{id}', [ProgrammeController::class, 'getProgrammesByUserProfileId'])->name('programme.getProgrammesByUserProfileId'); //!+
        Route::get('/getProgrammesByOrgId/{orgId}', [ProgrammeController::class, 'getProgrammesByOrgId'])->name('programme.getProgrammesByOrgId'); //+
        Route::get('/getAllFieldOfStudies', [ProgrammeController::class, 'getAllFieldOfStudies'])->name('programme.getAllFieldOfStudies'); //+
        Route::get('/getAllQualifications', [ProgrammeController::class, 'getAllQualifications'])->name('programme.getAllQualifications'); //+
    });

    Route::prefix('semesters')->group(function () {
        Route::post('/uploadResults/{id}', [SemesterController::class, 'uploadResults'])->name('semester.uploadResults'); //+
        Route::post('/store', [SemesterController::class, 'store'])->name('semester.store'); //+
        Route::put('/update/{id}', [SemesterController::class, 'update'])->name('semester.update'); //+
    });

    Route::prefix('education')->group(function () {
        Route::get('/getEducationByUserProfileId/{id}', [EducationController::class, 'getEducationByUserProfileId'])->name('education.getEducationByUserProfileId'); //+
        Route::get('/getEducationById/{id}', [EducationController::class, 'getEducationById'])->name('education.getEducationById'); //+
        Route::post('/store', [EducationController::class, 'store'])->name('education.store'); //+
        Route::put('/update/{id}', [EducationController::class, 'update'])->name('education.update'); //+
        Route::delete('/delete/{id}', [EducationController::class, 'delete'])->name('education.delete'); //+
    });

    Route::prefix('social-media')->group(function () {
        Route::get('/', [SocialMediaLinkController::class, 'getAllSocialMedia'])->name('social-media.getAllSocialMedia'); //+
        Route::post('/store', [SocialMediaLinkController::class, 'store'])->name('social-media.store'); //+
        Route::put('/update/{id}', [SocialMediaLinkController::class, 'update'])->name('social-media.update'); //+
        Route::delete('/delete/{id}', [SocialMediaLinkController::class, 'delete'])->name('social-media.delete'); //+
    });

    Route::prefix('languages')->group(function () {
        Route::get('/', [UserLanguageController::class, 'getAllLanguages'])->name('languages.getAllLanguages'); //+
        Route::post('/store', [UserLanguageController::class, 'store'])->name('languages.store'); //+
        Route::put('/update/{id}', [UserLanguageController::class, 'update'])->name('languages.update'); //+
        Route::delete('/delete/{id}', [UserLanguageController::class, 'delete'])->name('languages.delete'); //+
    });

    Route::prefix('skills')->group(function () {
        Route::get('/', [SkillController::class, 'getAllSkills'])->name('skills.getAllSkills');
        Route::post('/store', [SkillController::class, 'store'])->name('skills.store');
        Route::put('/update/{id}', [SkillController::class, 'update'])->name('skills.update');
        Route::delete('/delete/{id}', [SkillController::class, 'delete'])->name('skills.delete');
    });

    Route::prefix('positions')->group(function () {
        Route::get('/', [PositionController::class, 'getAllPositions'])->name('positions.getAllPositions'); //

        Route::middleware('checkRole:Organization Admin,Recruiter')->group(function () {
            Route::get('/{id}', [PositionController::class, 'getPositionById'])->name('positions.getPositionById'); //+
            Route::get('/org/{id}', [PositionController::class, 'getPositionsByOrgId'])->name('positions.getPositionsByOrgId'); //+
            Route::post('/store', [PositionController::class, 'store'])->name('positions.store'); //+
            Route::put('/update/{id}', [PositionController::class, 'update'])->name('positions.update'); //+
        });
    });

    Route::middleware('checkRole:Organization Admin,Recruiter')->prefix('shortlists')->group(function () {
        Route::get('/getShortlistedPositionIds/{profileId}/org/{orgId}', [ShortlistController::class, 'getShortlistedPositionIds'])->name('shortlists.getShortlistedPositionIds');
        Route::post('/store', [ShortlistController::class, 'store'])->name('shortlists.store');
        Route::delete('/delete/{id}', [ShortlistController::class, 'delete'])->name('shortlists.delete');
    });

    Route::prefix('invitations')->group(function () {
        Route::get('/getInvitationsByStatusAndReceiverId', [InvitationController::class, 'getInvitationsByStatusAndReceiverId'])->name('invitations.getInvitationsByStatusAndReceiverId');
        Route::get('/getInvitationsByReceiverId', [InvitationController::class, 'getInvitationsByReceiverId'])->name('invitations.getInvitationsByReceiverId');
        Route::get('/getInvitationById/{id}', [InvitationController::class, 'getInvitationById'])->name('invitations.getInvitationById');
        Route::put('/acceptInvitation/{id}', [InvitationController::class, 'acceptInvitation'])->name('invitations.acceptInvitation');
        Route::put('/rejectInvitation/{id}', [InvitationController::class, 'rejectInvitation'])->name('invitations.rejectInvitation');

        Route::middleware('checkRole:Organization Admin,Recruiter')->group(function () {
            Route::get('/getInvitationsByStatusAndSenderId', [InvitationController::class, 'getInvitationsByStatusAndSenderId'])->name('invitations.getInvitationsByStatusAndSenderId');
            Route::get('/getInvitationsBySenderId', [InvitationController::class, 'getInvitationsBySenderId'])->name('invitations.getInvitationsBySenderId');
            Route::get('/getInvitationsByPositionIdAndReceiverId/{receiverId}/{positionId}', [InvitationController::class, 'getInvitationsByPositionIdAndReceiverId'])
                ->where(['receiverId' => '[0-9]+', 'positionId' => '[0-9]+'])
                ->name('invitations.getInvitationsByPositionIdAndReceiverId');
            Route::post('/store', [InvitationController::class, 'store'])->name('invitations.store');
            Route::put('/update/{id}', [InvitationController::class, 'update'])->name('invitations.update');
            Route::put('/withdrawInvitation/{id}', [InvitationController::class, 'withdrawInvitation'])->name('invitations.withdrawInvitation');
        });
    });

    Route::prefix('interviews')->group(function () {
        Route::get('/getInterviewsByStatusAndIntervieweeId', [InterviewController::class, 'getInterviewsByStatusAndIntervieweeId'])->name('interviews.getInterviewsByStatusAndIntervieweeId'); //+
        Route::get('/getInterviewsByIntervieweeId', [InterviewController::class, 'getInterviewsByIntervieweeId'])->name('interviews.getInterviewsByIntervieweeId'); //+
        Route::get('/getInterviewById/{id}', [InterviewController::class, 'getInterviewById'])->name('interviews.getInterviewById'); //+

        Route::middleware('checkRole:Organization Admin,Recruiter')->group(function () {
            Route::get('/getInterviewsByStatusAndInterviewerId', [InterviewController::class, 'getInterviewsByStatusAndInterviewerId'])->name('interviews.getInterviewsByStatusAndInterviewerId');
            Route::get('/getInterviewsByInterviewerId', [InterviewController::class, 'getInterviewsByInterviewerId'])->name('interviews.getInterviewsByInterviewerId');
            Route::get('/getInterviewsByPositionIdAndIntervieweeId/{intervieweeId}/{positionId}', [InterviewController::class, 'getInterviewsByPositionIdAndIntervieweeId'])
                ->where(['intervieweeId' => '[0-9]+', 'positionId' => '[0-9]+'])
                ->name('interviews.getInterviewsByPositionIdAndIntervieweeId');
            Route::post('/store', [InterviewController::class, 'store'])->name('interviews.store');
            Route::put('/update/{id}', [InterviewController::class, 'update'])->name('interviews.update');
            Route::put('/completeInterview/{id}', [InterviewController::class, 'completeInterview'])->name('interviews.completeInterview');
            Route::put('/cancelInterview/{id}', [InterviewController::class, 'cancelInterview'])->name('interviews.cancelInterview');
        });
    });

    Route::prefix('job-offers')->group(function () {
        Route::get('/getJobOffersByStatusAndReceiverId', [JobOfferController::class, 'getJobOffersByStatusAndReceiverId'])->name('jobOffers.getJobOffersByStatusAndReceiverId');
        Route::get('/getJobOffersByReceiverId', [JobOfferController::class, 'getJobOffersByReceiverId'])->name('jobOffers.getJobOffersByReceiverId');
        Route::get('/getJobOfferById/{id}', [JobOfferController::class, 'getJobOfferById'])->name('jobOffers.getJobOfferById');
        Route::put('/acceptJobOffer/{id}', [JobOfferController::class, 'acceptJobOffer'])->name('jobOffers.acceptJobOffer');
        Route::put('/rejectJobOffer/{id}', [JobOfferController::class, 'rejectJobOffer'])->name('jobOffers.rejectJobOffer');

        Route::middleware('checkRole:Organization Admin,Recruiter')->group(function () {
            Route::get('/getJobOffersByStatusAndSenderId', [JobOfferController::class, 'getJobOffersByStatusAndSenderId'])->name('jobOffers.getJobOffersByStatusAndSenderId');
            Route::get('/getJobOffersBySenderId', [JobOfferController::class, 'getJobOffersBySenderId'])->name('jobOffers.getJobOffersBySenderId');
            Route::get('/getJobOffersByPositionIdAndReceiverId/{receiverId}/{positionId}', [JobOfferController::class, 'getJobOffersByPositionIdAndReceiverId'])
                ->where(['receiverId' => '[0-9]+', 'positionId' => '[0-9]+'])
                ->name('interviews.getJobOffersByPositionIdAndReceiverId');
            Route::post('/store', [JobOfferController::class, 'store'])->name('jobOffers.store');
            Route::put('/update/{id}', [JobOfferController::class, 'update'])->name('jobOffers.update');
            Route::put('/withdrawJobOffer/{id}', [JobOfferController::class, 'withdrawJobOffer'])->name('jobOffers.withdrawJobOffer');
        });
    });

    Route::prefix('resumes')->group(function () {
        Route::get('/getAllResumeTemplates', [ResumeController::class, 'getAllResumeTemplates'])->name('resumes.getAllResumeTemplates');
        Route::get('/getResumesByUserProfileId/{id}', [ResumeController::class, 'getResumesByUserProfileId'])->name('resumes.getResumesByUserProfileId');
        Route::get('/getResumeById/{id}', [ResumeController::class, 'getResumeById'])->name('resumes.getResumeById');
        Route::post('/store', [ResumeController::class, 'store'])->name('resumes.store');
        Route::put('/update/{id}', [ResumeController::class, 'update'])->name('resumes.update');
        Route::delete('/delete/{id}', [ResumeController::class, 'delete'])->name('resumes.delete');
    });
});
