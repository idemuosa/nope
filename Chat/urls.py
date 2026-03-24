# chat/urls.py
from django.urls import path
from . import views


app_name = "Chat"  # This matches all `{% url 'chat:...' %}` in templates

urlpatterns = [
    # Auth
    path('register/', views.register_view, name='register'),
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),

    # Home / feed
    path('', views.home_view, name='home'),
    

    # Posts
    path('like/<int:post_id>/', views.like_post, name='like_post'),
    path('delete_post/<int:post_id>/', views.delete_post, name='delete_post'),

    # Comments
    path('add_comment/<int:post_id>/', views.add_comment, name='add_comment'),
    path('delete_comment/<int:comment_id>/', views.delete_comment, name='delete_comment'),

    # Messages
    path('send_message/', views.send_message, name='send_message'),
    path('messages/', views.messages_view, name='messages'),

    # send message action
    path('ajax/send_message/', views.send_message, name='send_message'),
    path('ajax/fetch_messages/<str:username>/', views.fetch_messages, name='fetch_messages'),

    # Call (voice/video)
    path('call/', views.call_view, name='call'),
    path('toggle-like/<int:post_id>/', views.toggle_like, name='toggle_like'),
    path('save_message/', views.save_message, name='save_message'),
    path('messages/<str:username>/', views.private_chat, name='private_chat'),
    # Dashboard
    path('dashboard/', views.dashboard_view, name='dashboard'),
]


