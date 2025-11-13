from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework import generics, serializers
from django.contrib.auth import get_user_model
from sklearn.impute import SimpleImputer
import pandas as pd
from django.shortcuts import get_object_or_404
import numpy as np

import ast
import json
import os
import google.generativeai as genai
from sklearn.preprocessing import OneHotEncoder, LabelEncoder, StandardScaler
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score, roc_auc_score
)

from linda.logs.models import QueryLog
from linda.users.models import User


# ------------------------------------------------
# 🔹 Load Datasets (from CSV, like Streamlit version)
# ------------------------------------------------


import os
import pandas as pd

import os
genai.configure(api_key=os.getenv("OPENAI_API_KEY"))

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")

import os


MEDIA_ROOT = os.path.join(BASE_DIR, 'media')
MEDIA_URL = '/media/'


LIFE_PATH = os.path.join(DATA_DIR, "life.csv")
MOTOR_PATH = os.path.join(DATA_DIR, "LINDA_ Motors - motor_insurance_dataset.csv")

print("📁 LIFE CSV Path:", LIFE_PATH)
print("📁 MOTOR CSV Path:", MOTOR_PATH)

try:
    df_life = pd.read_csv(LIFE_PATH)
    print(f"✅ LIFE dataset loaded: {df_life.shape}")
except Exception as e:
    print(f"⚠️ LIFE dataset load failed: {e}")
    df_life = pd.DataFrame()

try:
    df_motor = pd.read_csv(MOTOR_PATH)
    print(f"✅ MOTOR dataset loaded: {df_motor.shape}")
except Exception as e:
    print(f"⚠️ MOTOR dataset load failed: {e}")
    df_motor = pd.DataFrame()



BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")

LIFE_PATH = os.path.join(DATA_DIR, "life.csv")
MOTOR_PATH = os.path.join(DATA_DIR, "LINDA_ Motors - motor_insurance_dataset.csv")
try:
    df_life = pd.read_csv(LIFE_PATH)
except Exception as e:
    df_life = pd.DataFrame()
    print("⚠️ Could not load life dataset:", e)

try:
    df_motor = pd.read_csv(MOTOR_PATH)
except Exception as e:
    df_motor = pd.DataFrame()
    print("⚠️ Could not load motor dataset:", e)


# ------------------------------------------------
# 🔹 Core AI/ML Functions (same as linda_motor.py)
# ------------------------------------------------

from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler, LabelEncoder
from sklearn.impute import SimpleImputer
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score


import openai
import requests

# 🔹 Gemini (existing)
# ------------------------------------------------
# 🔹 Chat AI Agent Functions (for general chat)
# ------------------------------------------------

def chat_gemini(message):
    try:
        import google.generativeai as genai
        genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
        model = genai.GenerativeModel("models/gemini-2.0-flash")
        response = model.generate_content(message)
        return response.text.strip() if response and response.text else "No response."
    except Exception as e:
        print("❌ Gemini Chat Error:", e)
        return "Error from Gemini: " + str(e)


def chat_chatgpt(message):
    try:
        client = openai.OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are Linda, a friendly conversational AI assistant."},
                {"role": "user", "content": message},
            ],
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        print("❌ ChatGPT Chat Error:", e)
        return "Error from ChatGPT: " + str(e)


def chat_openrouter(message):
    try:
        headers = {
            "Authorization": f"Bearer {os.getenv('OPENROUTER_API_KEY')}",
            "Content-Type": "application/json",
        }
        data = {
            "model": "openai/gpt-3.5-turbo",
            "messages": [
                {"role": "system", "content": "You are Linda, a friendly conversational AI assistant."},
                {"role": "user", "content": message},
            ],
        }
        response = requests.post("https://openrouter.ai/api/v1/chat/completions", headers=headers, json=data)
        result = response.json()
        return result["choices"][0]["message"]["content"].strip()
    except Exception as e:
        print("❌ OpenRouter Chat Error:", e)
        return "Error from OpenRouter: " + str(e)

    try:
        headers = {
            "Authorization": "Bearer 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",
            "Content-Type": "application/json",
        }
        data = {
            "model": "openai/gpt-3.5-turbo",
            "messages": [
                {"role": "system", "content": "You are a pandas assistant."},
                {"role": "user", "content": f"""
                The dataframe has these columns: {list(df.columns)}.
                Translate the user question into a valid single-line Pandas expression using 'df'.
                Output only the code, no explanation.
                Question: {question}
                """},
            ],
        }

        response = requests.post("https://openrouter.ai/api/v1/chat/completions", headers=headers, json=data)
        result = response.json()
        content = result["choices"][0]["message"]["content"]
        content = content.replace("```python", "").replace("```", "").strip()
        return content
    except Exception as e:
        print("❌ OpenRouter Error:", e)
        return "df.head()"


