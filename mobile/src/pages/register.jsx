<!DOCTYPE html>
<html lang="en">
{% load static %}
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Register</title>
    <link rel="stylesheet" href="{% static 'login.css' %}">
</head>
<body>

<div class="container">
    <div class="login-card">

        <h3 class="title">Create Account ✨</h3>
        <p class="subtitle">Sign up to get started</p>

        <form method="POST" novalidate>
            <script>
            function togglePassword(id, el) {
                const input = document.getElementById(id);
                if (!input) return;

                if (input.type === "password") {
                    input.type = "text";
                    el.textContent = "🙈"; // change icon when visible
                } else {
                    input.type = "password";
                    el.textContent = "👁️"; // back to eye
                }
            }
            </script>

            <!-- Styles for register moved to static/css/responsive_chat.css -->

.icon {
    position: absolute;
    top: 50%;
    left: 12px;
    transform: translateY(-50%);
    font-size: 16px;
}

.toggle {
    position: absolute;
    top: 50%;
    right: 12px;
    transform: translateY(-50%);
    cursor: pointer;
    font-size: 16px;
}

.btn-login {
    width: 100%;
    padding: 12px;
    border: none;
    border-radius: 8px;
    background: #667eea;
    color: #fff;
    font-size: 16px;
    cursor: pointer;
}

.remember {
    text-align: left;
    font-size: 14px;
    margin: 10px 0 20px;
}

.text {
    margin-top: 15px;
    font-size: 14px;
}

.text a {
    color: #667eea;
    text-decoration: none;
}

.error {
    color: red;
    font-size: 12px;
    margin-bottom: 10px;
}
@media(max-width:480px){
    .login-card{padding:20px}
    .input-group input{padding:12px 36px}
}
</style>

</body>
</html>
