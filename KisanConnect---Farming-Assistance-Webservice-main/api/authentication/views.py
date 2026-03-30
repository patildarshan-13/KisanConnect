from django.shortcuts import render
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework import permissions
from rest_framework import parsers
from django.conf import settings
from .serializers import *
from .models import *
from .face_kyc import capture
import os
from pathlib import Path
import uuid


def passwd_lookup(value):
    min_length = 8
    errors = []
    is_valid = []
    if len(value) < min_length:
        errors.append(('Password must be at least {0} characters long.').format(min_length))
        is_valid.append(True)
    if not any(char.isdigit() for char in value):
        errors.append('Password must contain at least 1 digit.')
        is_valid.append(True)
    if not any(char.isalpha() for char in value):
        errors.append('Password must contain at least 1 letter.')
        is_valid.append(True)

    if any(is_valid):
        return True, errors
    return False, None

class UserView(APIView):
    permission_classes = [permissions.AllowAny]
    # Support JSON (id-based) and multipart uploads (webm file).
    parser_classes = [parsers.MultiPartParser, parsers.FormParser, parsers.JSONParser]

    def post(self,request,format=None):
        try:
            email = request.data.get('email', '').strip()
            name = request.data.get('name', '').strip()
            role = request.data.get('role')
            if isinstance(role, dict):
                role = role.get('key')
            passwd = request.data.get('password', '').strip()
                
            if len(email) <= 0:
                return Response('Email should not be empty.', status=status.HTTP_400_BAD_REQUEST)
            if len(passwd) <= 0:
                return Response('Password should not be empty.', status=status.HTTP_400_BAD_REQUEST)
            if UserModel.objects.filter(email = email).exists():
                return Response(f'{email} already exist, please try with different email address.', status=status.HTTP_400_BAD_REQUEST)
            
            has_error, errors = passwd_lookup(passwd)
            if has_error:
                return Response(errors, status=status.HTTP_400_BAD_REQUEST)
            
            user_data = {}
            user_data['email'] = email
            user_data['name'] = name
            user_data['role'] = role
            user_data['password']  = passwd
                
            user_serializer = UserSerializer(data=user_data)
            if user_serializer.is_valid():
                user_serializer.save()                
                return Response((user_serializer.data), status=status.HTTP_201_CREATED)
            return Response(user_serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response(str(e), status=status.HTTP_400_BAD_REQUEST)
        

    def get(self,request,format=None):
        try:
            user = UserModel.objects.filter(id=request.auth.user.pk).order_by('id')
            serializer = UserSerializer(instance=user, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(str(e), status=status.HTTP_400_BAD_REQUEST)
        

    def put(self,request,format=None):
        try:
            request_data = request.data
            user_id = request_data.get('id')
            if not user_id:
                return Response("Missing 'id' in request data.", status=status.HTTP_400_BAD_REQUEST)

            # Option A (new): accept uploaded video file from the frontend.
            uploaded_file = request.FILES.get('file')
            if uploaded_file:
                kyc_dir = Path(settings.MEDIA_ROOT) / "kyc" / f"user_{user_id}"
                kyc_dir.mkdir(parents=True, exist_ok=True)
                saved_path = kyc_dir / f"{uuid.uuid4().hex}_{uploaded_file.name}"

                with open(saved_path, "wb") as out:
                    for chunk in uploaded_file.chunks():
                        out.write(chunk)

                is_valid, msg = capture(str(saved_path))

                if is_valid:
                    user = UserModel.objects.get(id=user_id)
                    user.is_kyc = True
                    user.is_active = True
                    user.save()
                    return Response(
                        {"message": "KYC has been done!", "is_kyc": user.is_kyc, "is_active": user.is_active},
                        status=status.HTTP_200_OK,
                    )

                return Response(msg, status=status.HTTP_400_BAD_REQUEST)

            # Option B (legacy): accept filename and read from server user's Downloads folder.
            if 'file' not in request_data.keys():
                return Response("Invalid Filename or missing uploaded file.", status=status.HTTP_400_BAD_REQUEST)
            _file_ = request_data['file']

            path = str(Path.home() / 'Downloads')
            if not os.path.isdir(path):
                return Response("Downloads folder not found on server.", status=status.HTTP_400_BAD_REQUEST)

            text_files = [f for f in os.listdir(path) if f.endswith('.webm')]
            if _file_ in text_files:
                file_path = os.path.join(path, _file_)
                is_valid, msg = capture(file_path)
                if is_valid:
                    user = UserModel.objects.get(id=user_id)
                    user.is_kyc = True
                    user.is_active = True
                    user.save()
                    return Response("KYC has been done!", status=status.HTTP_200_OK)
                return Response(msg, status=status.HTTP_400_BAD_REQUEST)

            return Response("KYC Failed! File not found or invalid.", status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response(str(e), status=status.HTTP_400_BAD_REQUEST)
        
    
    def delete(self,request,format=None):
        try:
            user = UserModel.objects.get(id=request.auth.user.pk)
            if not user.is_admin:
                return Response("Only Admin have access this", status=status.HTTP_400_BAD_REQUEST)
            request_data = request.data
            user_id = request_data['id']
            user = UserModel.objects.get(id=user_id)
            user.delete()
            return Response("Successfully deleted!", status=status.HTTP_200_OK)
        except Exception as e:
            return Response(str(e), status=status.HTTP_400_BAD_REQUEST)