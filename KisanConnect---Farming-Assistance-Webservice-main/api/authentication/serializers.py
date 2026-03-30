from rest_framework import serializers
from djoser.serializers import UserCreateSerializer as BaseUserRegistrationSerializer
from .models import UserModel
        
class UserSerializer(BaseUserRegistrationSerializer):
    # New users should not be able to log in until KYC is verified.
    is_active = serializers.BooleanField(read_only=True)
    is_kyc = serializers.BooleanField(read_only=True)

    def create(self, validated_data):
        # djoser passes `password` inside validated_data; we handle hashing via manager.
        password = validated_data.pop("password")
        email = validated_data.pop("email")

        # Force KYC-gated activation.
        validated_data["is_active"] = False
        validated_data["is_kyc"] = False
        # Prevent privilege escalation at registration time.
        validated_data["is_staff"] = False
        validated_data["is_superuser"] = False

        return UserModel.objects.create_user(email=email, password=password, **validated_data)

    class Meta(BaseUserRegistrationSerializer.Meta):
        fields = ("id", "email", "role", "name", "is_active", "is_kyc", "password")


class SuperUserSerializer(BaseUserRegistrationSerializer):
    class Meta(BaseUserRegistrationSerializer.Meta):
        fields = (
            "id",
            "email",
            "role",
            "name",
            "password",
            "is_active",
            "is_kyc",
            "is_staff",
            "is_superuser",
        )
