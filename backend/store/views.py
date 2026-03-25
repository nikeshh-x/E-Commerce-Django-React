from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.contrib.auth.models import User
from rest_framework import status
from .models import Product, Category, Cart, CartItem, Order, OrderItem
from .serializer import ProductSerializer, CategorySerializer, CartItemSerializer, CartSerializer, RegisterSerializer, UserSerializer
from django.shortcuts import get_object_or_404
from rest_framework.generics import ListAPIView, RetrieveAPIView
from django.db import transaction
from decimal import Decimal

class ProductListAPIView(ListAPIView):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer

class ProductDetailAPIView(RetrieveAPIView):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer

class CategoryListAPIView(ListAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_cart(request):
    cart, created = Cart.objects.get_or_create(user=request.user)
    serializer = CartSerializer(cart)
    return Response(serializer.data)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_to_cart(request):
    product_id = request.data.get('product_id')
    product = Product.objects.get(id=product_id)
    cart, created = Cart.objects.get_or_create(user=request.user)
    item, created = CartItem.objects.get_or_create(cart=cart, product=product)
    if not created:
        item.quantity += 1
        item.save()
    return Response({'message':'Product added to Cart.', 'cart':CartSerializer(cart).data})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def remove_from_cart(request):
    item_id = request.data.get('item_id')
    deleted_count, _ = CartItem.objects.filter(id=item_id, cart__user=request.user).delete()
    if deleted_count == 0:
        return Response({'error': 'Cart item not found'}, status=404)
    return Response({'message':'Item removed form Cart.'})

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def update_cart_quantity(request):
    item_id = request.data.get('item_id')
    quantity = request.data.get('quantity')

    if not item_id or quantity is None:
        return Response({'error':'Item ID and quantity are required'}, status=400)

    try:
        quantity = int(quantity)
        item = CartItem.objects.get(id=item_id, cart__user=request.user)
        if quantity < 1:
            item.delete()
            return Response({'message':'Item removed from cart because quantity was less than 1'}, status=200)

        item.quantity = quantity
        item.save()

        serializer = CartItemSerializer(item)
        return Response({'message':'Cart quantity updated', 'item': serializer.data}, status=200)
    except (TypeError, ValueError):
        return Response({'error':'Quantity must be a valid number'}, status=400)
    except CartItem.DoesNotExist:
        return Response({'error':'Cart item not found'}, status=404)
    
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_order(request):
    try:
        data = request.data
        name = data.get('name')
        address = data.get('address')
        phone = data.get('phone')
        payment_method = data.get('payment_method', 'COD')

        if not phone.isdigit() or len(phone) < 10:
            return Response({'error': 'Invalid phone number'}, status=400)

        cart, created = Cart.objects.get_or_create(user=request.user)
        if not cart.items.exists():
            return Response({'error': "Cart is empty"}, status=400)

        if not cart or not cart.items.exists():
            return Response({'error': 'Cart is empty'}, status=400)
        
        total = sum((item.product.price * item.quantity for item in cart.items.select_related('product').all()))
        order = Order.objects.create(
            user=request.user,
            total_amount=total,
        )

        for item in cart.items.all():
            OrderItem.objects.create(
                order=order,
                product=item.product,
                quantity=item.quantity,
                price=item.product.price
            )
        cart.items.all().delete()

        return Response({
            'message': 'Order placed successfully',
            'order_id': order.id,
            'payment_method': payment_method,
        })
    except Exception as e:
        return Response({'error': str(e)}, status=500)


@api_view(['POST'])
@permission_classes([AllowAny])
def regsiter_view(request):
    serialiizer = RegisterSerializer(data=request.data)
    if serialiizer.is_valid():
        user = serialiizer.save()
        return Response({"message":"User created successfully", "user": UserSerializer(user).data}, status=status.HTTP_201_CREATED)
    return Response(serialiizer.errors, status=status.HTTP_400_BAD_REQUEST)
    