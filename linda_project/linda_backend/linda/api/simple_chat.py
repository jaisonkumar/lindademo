from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from google import genai
import os

# Initialize Gemini client (securely via env variable if possible)
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))


class SimpleChatView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        question = request.data.get("question", "").strip()
        if not question:
            return Response({"error": "Question is required"}, status=400)

        try:
            # Build prompt
            prompt = f"You are a helpful assistant.\nUser: {question}\nAssistant:"

            # ✅ Direct call using latest API
            response = client.models.generate_content(
                model="models/gemini-2.0-flash",
                contents=prompt
            )

            # ✅ Extract model's text reply
            answer = getattr(response, "text", "").strip() or "Sorry, I couldn’t generate a response."

            return Response({"answer": answer})

        except Exception as e:
            return Response({"error": str(e)}, status=500)
