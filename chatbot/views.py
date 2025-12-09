from rest_framework.decorators import api_view

from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator

from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework import status
from rest_framework.views import APIView

from .models import Chatbot, Conversation, Message
from .serializers import ChatbotSerializer, ConversationSerializer, MessageSerializer
from .services import generate_dummy_reply


class ChatbotListCreateView(generics.ListCreateAPIView):
    queryset = Chatbot.objects.all()
    serializer_class = ChatbotSerializer
    #permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class ConversationListCreateView(generics.ListCreateAPIView):
    queryset = Conversation.objects.all()
    serializer_class = ConversationSerializer
    #permission_classes = [permissions.IsAuthenticated]


class MessageListCreateView(generics.ListCreateAPIView):
    queryset = Message.objects.all()
    serializer_class = MessageSerializer
    #permission_classes = [permissions.IsAuthenticated]

    def create(self, request, *args, **kwargs):
        # 1) Save the user message
        user_serializer = self.get_serializer(data=request.data)
        user_serializer.is_valid(raise_exception=True)
        user_message = user_serializer.save()

        # 2) Only generate bot reply if role == 'user'
        if user_message.role == 'user':
            reply_text = generate_dummy_reply(user_message.content)
            Message.objects.create(
                conversation=user_message.conversation,
                role='bot',
                content=reply_text,
            )

        headers = self.get_success_headers(user_serializer.data)
        return Response(user_serializer.data, status=status.HTTP_201_CREATED, headers=headers)

@method_decorator(csrf_exempt, name='dispatch')
class MessageListCreateNoCSRFView(generics.ListCreateAPIView):
    queryset = Message.objects.all()
    serializer_class = MessageSerializer

    def create(self, request, *args, **kwargs):
        # 1) Save the user message
        user_serializer = self.get_serializer(data=request.data)
        user_serializer.is_valid(raise_exception=True)
        user_message = user_serializer.save()

        # 2) Only generate bot reply if role == 'user'
        if user_message.role == 'user':
            reply_text = generate_dummy_reply(user_message.content)
            Message.objects.create(
                conversation=user_message.conversation,
                role='bot',
                content=reply_text,
            )

        headers = self.get_success_headers(user_serializer.data)
        return Response(user_serializer.data, status=status.HTTP_201_CREATED, headers=headers)

class ConversationMessageListView(generics.ListAPIView):
    serializer_class = MessageSerializer
    #permission_classes = [permissions.IsAuthenticated]
    def get_queryset(self):
        conversation_id = self.kwargs.get('conversation_id')
        return Message.objects.filter(conversation_id=conversation_id).order_by('timestamp')

@api_view(['GET'])
def stats_view(request):
    data = {
        "total_chatbots": Chatbot.objects.count(),
        "total_conversations": Conversation.objects.count(),
        "total_messages": Message.objects.count(),
    }
    return Response(data)
