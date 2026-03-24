from django.urls import re_path
from . import Consumers
from .Consumers import PrivateChatConsumer


websocket_urlpatterns = [
    re_path(r'ws/chat/(?P<username>\w+)/$', Consumers.ChatConsumer.as_asgi()),
    
]


websocket_urlpatterns = [
    re_path(r'ws/chat/(?P<username>\w+)/$', PrivateChatConsumer.as_asgi()),
]