def train_recommender(df, target_col):
    if target_col not in df.columns or df.empty:
        return {"success": False, "error": "Invalid dataset or target column"}

    # Drop rows with missing target
    df = df.dropna(subset=[target_col])
    print(f"Distinct classes present before encoding: {df[target_col].unique()}")
    if df.empty:
        return {"success": False, "error": "No data after removing missing target"}

    X = df.drop(columns=[target_col])
    y = df[target_col]

    # Identify categorical and numeric columns
    categorical_cols = X.select_dtypes(include=['object', 'category']).columns.tolist()
    numeric_cols = X.select_dtypes(include=['number']).columns.tolist()

    # Preprocessing pipelines
    numeric_transformer = Pipeline(steps=[
        ('imputer', SimpleImputer(strategy='mean')),
        ('scaler', StandardScaler())
    ])

    categorical_transformer = Pipeline(steps=[
        ('imputer', SimpleImputer(strategy='most_frequent')),
        ('onehot', OneHotEncoder(handle_unknown='ignore'))
    ])

    preprocessor = ColumnTransformer(
        transformers=[
            ('num', numeric_transformer, numeric_cols),
            ('cat', categorical_transformer, categorical_cols),
        ])

    model = RandomForestClassifier(n_estimators=100, random_state=42)

    pipeline = Pipeline(steps=[
        ('preprocessor', preprocessor),
        ('classifier', model)
    ])

    # Encode target labels
    le = LabelEncoder()
    y_enc = le.fit_transform(y)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y_enc, test_size=0.2, random_state=42, stratify=y_enc if len(np.unique(y_enc))>1 else None
    )

    pipeline.fit(X_train, y_train)

    y_pred = pipeline.predict(X_test)

    metrics = {
        'accuracy': accuracy_score(y_test, y_pred),
        'precision': precision_score(y_test, y_pred, average='weighted', zero_division=0),
        'recall': recall_score(y_test, y_pred, average='weighted', zero_division=0),
        'f1': f1_score(y_test, y_pred, average='weighted', zero_division=0),
        'n_features': X.shape[1],
        'n_samples': len(df)
    }

    return {
        'success': True,
        'metrics': metrics,
        'pipeline': pipeline,
        'le': le
    }

# ------------------------------------------------
# 🔹 Get Columns from Uploaded CSV
# ------------------------------------------------
class GetColumnsView(APIView):
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        try:
            uploaded_file = request.FILES.get("file")
            if not uploaded_file:
                return Response({"success": False, "error": "No file uploaded."})

            # Save temporarily
            file_path = default_storage.save(f"tmp/{uploaded_file.name}", ContentFile(uploaded_file.read()))
            full_path = default_storage.path(file_path)
            user = request.user
            if not user.is_superuser and not user.is_premium:
                if user.upload_count >= 5:
                    return Response({
                        "success": False,
                        "error": "Upload limit reached (5). Upgrade to premium for unlimited uploads."
                    })
                user.upload_count += 1
                user.save()
            # Load CSV and get columns
            df = pd.read_csv(full_path)
            columns = df.columns.tolist()

            return Response({"success": True, "columns": columns})

        except Exception as e:
            import traceback
            return Response({
                "success": False,
                "error": f"Could not read CSV: {e}",
                "trace": traceback.format_exc()
            })


