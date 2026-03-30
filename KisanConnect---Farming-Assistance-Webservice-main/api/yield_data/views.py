from django.shortcuts import render
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework import authentication, permissions
from django.contrib.auth.models import User
from .serializers import *
from .models import YieldData
import pickle, json, os
from tensorflow import keras
import numpy as np
from pathlib import Path
import sys, types
from tensorflow.keras.preprocessing.sequence import pad_sequences as tf_pad_sequences
from tensorflow.keras.preprocessing.text import Tokenizer as TFTokenizer

# Lazy-loaded cache for chatbot ML artifacts.
_CHAT_CACHE = None

# Compatibility shim for legacy pickled objects that reference
# `keras.preprocessing.text.Tokenizer` or `keras.preprocessing.sequence.pad_sequences`.
legacy_preprocessing = types.ModuleType("keras.preprocessing")
legacy_text = types.ModuleType("keras.preprocessing.text")
legacy_sequence = types.ModuleType("keras.preprocessing.sequence")
legacy_text.Tokenizer = TFTokenizer
legacy_sequence.pad_sequences = tf_pad_sequences
sys.modules.setdefault("keras.preprocessing", legacy_preprocessing)
sys.modules.setdefault("keras.preprocessing.text", legacy_text)
sys.modules.setdefault("keras.preprocessing.sequence", legacy_sequence)


class YieldView(APIView):
    authentication_classes = [authentication.TokenAuthentication]
    permission_classes = [permissions.IsAuthenticated]

    def post(self,request,format=None):
        try:
            request_data = request.data
            description = None if not request_data['description'] else request_data['description']
            if 'image' in request.FILES.keys():
                image = request.FILES['image']
                
                data = {}
                data['description'] = description
                data['image'] = image
                data['user'] = request.user.pk
                serializer = YieldSerializer(data=data)
                if serializer.is_valid():
                    serializer.save()
                    return Response(serializer.data, status=status.HTTP_201_CREATED)
                return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response(str(e), status=status.HTTP_400_BAD_REQUEST)

    def get(self,request,format=None):
        try:
            data = YieldData.objects.filter().order_by('id')
            serializer = GetYieldSerializer(instance=data, many=True, context={'request': request})
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(str(e), status=status.HTTP_400_BAD_REQUEST)
    
    def delete(self, request, format=None):
        try:
            yield_id = request.data.get('id') or request.query_params.get('id')
            if not yield_id:
                return Response("Yield ID is required", status=status.HTTP_400_BAD_REQUEST)
            
            try:
                yield_obj = YieldData.objects.get(id=yield_id)
            except YieldData.DoesNotExist:
                return Response("Yield not found", status=status.HTTP_404_NOT_FOUND)
            
            # Check if user owns the yield or is admin
            if yield_obj.user.id != request.user.id and not request.user.is_staff:
                return Response("You don't have permission to delete this yield", status=status.HTTP_403_FORBIDDEN)
            
            # Delete the image file if it exists
            if yield_obj.image:
                try:
                    yield_obj.image.delete(save=False)
                except Exception:
                    pass  # Continue even if image deletion fails
            
            yield_obj.delete()
            return Response("Yield deleted successfully", status=status.HTTP_200_OK)
        except Exception as e:
            return Response(str(e), status=status.HTTP_400_BAD_REQUEST)
        


