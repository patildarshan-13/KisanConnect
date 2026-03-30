from rest_framework import serializers
from .models import Product, Order

class ProductSerializer(serializers.ModelSerializer):
    farmer_name = serializers.ReadOnlyField(source='farmer.name')

    class Meta:
        model = Product
        fields = ['id', 'farmer', 'farmer_name', 'name', 'quantity', 'price', 'location', 'image', 'description', 'created_at']
        read_only_fields = ['farmer', 'created_at']

class OrderSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = ['id', 'product', 'quantity', 'total_price', 'created_at']
        read_only_fields = ['total_price', 'created_at']