def prepare_input(user_input, df, target_col, pipeline):
    # Convert user input dict to DataFrame
    input_df = pd.DataFrame([user_input])
    expected_cols = df.drop(columns=[target_col]).columns

    # Add missing columns with default/mode values
    for col in expected_cols:
        if col not in input_df.columns:
            if df[col].dtype == 'object' or isinstance(df[col].dtype, pd.CategoricalDtype):
                input_df[col] = df[col].mode().iloc[0]
            else:
                input_df[col] = df[col].mean()

    # Reorder columns to match training dataset
    input_df = input_df[expected_cols]

    # Return preprocessed input using pipeline preprocessor
    # Extract the preprocessor from pipeline
    preprocessor = pipeline.named_steps['preprocessor']
    try:
        input_preprocessed = preprocessor.transform(input_df)
    except Exception as e:
        # If transform fails (e.g. unseen categories), fallback to raw input_df
        input_preprocessed = input_df

    return input_preprocessed


def ask_ai(question, df):
    genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
    model = genai.GenerativeModel("models/gemini-2.0-flash")

    prompt = f"""
    You are a pandas assistant.
    The dataframe has these columns: {list(df.columns)}.
    Translate the user question into a valid single-line Pandas expression
    using 'df'. Be case-insensitive with column names.
    Only output the code, no explanation.
    Question: {question}
    """

    response = model.generate_content(prompt)
    code = response.text.strip()

    if code.startswith("```"):
        code = code.strip("`")
    code_lines = [line.strip() for line in code.splitlines() if line.strip() and not line.startswith("#")]
    valid_code = ""
    for line in code_lines:
        if line.lower() not in ["python", "pandas", "code"]:
            valid_code = line
            break
    return valid_code


def fix_column_names(df, code):
    mapping = {col.lower(): col for col in df.columns}
    for low, real in mapping.items():
        code = code.replace(f"['{low}']", f"['{real}']")
        code = code.replace(f'["{low}"]', f'["{real}"]')
    return code


def train_recommender(df, target_col):
    try:
        if target_col not in df.columns:
            return {"error": f"Target column '{target_col}' not found in dataset."}
        if df.empty:
            return {"error": "Dataset is empty."}

        X = df.drop(columns=[target_col])
        y = df[target_col]

        # --- Handle categorical columns ---
        label_encoders = {}
        for col in X.columns:
            if X[col].dtype == "object" or isinstance(X[col].dtype, pd.CategoricalDtype):
                X[col] = X[col].astype(str).fillna("missing")
                le = LabelEncoder()
                X[col] = le.fit_transform(X[col])
                label_encoders[col] = le
            else:
                X[col] = X[col].fillna(X[col].mean())

        # --- Handle target encoding if categorical ---
        target_encoder = None
        if y.dtype == "object" or isinstance(y.dtype, pd.CategoricalDtype):
            target_encoder = LabelEncoder()
            y = target_encoder.fit_transform(y.astype(str))

        # --- Train/test split ---
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42
        )

        # --- Train model ---
        model = RandomForestClassifier(random_state=42)
        model.fit(X_train, y_train)

        acc = model.score(X_test, y_test)

        return {
            "success": True,
            "metrics": {
                "accuracy": round(acc, 3),
                "n_features": X.shape[1],
                "n_samples": len(df),
            },
            "pipeline": {
                "model": model,
                "columns": list(X.columns),
                "encoders": label_encoders,
            },
            "target_encoder": target_encoder,
        }

    except Exception as e:
        return {"success": False, "error": f"Model failed: {str(e)}"}

# ------------------------------------------------
# 🔹 Query Endpoint (using local CSV dataset)
# ------------------------------------------------
from django.core.files.storage import default_storage
from django.core.files.base import ContentFile

