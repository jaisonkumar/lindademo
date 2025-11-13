from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.core.files.storage import default_storage
from django.core.files.base import ContentFile
from transformers import pipeline
import google.generativeai as genai
import json, traceback, os

# Configure Gemini
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.core.files.storage import default_storage
from django.core.files.base import ContentFile
from docx import Document
import google.generativeai as genai
import traceback, os


from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.core.files.storage import default_storage
from django.core.files.base import ContentFile
from docx import Document
import google.generativeai as genai
import traceback, os


from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.core.files.storage import default_storage
from django.core.files.base import ContentFile
from PyPDF2 import PdfReader
import google.generativeai as genai
import difflib, traceback, os

class PolicyComparatorView(APIView):
    permission_classes = [IsAuthenticated]

    def extract_pdf_text(self, file_path):
        """Extract text content from PDF pages."""
        try:
            reader = PdfReader(file_path)
            text = "\n".join([page.extract_text() or "" for page in reader.pages])
            return text.strip()
        except Exception as e:
            return f"⚠️ Error reading PDF: {e}"

    def post(self, request):
        try:
            file1 = request.FILES.get("file1")
            file2 = request.FILES.get("file2")
            if not (file1 and file2):
                return Response({"success": False, "error": "Please upload two PDF files."}, status=400)

            # Save uploaded PDFs temporarily
            path1 = default_storage.save(f"tmp/{file1.name}", ContentFile(file1.read()))
            path2 = default_storage.save(f"tmp/{file2.name}", ContentFile(file2.read()))
            file1_path = default_storage.path(path1)
            file2_path = default_storage.path(path2)

            # Validate extension
            if not file1_path.lower().endswith(".pdf") or not file2_path.lower().endswith(".pdf"):
                return Response({
                    "success": False,
                    "error": "Only PDF files are supported."
                }, status=400)

            # Extract text from PDFs
            text1 = self.extract_pdf_text(file1_path)
            text2 = self.extract_pdf_text(file2_path)

            if not text1 or not text2:
                return Response({
                    "success": False,
                    "error": "Could not extract readable text from one or both PDFs."
                })

            # If identical
            if text1.strip() == text2.strip():
                return Response({
                    "success": True,
                    "comparison": "✅ The two PDF documents are identical."
                })

            # Generate a simple raw diff for fallback
            raw_diff = "\n".join(
                difflib.unified_diff(
                    text1.splitlines(),
                    text2.splitlines(),
                    fromfile="File 1",
                    tofile="File 2",
                    lineterm=""
                )
            )

            # Use Gemini to summarize the diff in human language
            model = genai.GenerativeModel("models/gemini-2.0-flash")
            prompt = f"""
            Compare the following two PDF policy documents based on their extracted text.
            Summarize the differences, additions, and deletions clearly in bullet points.
            Keep tone analytical but concise.
            
            ---- FILE 1 ----
            {text1[:8000]}

            ---- FILE 2 ----
            {text2[:8000]}
            """

            response = model.generate_content(prompt)
            summary = response.text.strip() if response and response.text else None

            if not summary:
                summary = "⚙️ Auto-detected text differences:\n\n" + raw_diff[:2000]

            return Response({"success": True, "comparison": summary})

        except Exception as e:
            return Response({
                "success": False,
                "error": str(e),
                "trace": traceback.format_exc()
            })

# ----------------------------------------------------------
# 2️⃣ HUGGING FACE AI MODELS
# ----------------------------------------------------------
from transformers import pipeline

# Cache pipelines to avoid reloading
PIPELINES = {}

def get_pipeline(model_name):
    if model_name not in PIPELINES:
        PIPELINES[model_name] = pipeline(model_name)
    return PIPELINES[model_name]

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from transformers import pipeline


class HuggingFaceToolView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        task = request.data.get("task", "sentiment-analysis")
        text = request.data.get("text", "Hello world")

        try:
            # 🧠 Map frontend tasks to actual Hugging Face pipeline names/models
            task_map = {
                "sentiment-analysis": "sentiment-analysis",
                "translation_en_to_fr": "translation_en_to_fr",
                "text-generation": "text-generation",
                "summarization": "summarization",
                "zero-shot-classification": "zero-shot-classification",
            }

            if task not in task_map:
                return Response({"success": False, "error": f"Unknown task: {task}"})

            # Load pipeline based on the chosen task
            pipe = pipeline(task_map[task])

            # Handle tasks that require special parameters
            if task == "zero-shot-classification":
                candidate_labels = ["education", "finance", "health", "sports", "technology"]
                result = pipe(text, candidate_labels)
            else:
                result = pipe(text)

            return Response({"success": True, "task": task, "result": result})

        except Exception as e:
            return Response({"success": False, "error": str(e)})
