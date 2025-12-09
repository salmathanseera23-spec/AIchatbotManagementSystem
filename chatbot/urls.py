from .views import stats_view

from django.urls import path
from .views import (
    ChatbotListCreateView,
    ConversationListCreateView,
    MessageListCreateView,
    ConversationMessageListView,
    MessageListCreateNoCSRFView,
)

urlpatterns = [
    path('chatbots/', ChatbotListCreateView.as_view(), name='chatbot-list-create'),
    path('conversations/', ConversationListCreateView.as_view(), name='conversation-list-create'),
    path('messages/', MessageListCreateView.as_view(), name='message-list-create'),
    path('messages_no_csrf/', MessageListCreateNoCSRFView.as_view(), name='message-list-no-csrf'),
    path('conversations/<int:conversation_id>/messages/', ConversationMessageListView.as_view(),
         name='conversation-messages'),
    path('stats/', stats_view, name='stats'),

]
