import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ShoppingCart, Plus, Minus, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();
  const { user } = useAuth();
  const API_URL = process.env.REACT_APP_BACKEND_URL;

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/api/products/${id}`);
      setProduct(response.data.product);
    } catch (error) {
      toast.error('Failed to fetch product details');
      navigate('/products');
    } finally {
      setLoading(false);
    }
  };

  const handleQuantityChange = (delta) => {
    const newQty = quantity + delta;
    if (newQty >= 0.1 && newQty <= (product?.stock || 100)) {
      setQuantity(Math.round(newQty * 10) / 10);
    }
  };

  const calculateTotal = () => {
    if (!product) return 0;
    return (product.price * quantity).toFixed(2);
  };

  const handleAddToCart = async () => {
    if (!user) {
      toast.error('Please login to add items to cart');
      navigate('/login');
      return;
    }

    try {
      await addToCart(product._id, quantity);
      toast.success(`Added ${quantity} ${product.unit} to cart!`);
      navigate('/cart');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to add to cart');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-xl text-gray-600">Product not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4" data-testid="product-detail-page">
      <div className="max-w-7xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => navigate('/products')}
          className="mb-6"
          data-testid="back-button"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Products
        </Button>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden aspect-square">
              <img
                src={product.images[0] || 'https://via.placeholder.com/600'}
                alt={product.name}
                className="w-full h-full object-cover"
                data-testid="product-image"
              />
            </div>
          </div>

          {/* Product Info */}
          <div className="glass-effect rounded-2xl p-8 shadow-lg">
            <div className="mb-4">
              <span className="inline-block px-4 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm font-semibold" data-testid="product-category">
                {product.category}
              </span>
            </div>

            <h1 className="text-4xl font-bold text-gray-800 mb-4" data-testid="product-name">
              {product.name}
            </h1>

            <div className="mb-6">
              <span className="text-5xl font-bold text-emerald-600" data-testid="product-price">
                ₹{product.price}
              </span>
              <span className="text-xl text-gray-600">/{product.unit}</span>
            </div>

            {/* Stock Status */}
            <div className="mb-6">
              {product.isAvailable && product.stock > 0 ? (
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-green-600 font-semibold" data-testid="in-stock">In Stock ({product.stock} {product.unit} available)</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <span className="text-red-600 font-semibold" data-testid="out-of-stock">Out of Stock</span>
                </div>
              )}
            </div>

            <div className="border-t border-gray-200 pt-6 mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Description</h3>
              <p className="text-gray-600 leading-relaxed" data-testid="product-description">
                {product.description}
              </p>
            </div>

            {user && user.role === 'user' && (
              <>
                {/* Quantity Selector */}
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Select Quantity ({product.unit})
                  </label>
                  <div className="flex items-center space-x-4">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleQuantityChange(-0.5)}
                      disabled={quantity <= 0.1}
                      className="w-12 h-12"
                      data-testid="decrease-quantity"
                    >
                      <Minus className="w-5 h-5" />
                    </Button>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        if (val > 0 && val <= product.stock) {
                          setQuantity(val);
                        }
                      }}
                      className="w-24 text-center text-2xl font-bold border-2 border-gray-300 rounded-lg py-2 quantity-input"
                      step="0.5"
                      min="0.1"
                      max={product.stock}
                      data-testid="quantity-input"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleQuantityChange(0.5)}
                      disabled={quantity >= product.stock}
                      className="w-12 h-12"
                      data-testid="increase-quantity"
                    >
                      <Plus className="w-5 h-5" />
                    </Button>
                  </div>
                </div>

                {/* Price Calculation */}
                <div className="bg-emerald-50 rounded-xl p-4 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold text-gray-700">Total Price:</span>
                    <span className="text-3xl font-bold text-emerald-600" data-testid="total-price">
                      ₹{calculateTotal()}
                    </span>
                  </div>
                </div>

                {/* Add to Cart Button */}
                <Button
                  onClick={handleAddToCart}
                  disabled={!product.isAvailable || product.stock <= 0}
                  className="w-full btn-primary text-white font-bold text-lg py-6 rounded-xl"
                  data-testid="add-to-cart-button"
                >
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  {!product.isAvailable || product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
