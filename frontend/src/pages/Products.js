import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { Search, Filter, ShoppingCart } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const { addToCart } = useCart();
  const { user } = useAuth();
  const API_URL = process.env.REACT_APP_BACKEND_URL;

  const categories = ['all', 'Vegetables', 'Fruits', 'Dairy', 'Grains', 'Spices', 'Snacks', 'Beverages', 'Others'];

  useEffect(() => {
    fetchProducts();
  }, [searchParams]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      
      const category = searchParams.get('category');
      const search = searchParams.get('search');
      
      if (category && category !== 'all') params.append('category', category);
      if (search) params.append('search', search);
      if (minPrice) params.append('minPrice', minPrice);
      if (maxPrice) params.append('maxPrice', maxPrice);
      params.append('available', 'false');

      const response = await axios.get(`${API_URL}/api/products?${params.toString()}`);
      setProducts(response.data.products);
    } catch (error) {
      toast.error('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (searchTerm) params.set('search', searchTerm);
    if (selectedCategory !== 'all') params.set('category', selectedCategory);
    setSearchParams(params);
  };

  const handleCategoryChange = (value) => {
    setSelectedCategory(value);
    const params = new URLSearchParams();
    if (searchTerm) params.set('search', searchTerm);
    if (value !== 'all') params.set('category', value);
    setSearchParams(params);
  };

  const handleAddToCart = async (productId) => {
    if (!user) {
      toast.error('Please login to add items to cart');
      return;
    }

    try {
      await addToCart(productId, 1);
      toast.success('Added to cart!');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to add to cart');
    }
  };

  return (
    <div className="min-h-screen py-8 px-4" data-testid="products-page">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-4" data-testid="products-title">All Products</h1>
          <p className="text-gray-600">Browse our wide selection of fresh groceries</p>
        </div>

        {/* Search and Filters */}
        <div className="glass-effect rounded-2xl p-6 mb-8 shadow-lg" data-testid="filters-section">
          <div className="grid md:grid-cols-12 gap-4">
            <div className="md:col-span-5">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="pl-10"
                  data-testid="search-input"
                />
              </div>
            </div>
            
            <div className="md:col-span-3">
              <Select value={selectedCategory} onValueChange={handleCategoryChange}>
                <SelectTrigger data-testid="category-filter">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat === 'all' ? 'All Categories' : cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="md:col-span-4">
              <Button onClick={handleSearch} className="w-full btn-primary text-white" data-testid="search-button">
                <Filter className="w-4 h-4 mr-2" />
                Apply Filters
              </Button>
            </div>
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="loading-spinner"></div>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20" data-testid="no-products">
            <p className="text-xl text-gray-600">No products found</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 product-grid" data-testid="products-grid">
            {products.map((product) => (
              <div
                key={product._id}
                className={`product-card bg-white rounded-2xl shadow-lg overflow-hidden card-hover ${!product.isAvailable || product.stock <= 0 ? 'out-of-stock' : ''}`}
                data-testid={`product-card-${product._id}`}
              >
                <Link to={`/products/${product._id}`}>
                  <div className="relative overflow-hidden bg-gray-100 aspect-square">
                    <img
                      src={product.images[0] || 'https://via.placeholder.com/400'}
                      alt={product.name}
                      className="w-full h-full object-cover product-image"
                      data-testid="product-image"
                    />
                    {(!product.isAvailable || product.stock <= 0) && (
                      <div className="absolute top-3 right-3 stock-badge bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold" data-testid="out-of-stock-badge">
                        Out of Stock
                      </div>
                    )}
                    {product.isAvailable && product.stock > 0 && product.stock < 10 && (
                      <div className="absolute top-3 right-3 stock-badge bg-orange-500 text-white px-3 py-1 rounded-full text-xs font-bold" data-testid="low-stock-badge">
                        Low Stock
                      </div>
                    )}
                  </div>
                </Link>
                
                <div className="p-4">
                  <Link to={`/products/${product._id}`}>
                    <h3 className="font-bold text-lg mb-1 text-gray-800 hover:text-emerald-600 transition-colors" data-testid="product-name">
                      {product.name}
                    </h3>
                  </Link>
                  <p className="text-sm text-gray-600 mb-2" data-testid="product-category">{product.category}</p>
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <span className="price-tag" data-testid="product-price">₹{product.price}
                      </span>
                      <span className="text-sm text-gray-500">/{product.unit}</span>
                    </div>
                  </div>
                  
                  {user && user.role === 'user' && (
                    <Button
                      onClick={() => handleAddToCart(product._id)}
                      disabled={!product.isAvailable || product.stock <= 0}
                      className="w-full btn-primary text-white font-semibold"
                      data-testid="add-to-cart-button"
                    >
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      {!product.isAvailable || product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Products;
