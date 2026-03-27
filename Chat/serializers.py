from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import UserStatus, ChatGroup, ChatMessage, MessageReaction, Post, Like, Comment, Notification

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password', 'profile_image', 'first_name', 'last_name']

class UserStatusSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    class Meta:
        model = UserStatus
        fields = ['user', 'is_online', 'last_seen']

class ChatGroupSerializer(serializers.ModelSerializer):
    members = UserSerializer(many=True, read_only=True)
    class Meta:
        model = ChatGroup
        fields = ['id', 'name', 'members', 'created_at']

class MessageReactionSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    class Meta:
        model = MessageReaction
        fields = ['id', 'message', 'user', 'emoji']

class ChatMessageSerializer(serializers.ModelSerializer):
    sender = UserSerializer(read_only=True)
    reactions = MessageReactionSerializer(many=True, read_only=True)
    
    class Meta:
        model = ChatMessage
        fields = [
            'id', 'sender', 'receiver', 'group', 'message', 
            'file', 'voice', 'delivered', 'seen', 'created_at', 'reactions'
        ]

class CommentSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    class Meta:
        model = Comment
        fields = ['id', 'user', 'post', 'content', 'created_at']

class LikeSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    class Meta:
        model = Like
        fields = ['id', 'user', 'post', 'created_at']

class PostSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    comments = CommentSerializer(many=True, read_only=True)
    likes_count = serializers.IntegerField(source='likes.count', read_only=True)
    
    class Meta:
        model = Post
        fields = ['id', 'user', 'image', 'caption', 'created_at', 'likes_count', 'comments']

class NotificationSerializer(serializers.ModelSerializer):
    sender = UserSerializer(read_only=True)
    post_id = serializers.PrimaryKeyRelatedField(source='post', read_only=True)
    
    class Meta:
        model = Notification
        fields = ['id', 'recipient', 'sender', 'notification_type', 'post_id', 'message', 'is_read', 'created_at']