class QueryView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user

        # 🔸 Limit for free users
        if not user.is_superuser and not user.is_premium:
            if user.query_count >= 5:
                return Response({
                    "success": False,
                    "error": "Query limit reached (5). Upgrade to premium for unlimited access."
                })
            user.query_count += 1
            user.save()

        question = request.data.get("question", "")
        dataset_type = request.data.get("dataset", "motor")
        agent = request.data.get("agent", "Gemini")
        uploaded_file = request.FILES.get("file")

        # 🔸 Choose dataset
        if dataset_type == "life":
            df = df_life
        elif dataset_type == "motor":
            df = df_motor
        elif dataset_type == "custom" and uploaded_file:
            file_path = default_storage.save(f"tmp/{uploaded_file.name}", ContentFile(uploaded_file.read()))
            df = pd.read_csv(default_storage.path(file_path))
        else:
            return Response({"success": False, "error": "Invalid dataset type or missing file."})

        if df.empty:
            return Response({"success": False, "error": "Selected dataset is empty or not loaded."})

        try:
            # 🔹 Route agent for conversation
            print(f"🧠 Chat Agent Used: {agent}")
            if agent == "ChatGPT":
                reply = chat_chatgpt(question)
            elif agent == "OpenRouter":
                reply = chat_openrouter(question)
            else:
                reply = chat_gemini(question)

            # 🔹 Try interpreting as pandas query
            code = ask_ai(question, df)
            code_fixed = fix_column_names(df, code)
            exec_env = {"df": df, "pd": pd, "np": np}

            try:
                result = eval(code_fixed, exec_env)
                if isinstance(result, (pd.DataFrame, pd.Series)):
                    rows = json.loads(result.head(30).to_json(orient="records"))
                else:
                    rows = [{"result": str(result)}]
            except Exception as eval_err:
                rows = [{"error": str(eval_err)}]

            # 🔹 Save query log
            QueryLog.objects.create(user=user, query=question, result=json.dumps(rows))

            return Response({
                "success": True,
                "answer": reply,
                "dataset": dataset_type,
                "code": code_fixed,
                "rows": rows
            })

        except Exception as e:
            import traceback
            return Response({
                "success": False,
                "error": f"Internal error: {str(e)}",
                "trace": traceback.format_exc(),
            })

# ------------------------------------------------
# 🔹 Chat Endpoint (Multi-Agent Support)
# ------------------------------------------------
class ChatView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            user = request.user
            message = request.data.get("question", "")
            agent = request.data.get("agent", "Gemini")  # default Gemini

            if not message:
                return Response({"success": False, "error": "No input message provided."}, status=400)

            # 🔹 Enforce Free User Limit
            if not user.is_superuser and not user.is_premium:
                if user.chat_count >= 5:
                    return Response({
                        "success": False,
                        "error": "Chat limit reached (5). Upgrade to premium for unlimited access."
                    })
                user.chat_count += 1
                user.save()

            # 🔹 Route based on agent
            print(f"🧠 Chat Agent Used: {agent}")
            # 🔹 Route based on agent
            print(f"🧠 Chat Agent Used: {agent}")
            if agent == "ChatGPT":
                reply = chat_chatgpt(message)
            elif agent == "OpenRouter":
                reply = chat_openrouter(message)
            else:
                reply = chat_gemini(message)


            return Response({"success": True, "response": reply})

        except Exception as e:
            print("❌ ChatView Error:", e)
            return Response({"success": False, "error": str(e)})

# ------------------------------------------------
# 🔹 Recommender Endpoint (local dataset)
# ------------------------------------------------
import pandas as pd
import numpy as np
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.core.files.storage import default_storage
from django.core.files.base import ContentFile
import traceback

