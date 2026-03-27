from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .api_views import (
    UserViewSet, 
    UserStatusViewSet, 
    ChatGroupViewSet, 
    ChatMessageViewSet, 
    PostViewSet, 
    LikeViewSet, 
    CommentViewSet,
    NotificationViewSet,
    MessageReactionViewSet
)

router = DefaultRouter()
router.register(r'users', UserViewSet)
router.register(r'user-status', UserStatusViewSet)
router.register(r'chat-groups', ChatGroupViewSet)
router.register(r'chat-messages', ChatMessageViewSet)
router.register(r'posts', PostViewSet)
router.register(r'likes', LikeViewSet)
router.register(r'comments', CommentViewSet)
router.register(r'notifications', NotificationViewSet)
router.register(r'message-reactions', MessageReactionViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
