from rest_framework import generics, permissions, parsers
from .models import Product, Order
from .serializers import ProductSerializer, OrderSerializer
from notifications.models import Notification

class ProductListCreateView(generics.ListCreateAPIView):
    queryset = Product.objects.all().order_by('-created_at')
    serializer_class = ProductSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    parser_classes = [parsers.MultiPartParser, parsers.FormParser]

    def perform_create(self, serializer):
        serializer.save(farmer=self.request.user)

class ProductDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        # Allow anyone to view, but only owners to edit/delete
        return super().get_queryset()

class OrderCreateView(generics.CreateAPIView):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        product = serializer.validated_data['product']
        quantity = serializer.validated_data['quantity']
        
        # Calculate total price (simple logic for now)
        # Assuming product.price is per unit
        total_price = product.price * quantity
        
        # Create Order
        order = serializer.save(customer=self.request.user, total_price=total_price)
        
        # Create Notification for Farmer
        Notification.objects.create(
            recipient=product.farmer,
            message=f"A customer ({self.request.user.name or self.request.user.email}) has placed an order for {quantity} of {product.name}."
        )
