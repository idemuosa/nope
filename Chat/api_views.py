from rest_framework import viewsets, permissions
from .models import User, UserStatus, ChatGroup, ChatMessage, MessageReaction, Post, Like, Comment
from .serializers import (
    UserSerializer, 
    UserStatusSerializer, 
    ChatGroupSerializer, 
    ChatMessageSerializer, 
    PostSerializer, 
    LikeSerializer, 
    CommentSerializer,
    NotificationSerializer,
    MessageReactionSerializer
)
from .models import Notification

from rest_framework.decorators import action
from rest_framework.response import Response

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer

    def get_permissions(self):
        if self.action == 'create':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def perform_create(self, serializer):
        user = serializer.save()
        if 'password' in self.request.data:
            user.set_password(self.request.data['password'])
            user.save()

    @action(detail=False, methods=['get', 'patch'], permission_classes=[permissions.IsAuthenticated])
    def me(self, request):
        if request.method == 'GET':
            serializer = self.get_serializer(request.user)
            return Response(serializer.data)
        
        serializer = self.get_serializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

class UserStatusViewSet(viewsets.ModelViewSet):
    queryset = UserStatus.objects.all()
    serializer_class = UserStatusSerializer
    permission_classes = [permissions.IsAuthenticated]

class ChatGroupViewSet(viewsets.ModelViewSet):
    queryset = ChatGroup.objects.all()
    serializer_class = ChatGroupSerializer
    permission_classes = [permissions.IsAuthenticated]

class ChatMessageViewSet(viewsets.ModelViewSet):
    queryset = ChatMessage.objects.all()
    serializer_class = ChatMessageSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def perform_create(self, serializer):
        msg = serializer.save(sender=self.request.user)
        # Create notification for recipient if it's a private message
        if msg.receiver and msg.receiver != self.request.user:
            Notification.objects.create(
                recipient=msg.receiver,
                sender=self.request.user,
                notification_type='message',
                message=msg
            )

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance.sender_id != request.user.id and not request.user.is_staff:
            return Response({"detail": "Not allowed to delete others' messages."}, status=403)
        return super().destroy(request, *args, **kwargs)

class PostViewSet(viewsets.ModelViewSet):
    queryset = Post.objects.all().order_by('-created_at')
    serializer_class = PostSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def get_queryset(self):
        return Post.objects.all().order_by('-created_at')

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance.user_id != request.user.id and not request.user.is_staff:
            return Response({"detail": "Not allowed to delete others' posts."}, status=403)
        return super().destroy(request, *args, **kwargs)

class LikeViewSet(viewsets.ModelViewSet):
    queryset = Like.objects.all()
    serializer_class = LikeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        like = serializer.save(user=self.request.user)
        # Create notification for post owner
        if like.post.user != self.request.user:
            Notification.objects.create(
                recipient=like.post.user,
                sender=self.request.user,
                notification_type='like',
                post=like.post
            )

class CommentViewSet(viewsets.ModelViewSet):
    queryset = Comment.objects.all()
    serializer_class = CommentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        comment = serializer.save(user=self.request.user)
        # Create notification for post owner
        if comment.post.user != self.request.user:
            Notification.objects.create(
                recipient=comment.post.user,
                sender=self.request.user,
                notification_type='comment',
                post=comment.post
            )

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance.user_id != request.user.id and not request.user.is_staff:
            return Response({"detail": "Not allowed to delete others' comments."}, status=403)
        return super().destroy(request, *args, **kwargs)

class NotificationViewSet(viewsets.ModelViewSet):
    queryset = Notification.objects.all()
    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return self.queryset.filter(recipient=self.request.user)

class MessageReactionViewSet(viewsets.ModelViewSet):
    queryset = MessageReaction.objects.all()
    serializer_class = MessageReactionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        # Handle unique_together by updating if exists
        msg = serializer.validated_data['message']
        emoji = serializer.validated_data['emoji']
        reaction, created = MessageReaction.objects.update_or_create(
            message=msg,
            user=self.request.user,
            defaults={'emoji': emoji}
        )