class RecommendView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            debug_info = {}  # 🧩 Collect debug info for response

            target_col = request.data.get("target_col", "")
            dataset_type = request.data.get("dataset", "motor")
            uploaded_file = request.FILES.get("file")

            debug_info["target_col"] = target_col
            debug_info["dataset_type"] = dataset_type


                        # --------------------------
            # 🔹 Enforce Premium Limits
            # --------------------------
            user = request.user
            if not user.is_superuser and not user.is_premium:
                if user.model_count >= 5:
                    return Response({
                        "success": False,
                        "error": "Model limit reached (5). Upgrade to premium for unlimited access."
                    })
                user.model_count += 1
                user.save()


            # --- Select dataset ---
            if dataset_type == "life":
                df = df_life
            elif dataset_type == "motor":
                df = df_motor
            elif dataset_type == "custom":
                if not uploaded_file:
                    return Response({"success": False, "error": "No file uploaded for custom dataset."})

                file_path = default_storage.save(f"tmp/{uploaded_file.name}", ContentFile(uploaded_file.read()))
                full_path = default_storage.path(file_path)
                try:
                    df = pd.read_csv(full_path)
                except Exception as e:
                    return Response({
                        "success": False,
                        "error": f"Could not read uploaded file: {e}",
                        "trace": traceback.format_exc()
                    })

                if target_col not in df.columns:
                    return Response({
                        "success": False,
                        "error": f"Target column '{target_col}' not found in uploaded file."
                    })


            debug_info["df_shape"] = df.shape
            debug_info["df_columns"] = list(df.columns)

            # --- Train recommender ---
            recomm = train_recommender(df, target_col)
            debug_info["train_recommender_output"] = str(recomm)[:500]

            if not recomm or not recomm.get("success", False):
                return Response({
                    "success": False,
                    "error": recomm.get("error", "Training failed."),
                    "debug": debug_info
                })

            metrics = recomm.get("metrics", {})
            pipeline_obj = recomm.get("pipeline")
            le = recomm.get("le", None)

            # --- Sample for prediction ---
            sample_json = request.data.get("sample", None)
            if sample_json:
                input_df = pd.read_json(sample_json)
            else:
                input_df = df.sample(1).drop(columns=[target_col])

            debug_info["input_df_before"] = input_df.to_dict(orient="records")

            # --- Prediction block ---
            probs = None
            pred_label = "undefined"

            if pipeline_obj is None:
                return Response({"success": False, "error": "Model pipeline not returned.", "debug": debug_info})

            if isinstance(pipeline_obj, dict):
                model = pipeline_obj.get("model")
                imputer = pipeline_obj.get("imputer", None)
                columns = pipeline_obj.get("columns", [])
                encoders = pipeline_obj.get("encoders", {})

                if columns:
                    for c in columns:
                        if c not in input_df.columns:
                            input_df[c] = 0
                    input_df = input_df[columns]

                for col, le_enc in encoders.items():
                    if col in input_df.columns:
                        input_df[col] = input_df[col].astype(str)
                        input_df[col] = input_df[col].map(
                            lambda x: le_enc.transform([x])[0] if x in le_enc.classes_ else -1
                        )

                input_df = input_df.apply(pd.to_numeric, errors="coerce").fillna(0)

                if imputer is not None:
                    try:
                        input_df = pd.DataFrame(imputer.transform(input_df), columns=columns or input_df.columns)
                    except Exception as e:
                        debug_info["imputer_error"] = str(e)

                debug_info["input_df_after"] = input_df.to_dict(orient="records")

                try:
                    probs = model.predict_proba(input_df)
                except Exception as e:
                    debug_info["predict_error"] = str(e)
                    debug_info["trace"] = traceback.format_exc()

            else:
                # sklearn Pipeline case
                try:
                    probs = pipeline_obj.predict_proba(input_df)
                except Exception as e:
                    debug_info["predict_error"] = str(e)
                    debug_info["trace"] = traceback.format_exc()

            # --- Decode prediction ---
            # --- Decode prediction ---
            if probs is not None:
                try:
                    pred_idx = int(np.argmax(probs, axis=1)[0])

                    # Try decoding label from the target encoder first
                    target_encoder = recomm.get("target_encoder", None)
                    if target_encoder is not None:
                        pred_label = target_encoder.inverse_transform([pred_idx])[0]
                    elif le is not None:
                        pred_label = le.inverse_transform([pred_idx])[0]
                    else:
                        pred_label = str(pred_idx)

                except Exception as e:
                    debug_info["decode_error"] = str(e)
                    pred_label = str(pred_idx)


            # --- Return final output ---
            # --- Final safe probability formatting ---
            import math


            import math

            def sanitize_json(obj):
                """Recursively sanitize NaN, inf, and other non-JSON-compliant values."""
                if isinstance(obj, dict):
                    return {k: sanitize_json(v) for k, v in obj.items()}
                elif isinstance(obj, list):
                    return [sanitize_json(x) for x in obj]
                elif isinstance(obj, float):
                    if math.isnan(obj) or math.isinf(obj):
                        return 0.0
                    return float(obj)
                else:
                    return obj


            # Convert probs safely
            if probs is not None:
                probs = np.nan_to_num(probs, nan=0.0, posinf=0.0, neginf=0.0)

                if le is not None:
                    class_labels = list(le.classes_)
                else:
                    class_labels = [str(i) for i in range(probs.shape[1])]

                # Format probabilities nicely with percentages
                prob_percentages = []
                for row in probs:
                    safe_row = {}
                    for cls, p in zip(class_labels, row):
                        safe_row[cls] = round(float(p) * 100, 2) if not math.isnan(p) else 0.0
                    prob_percentages.append(safe_row)
            else:
                class_labels = []
                prob_percentages = []

            # --- Safe response return ---
            result_data = {
                "success": True,
                "metrics": metrics,
                "predicted_label": pred_label if pred_label is not None else "undefined",
                "probabilities": prob_percentages,
                "class_labels": class_labels,
                "debug": debug_info,
            }

            # 🧹 Sanitize JSON for NaN/Inf
            result_data = sanitize_json(result_data)

            return Response(result_data)




        except Exception as e:
            return Response({
                "success": False,
                "error": f"Model failed: {str(e)}",
                "trace": traceback.format_exc(),
            })

            # --------------------------
            # 🔹 Return response
            # --------------------------
            return Response({
                "success": True,
                "metrics": metrics,
                "predicted_label": pred_label,
                "probabilities": probs.tolist(),
                "prob_percent": prob_percent,
            })

        except Exception as e:
            return Response({"success": False, "error": f"Model failed: {str(e)}"})


