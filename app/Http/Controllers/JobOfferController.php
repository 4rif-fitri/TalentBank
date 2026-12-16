<?php

namespace App\Http\Controllers;

use App\Constants\AppConstants;
use App\Helpers\ApiResponse;
use App\Services\JobOfferService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Validation\Rule;

class JobOfferController extends Controller
{
    public function __construct(
        private readonly JobOfferService $jobOfferService
    ) {
    }

    /**
     * Handles request to get job offers where current user is the sender
     *
     * @return JsonResponse
     */
    public function getJobOffersByStatusAndSenderId(Request $request): JsonResponse
    {
        $senderId = session('user_profile_id');
        $status = $request->query('status');
        $jobOffers = $this->jobOfferService->getJobOffersByStatusAndSenderId($senderId, $status);

        return ApiResponse::success('Success.', $jobOffers)->toJsonResponse();
    }

    /**
     * Handles request to get job offers where current user is the sender
     *
     * @return JsonResponse
     */
    public function getJobOffersBySenderId(Request $request): JsonResponse
    {
        $senderId = session('user_profile_id');
        $jobOffers = $this->jobOfferService->getJobOffersBySenderId($senderId);

        return ApiResponse::success('Success.', $jobOffers)->toJsonResponse();
    }

    /**
     * Handles request to get job offers where current user is the receiver
     *
     * @return JsonResponse
     */
    public function getJobOffersByStatusAndReceiverId(Request $request): JsonResponse
    {
        $receiverId = session('user_profile_id');
        $status = $request->query('status');
        $jobOffers = $this->jobOfferService->getJobOffersByStatusAndReceiverId($receiverId, $status);

        return ApiResponse::success('Success.', $jobOffers)->toJsonResponse();
    }

    /**
     * Handles request to get job offers where current user is the receiver
     *
     * @return JsonResponse
     */
    public function getJobOffersByReceiverId(Request $request): JsonResponse
    {
        $receiverId = session('user_profile_id');
        $jobOffers = $this->jobOfferService->getJobOffersByReceiverId($receiverId);

        return ApiResponse::success('Success.', $jobOffers)->toJsonResponse();
    }

    /**
     * Handles request to get job offer by job offer ID
     *
     * @param int $id
     * @return JsonResponse
     */
    public function getJobOfferById(int $id): JsonResponse
    {
        $userProfileId = session('user_profile_id');
        $jobOffer = $this->jobOfferService->getJobOfferById($id, $userProfileId);

        return ApiResponse::success('Success.', $jobOffer)->toJsonResponse();
    }

    /**
     * Handles request to get job offers by position ID and receiver's profile ID
     *
     * @param int $receiverId
     * @param int $positionId
     * @return JsonResponse
     */
    public function getJobOffersByPositionIdAndReceiverId(int $receiverId, int $positionId): JsonResponse
    {
        $currentUserProfileId = session('user_profile_id');
        $jobOffers = $this->jobOfferService->getJobOffersByPositionIdAndReceiverId($receiverId, $positionId, $currentUserProfileId);
        return ApiResponse::success('Success.', $jobOffers)->toJsonResponse();
    }

    /**
     * Handles request to create a new job offer
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'salary_amount' => ['required', 'numeric', 'min:0'],
            'salary_period' => ['required', 'string'],
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'terms_and_conditions' => ['nullable', 'string'],
            'benefits' => ['nullable', 'string'],
            'expires_at' => ['required', 'date', 'after:now'],
            'position_id' => ['required', 'int', 'exists:positions,id'],
            'receiver_profile_id' => ['required', 'int', 'exists:user_profiles,id'],
        ]);

        $senderId = session('user_profile_id');
        $jobOffer = $this->jobOfferService->createJobOffer($validated, $senderId);

        return ApiResponse::success('Job offer created successfully.', $jobOffer, Response::HTTP_CREATED)->toJsonResponse();
    }

    /**
     * Handles request to update existing job offer info
     *
     * @param Request $request
     * @param int $id
     * @return JsonResponse
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'salary_amount' => ['required', 'numeric', 'min:0'],
            'salary_period' => ['required', 'string', Rule::in(AppConstants::SALARY_PERIODS)],
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'terms_and_conditions' => ['nullable', 'string'],
            'benefits' => ['nullable', 'string'],
            'expires_at' => ['required', 'date', 'after:now'],
        ]);

        $senderId = session('user_profile_id');
        $jobOffer = $this->jobOfferService->updateJobOffer($validated, $id, $senderId);

        return ApiResponse::success('Job offer updated successfully.', $jobOffer)->toJsonResponse();
    }

    /**
     * Handles request to accept a job offer
     *
     * @param int $id
     * @return JsonResponse
     */
    public function acceptJobOffer(int $id): JsonResponse
    {
        $receiverId = session('user_profile_id');
        $jobOffer = $this->jobOfferService->acceptJobOffer($id, $receiverId);

        return ApiResponse::success('Job offer accepted.', $jobOffer)->toJsonResponse();
    }

    /**
     * Handles request to reject a job offer
     *
     * @param int $id
     * @return JsonResponse
     */
    public function rejectJobOffer(int $id): JsonResponse
    {
        $receiverId = session('user_profile_id');
        $jobOffer = $this->jobOfferService->rejectJobOffer($id, $receiverId);

        return ApiResponse::success('Job offer rejected.', $jobOffer)->toJsonResponse();
    }

    /**
     * Handles request to withdraw a job offer
     *
     * @param int $id
     * @return JsonResponse
     */
    public function withdrawJobOffer(int $id): JsonResponse
    {
        $senderId = session('user_profile_id');
        $jobOffer = $this->jobOfferService->withdrawJobOffer($id, $senderId);

        return ApiResponse::success('Job offer withdrawn.', $jobOffer)->toJsonResponse();
    }
}
