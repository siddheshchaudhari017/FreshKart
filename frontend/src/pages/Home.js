import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Leaf, TrendingUp, Shield, ArrowRight } from 'lucide-react';
import { Button } from '../components/ui/button';

const Home = () => {
  const features = [
    {
      icon: <Leaf className="w-12 h-12 text-emerald-600" />,
      title: 'Fresh & Organic',
      description: 'Farm fresh vegetables and fruits delivered to your doorstep'
    },
    {
      icon: <TrendingUp className="w-12 h-12 text-emerald-600" />,
      title: 'Best Prices',
      description: 'Competitive prices with amazing deals and offers'
    },
    {
      icon: <Shield className="w-12 h-12 text-emerald-600" />,
      title: 'Quality Guaranteed',
      description: '100% quality assurance on all our products'
    }
  ];

  const categories = [
    { name: 'Vegetables', color: 'from-green-400 to-emerald-600' },
    { name: 'Fruits', color: 'from-orange-400 to-red-500' },
    { name: 'Dairy', color: 'from-blue-300 to-blue-500' },
    { name: 'Grains', color: 'from-yellow-300 to-amber-500' }
  ];

  return (
    <div className="min-h-screen" data-testid="home-page">
      {/* Hero Section */}
      <section className="hero-gradient text-white py-20 md:py-32 px-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-64 h-64 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-white rounded-full blur-3xl"></div>
        </div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center md:text-left max-w-3xl mx-auto md:mx-0">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight fade-in" data-testid="hero-title">
              Fresh Groceries
              <br />
              Delivered to Your Door
            </h1>
            <p className="text-lg sm:text-xl mb-8 text-emerald-50 leading-relaxed" data-testid="hero-subtitle">
              Get farm-fresh vegetables, fruits, and groceries at the best prices. Quality guaranteed, delivered with care.
            </p>
            <Link to="/products" data-testid="shop-now-button">
              <Button
                size="lg"
                className="bg-white text-emerald-600 hover:bg-gray-100 text-lg px-8 py-6 rounded-xl shadow-2xl font-bold transition-all hover:scale-105"
              >
                <ShoppingBag className="w-5 h-5 mr-2" />
                Shop Now
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 px-4 bg-white" data-testid="categories-section">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-gray-800">
            Shop by Category
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {categories.map((category, index) => (
              <Link
                key={index}
                to={`/products?category=${category.name}`}
                className="group"
                data-testid={`category-${category.name.toLowerCase()}`}
              >
                <div className="category-badge rounded-2xl p-8 text-center shadow-lg border border-gray-100">
                  <div className={`w-20 h-20 mx-auto mb-4 bg-gradient-to-br ${category.color} rounded-2xl flex items-center justify-center transform group-hover:rotate-6 transition-transform`}>
                    <span className="text-3xl font-bold text-white">
                      {category.name[0]}
                    </span>
                  </div>
                  <h3 className="font-bold text-lg text-gray-800">{category.name}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-gradient-to-br from-emerald-50 to-green-50" data-testid="features-section">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-gray-800">
            Why Choose FreshKart?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2"
                data-testid={`feature-${index}`}
              >
                <div className="mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold mb-3 text-gray-800">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-emerald-500 to-green-600 text-white" data-testid="cta-section">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Start Shopping Today!
          </h2>
          <p className="text-lg md:text-xl mb-8 text-emerald-50">
            Join thousands of happy customers who trust FreshKart for their daily grocery needs.
          </p>
          <Link to="/products" data-testid="cta-button">
            <Button
              size="lg"
              className="bg-white text-emerald-600 hover:bg-gray-100 text-lg px-8 py-6 rounded-xl shadow-2xl font-bold"
            >
              Browse Products
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
