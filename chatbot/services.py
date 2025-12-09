def generate_dummy_reply(user_message: str) -> str:
    """
    Temporary rule-based reply that simulates an AI assistant.
    """
    text = (user_message or "").lower()

    if "help" in text or "support" in text:
        return "Sure, I’m here to help. Please share more details about your issue."
    if "order" in text:
        return "You can track your order in the Orders section. If you tell me your order ID, I can guide you further."
    if "hello" in text or "hi" in text:
        return "Hello! I’m your virtual assistant from the AI Chatbot Management System. How can I assist you today?"
    if "bye" in text or "thank" in text:
        return "Thank you for using this chatbot. Have a great day!"

    return "I have received your message. In a full version, an AI model like GPT would generate a detailed response."