class QueryView(APIView):
    authentication_classes = [authentication.TokenAuthentication]
    permission_classes = [permissions.IsAuthenticated]

    def post(self,request,format=None):
        try:
            request_data = request.data
            query = request_data['query'].strip()
            yield_id = request_data['yield_id']
            if len(query) <= 0:
                return Response("query field cannot be empty.", status=status.HTTP_400_BAD_REQUEST)  
            data = {}
            data['query'] = query
            data['yield_data'] = yield_id
            data['user'] = request.user.pk
            serializer = QuerySerializer(data=data)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response(str(e), status=status.HTTP_400_BAD_REQUEST)

    def get(self,request,format=None):
        try:
            id = request.GET.get('id')
            data = Query.objects.filter(yield_data=id).order_by('id')
            serializer = GetQuerySerializer(instance=data, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(str(e), status=status.HTTP_400_BAD_REQUEST)
        

def chat(inp):
    # Cache loaded ML artifacts to avoid re-loading the model every message.
    global _CHAT_CACHE
    if _CHAT_CACHE is None:
        _CHAT_CACHE = {}
        # Resolve project and data paths robustly
        yield_dir = Path(__file__).resolve().parent
        project_root = Path(__file__).resolve().parents[2]

        model_dir = project_root / "chat_model"
        intents_path = yield_dir / "intents.json"
        tokenizer_path = project_root / "tokenizer.pickle"
        label_encoder_path = project_root / "label_encoder.pickle"

        if not model_dir.exists():
            return False, "Chat model directory not found."
        if not intents_path.exists():
            return False, "intents.json not found."
        if not tokenizer_path.exists() or not label_encoder_path.exists():
            return False, "Tokenizer or label encoder not found."

        # Load model: support TF SavedModel directory via TFSMLayer for Keras 3
        try:
            if model_dir.is_dir():
                tfsml_layer = keras.layers.TFSMLayer(str(model_dir), call_endpoint="serving_default")

                # Wrap layer so we get a `predict`-like callable.
                def run_inference(x):
                    y = tfsml_layer(x)
                    if isinstance(y, dict):
                        y = next(iter(y.values()))
                    elif isinstance(y, (list, tuple)):
                        y = y[0]
                    return y

                _CHAT_CACHE["model"] = run_inference
            else:
                _CHAT_CACHE["model"] = keras.models.load_model(str(model_dir))
        except Exception as e:
            return False, f"Failed to load chat model: {str(e)}"

        with open(intents_path) as file:
            _CHAT_CACHE["intents_data"] = json.load(file)

        with open(tokenizer_path, "rb") as handle:
            _CHAT_CACHE["tokenizer"] = pickle.load(handle)

        with open(label_encoder_path, "rb") as enc:
            _CHAT_CACHE["label_encoder"] = pickle.load(enc)

        _CHAT_CACHE["max_len"] = 20

    yield_dir = Path(__file__).resolve().parent
    project_root = Path(__file__).resolve().parents[2]

    intents_data = _CHAT_CACHE["intents_data"]
    tokenizer = _CHAT_CACHE["tokenizer"]
    lbl_encoder = _CHAT_CACHE["label_encoder"]
    max_len = _CHAT_CACHE["max_len"]
    model = _CHAT_CACHE["model"]

    input_seq = tf_pad_sequences(
        tokenizer.texts_to_sequences([inp]), truncating='post', maxlen=max_len
    )
    # Call either the wrapped TFSMLayer or a Keras model's predict
    try:
        if callable(model) and not hasattr(model, 'predict'):
            result = model(input_seq)
        else:
            result = model.predict(input_seq)
    except Exception as e:
        return False, f"Model inference failed: {str(e)}"

    # Ensure numpy array
    try:
        if hasattr(result, 'numpy'):
            result = result.numpy()
    except Exception:
        pass
    tag = lbl_encoder.inverse_transform([np.argmax(result)])[0]
    for i in intents_data["intents"]:
        if i['tag'] == tag:
            response = str(np.random.choice(i['responses']))
            return True, response
    return False, None

class ChatBotView(APIView):
    authentication_classes = [authentication.TokenAuthentication]
    permission_classes = [permissions.IsAuthenticated]

    def post(self,request,format=None):
        try:
            request_data = request.data
            question_text = request_data["question"].strip()
            question = question_text.lower()
            if len(question) <= 0:
                return Response("Question can not be empty", status=status.HTTP_400_BAD_REQUEST)

            # Role-aware answering:
            # - Farmer: use ML intents first (crop/irrigation/diseases), fallback to app guidance.
            # - Customer: handle marketplace/order guidance, fallback to ML for general questions.
            role = getattr(request.user, "role", None)
            if request_data.get("role"):
                role = request_data.get("role")
            role = (role or "").lower()

            answer = None

            # Customer-focused help (keyword routing)
            if role == "customer":
                q = question
                if any(k in q for k in ["marketplace", "buy", "purchase", "shop", "products", "product"]):
                    answer = (
                        "To buy from farmers, open the Marketplace page, browse available products, "
                        "and place an order. When you place an order, the farmer receives a notification."
                    )
                elif any(k in q for k in ["order", "orders", "status", "tracking"]):
                    answer = (
                        "Order status is handled through the Marketplace workflow. "
                        "If you need help, ask the farmer via the app notifications after placing your order."
                    )
                elif any(k in q for k in ["price", "cost", "total price"]):
                    answer = (
                        "Prices shown are per unit for each product. Your total order price is calculated "
                        "based on quantity."
                    )

            # Farmer-focused help
            if answer is None and role == "farmer":
                # Prefer the trained agriculture intent model.
                is_valid, ml_answer = chat(question)
                if is_valid:
                    answer = ml_answer
                else:
                    answer = (
                        "For farming help, try Crop Recommendation or Fertilizer Recommendation in the app. "
                        "You can also ask about irrigation, diseases, or land."
                    )

            # Fallback for unknown role or unanswered keyword routing
            if answer is None:
                is_valid, ml_answer = chat(question)
                if is_valid:
                    answer = ml_answer
                else:
                    answer = (
                        "I didn't get your query. Try asking about crops, irrigation, diseases (farmer) "
                        "or marketplace and orders (customer)."
                    )

            qna_data = {}
            qna_data["query"] = question
            qna_data["answer"] = answer
            qna_data["user"] = request.user.pk
            qna_data = ChatBotSerializer(data=qna_data)
            if qna_data.is_valid():
                qna_data.save()
                return Response(qna_data.data, status=status.HTTP_201_CREATED)
            return Response(qna_data.errors, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response(str(e), status=status.HTTP_400_BAD_REQUEST)

    def get(self,request,format=None):
        try:
            data = ChatBot.objects.filter(user_id=request.user.pk).order_by('id')
            serializer = GetChatBotSerializer(instance=data, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Exception as e:
            print(e)
            return Response("sorry you don't have access", status=status.HTTP_400_BAD_REQUEST)
