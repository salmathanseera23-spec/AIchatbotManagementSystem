from django.contrib import admin
from .models import Chatbot, Conversation, Message

@admin.register(Chatbot)
class ChatbotAdmin(admin.ModelAdmin):
    list_display = ['name', 'user', 'created_at']

@admin.register(Conversation)
class ConversationAdmin(admin.ModelAdmin):
    list_display = ['id', 'chatbot', 'started_at']

@admin.register(Message)
class MessageAdmin(admin.ModelAdmin):
    list_display = ['conversation', 'role', 'timestamp']
