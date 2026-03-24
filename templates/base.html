<!DOCTYPE html>
<html lang="en">
{% load static %}
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{% block title %}Dynamic Messenger{% endblock %}</title>
    <link rel="stylesheet" href="{% static 'css/messenger.css' %}">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons/font/bootstrap-icons.css" rel="stylesheet">
    <script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>
</head>
<body>

<div class="app-container">
    {% if user.is_authenticated %}
    <!-- Sidebar -->
    <div class="sidebar">
        <div class="sidebar-header">
            <h2>Chats</h2>
            <div class="header-actions">
               <a href="{% url 'Chat:home' %}" title="Social Feed"><i class="bi bi-people"></i></a>
               <a href="{% url 'Chat:logout' %}" title="Logout"><i class="bi bi-box-arrow-right"></i></a>
            </div>
        </div>
        
        <div class="contact-list">
            <!-- Navigation Links -->
            <a href="{% url 'Chat:messages' %}" class="contact-item {% if request.resolver_match.url_name == 'messages' %}active{% endif %}">
                <div class="contact-avatar" style="background: #e4e6eb; display:flex; align-items:center; justify-content:center;">
                    <i class="bi bi-chat-dots-fill"></i>
                </div>
                <div class="contact-info">
                    <div class="contact-name">All Messages</div>
                </div>
            </a>

            <a href="{% url 'Chat:dashboard' %}" class="contact-item {% if request.resolver_match.url_name == 'dashboard' %}active{% endif %}">
                <div class="contact-avatar" style="background: #e4e6eb; display:flex; align-items:center; justify-content:center;">
                    <i class="bi bi-graph-up"></i>
                </div>
                <div class="contact-info">
                    <div class="contact-name">Company Dashboard</div>
                </div>
            </a>

            <hr style="border:0; border-top: 1px solid var(--glass-border); margin: 10px 0;">
            
            <!-- Dynamic Contacts would go here, currently using static links for simplicity/demo -->
            {% if users %}
                {% for contact in users %}
                <a href="{% url 'Chat:private_chat' contact.username %}" class="contact-item">
                    <img src="{{ contact.profile_image.url|default:'/static/img/default.png' }}" class="contact-avatar">
                    <div class="contact-info">
                        <div class="contact-name">{{ contact.username }}</div>
                        <div class="contact-status">Click to chat</div>
                    </div>
                </a>
                {% endfor %}
            {% endif %}
        </div>

        <div class="sidebar-footer" style="padding: 20px; border-top: 1px solid var(--glass-border);">
            <div class="contact-item" style="padding:0">
                <img src="{{ user.profile_image.url|default:'/static/img/default.png' }}" class="contact-avatar">
                <div class="contact-info">
                    <div class="contact-name">{{ user.username }}</div>
                    <div class="contact-status">Active</div>
                </div>
            </div>
        </div>
    </div>
    {% endif %}

    <div class="chat-main" style="width: 100%;">
        {% if messages %}
            {% for message in messages %}
                <div class="alert" style="position: absolute; top: 20px; left: 50%; transform: translateX(-50%); background: var(--primary-color); color: #fff; padding: 10px 20px; border-radius: 10px; z-index: 100;">
                    {{ message }}
                </div>
            {% endfor %}
        {% endif %}

        {% block content %}{% endblock %}
    </div>
</div>

<script>
    // Fade out alerts after 3 seconds
    setTimeout(() => {
        $('.alert').fadeOut();
    }, 3000);
</script>

</body>
</html>
