<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <html lang="en" data-theme="light">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <meta content="UTeM" name="author" />
    <link rel="shortcut icon" href="{{ URL::asset('assets/internship-assets/images/logoTalentBankWhite.png') }}">
    <title>Recruiter Page</title>

    <script>
        window.appConfig = {
            id: @json(session('user_profile_id')),
            baseURL: "{{ url('/') }}",
            semesterResultsFileUrl: "{{ asset('storage/' . env('SEMESTER_RESULTS_FILE_URL')) }}",
            coverImageUrl: "{{ asset('storage/' . env('COVER_IMAGE_URL')) }}",
            profileImageUrl: "{{ asset('storage/' .env('PROFILE_IMAGE_URL')) }}",
            educationFileUrl: "{{ asset('storage/' .env('EDUCATION_FILE_URL')) }}",
            organizationLogoUrl: "{{ asset('storage/' .env('ORGANIZATION_LOGO_URL')) }}",
        };
    </script>

    @viteReactRefresh
    @vite([
        'resources/css/student.css',
        'resources/js/pages/recruiter/app.jsx'
    ])
</head>
<body>
<div id="recruiter-root"></div>
</body>
</html>
