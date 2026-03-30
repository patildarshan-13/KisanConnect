from django.db import models
from authentication.models import UserModel

class Product(models.Model):
    farmer = models.ForeignKey(UserModel, on_delete=models.CASCADE, related_name='products')
    name = models.CharField(max_length=255)
    quantity = models.CharField(max_length=100, help_text="e.g., 50 kg")
    price = models.DecimalField(max_digits=10, decimal_places=2, help_text="Price per unit")
    location = models.CharField(max_length=255)
    image = models.ImageField(upload_to='products/', null=True, blank=True)
    description = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.farmer.name}"

class Order(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='orders')
    customer = models.ForeignKey(UserModel, on_delete=models.CASCADE, related_name='orders')
    quantity = models.PositiveIntegerField()
    total_price = models.DecimalField(max_digits=10, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Order: {self.product.name} by {self.customer.email}"

