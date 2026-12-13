<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <html lang="en" data-theme="light">
    <meta name="csrf-token" content="{{ csrf_token() }}">

    <script>
        window.appConfig = {
            id: @json(session('user_profile_id'))
        };
    </script>

    @viteReactRefresh
    @vite([
        'resources/css/student.css',
        'resources/js/pages/student/app.jsx'
    ])
</head>
<body>
    <div id="student-root"></div>
</body>
</html>