# ------------------------------------------------
# 🔹 Admin APIs
# ------------------------------------------------
class QueryLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = QueryLog
        fields = ["id", "user", "query", "result", "timestamp"]

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = get_user_model()
        fields = [
            "id",
            "username",
            "is_superuser",
            "is_premium",
            "premium_requested",
            "upload_count",
            "query_count",
            "model_count",
            "chat_count", 
        ]


# ------------------------------------------------
# 🔹 Admin User Management APIs
# ------------------------------------------------
from rest_framework.decorators import api_view, permission_classes

@api_view(["POST"])
@permission_classes([IsAdminUser])
def create_user(request):
    username = request.data.get("username")
    password = request.data.get("password")
    role = request.data.get("role", "user")  # user/premium/admin

    if not username or not password:
        return Response({"error": "Username and password required"}, status=400)
    if User.objects.filter(username=username).exists():
        return Response({"error": "Username already exists"}, status=400)

    user = User.objects.create_user(username=username, password=password)
    if role == "admin":
        user.is_superuser = True
    elif role == "premium":
        user.is_premium = True
    user.save()

    return Response({"success": f"User '{username}' created as {role}."})


@api_view(["DELETE"])
@permission_classes([IsAdminUser])
def delete_user(request, user_id):
    try:
        user = User.objects.get(id=user_id)
        if user.is_superuser:
            return Response({"error": "Cannot delete admin user"}, status=403)
        user.delete()
        return Response({"success": "User deleted successfully."})
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=404)


@api_view(["POST"])
@permission_classes([IsAdminUser])
def toggle_premium(request, user_id):
    try:
        user = User.objects.get(id=user_id)
        user.is_premium = not user.is_premium
        user.premium_requested = False  # reset request flag
        user.save()
        return Response({
            "success": f"{user.username} premium status set to {user.is_premium}"
        })
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=404)

@api_view(['POST'])
@permission_classes([IsAdminUser])
def deny_premium_request(request, user_id):
    user = get_object_or_404(get_user_model(), id=user_id)
    user.premium_requested = False
    user.save()
    return Response({"success": True, "message": "Premium request denied."})



@api_view(["POST"])
@permission_classes([IsAuthenticated])
def request_premium(request):
    user = request.user
    if user.is_premium:
        return Response({"error": "You are already a premium user."}, status=400)
    user.premium_requested = True
    user.save()
    return Response({"success": "Premium request submitted."})


class QueryLogListAPI(generics.ListAPIView):
    queryset = QueryLog.objects.all().order_by("-timestamp")
    serializer_class = QueryLogSerializer
    permission_classes = [IsAdminUser]

class UserListAPI(generics.ListAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAdminUser]
