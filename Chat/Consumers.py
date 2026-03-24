import json
from channels.generic.websocket import AsyncWebsocketConsumer
from django.contrib.auth import get_user_model
from channels.db import database_sync_to_async
from .models import ChatMessage, UserStatus
from django.utils import timezone
User = get_user_model()


class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.other_username = self.scope['url_route']['kwargs']['username']
        self.user = self.scope['user']

        if self.user.is_anonymous:
            await self.close()
            return

        users = sorted([self.user.username, self.other_username])
        self.room_group_name = f"chat_{users[0]}_{users[1]}"

        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        await self.accept()

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )

    async def receive(self, text_data):
        data = json.loads(text_data)
        
        # Handle typing indicator
        if 'typing' in data:
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    'type': 'chat_typing',
                    'typing': data['typing'],
                    'sender': self.user.username
                }
            )
            return

        message = data.get('message')
        if not message:
            return

        other_user = await User.objects.aget(username=self.other_username)
        await ChatMessage.objects.acreate(sender=self.user, receiver=other_user, message=message)

        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'chat_message',
                'message': message,
                'sender': self.user.username
            }
        )

    async def chat_message(self, event):
        await self.send(text_data=json.dumps({
            'message': event['message'],
            'sender': event['sender']
        }))

    async def chat_typing(self, event):
        await self.send(text_data=json.dumps({
            'typing': event['typing'],
            'sender': event['sender']
        }))






class PrivateChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.other_user = self.scope['url_route']['kwargs']['username']
        self.room_name = f"chat_{min(self.scope['user'].username, self.other_user)}_" \
                         f"{max(self.scope['user'].username, self.other_user)}"

        await self.channel_layer.group_add(self.room_name, self.channel_name)
        await self.accept()

        await self.set_online(True)

    async def disconnect(self, close_code):
        await self.set_online(False)
        await self.channel_layer.group_discard(self.room_name, self.channel_name)

    async def receive(self, text_data):
        data = json.loads(text_data)
        
        if 'typing' in data:
            await self.channel_layer.group_send(
                self.room_name,
                {
                    "type": "chat_typing",
                    "typing": data['typing'],
                    "sender": self.scope['user'].username
                }
            )
            return

        message = data.get('message')
        if not message:
            return

        await self.save_message(message)

        await self.channel_layer.group_send(
            self.room_name,
            {
                "type": "chat_message",
                "message": message,
                "sender": self.scope['user'].username
            }
        )

    async def chat_message(self, event):
        await self.send(text_data=json.dumps(event))

    async def chat_typing(self, event):
        await self.send(text_data=json.dumps(event))

    @database_sync_to_async
    def save_message(self, content):
        receiver = User.objects.get(username=self.other_user)
        ChatMessage.objects.create(
            sender=self.scope['user'],
            receiver=receiver,
            message=content
        )

    @database_sync_to_async
    def set_online(self, status):
        try:
            obj, _ = UserStatus.objects.get_or_create(user=self.scope['user'])
            obj.is_online = status
            obj.last_seen = timezone.now()
            obj.save()
        except Exception:
            pass
