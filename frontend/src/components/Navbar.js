import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, User, Menu, X, LogOut, LayoutDashboard, Package } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Button } from './ui/button';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const { getCartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const cartCount = getCartCount();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 glass-effect shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2" data-testid="logo-link">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
              <Package className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-gradient">FreshKart</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              to="/"
              className={`nav-link font-medium ${isActive('/') ? 'text-emerald-600' : 'text-gray-700 hover:text-emerald-600'}`}
              data-testid="nav-home"
            >
              Home
            </Link>
            <Link
              to="/products"
              className={`nav-link font-medium ${isActive('/products') ? 'text-emerald-600' : 'text-gray-700 hover:text-emerald-600'}`}
              data-testid="nav-products"
            >
              Products
            </Link>
            {user && user.role === 'admin' && (
              <Link
                to="/admin"
                className={`nav-link font-medium flex items-center gap-2 ${isActive('/admin') ? 'text-emerald-600' : 'text-gray-700 hover:text-emerald-600'}`}
                data-testid="nav-admin"
              >
                <LayoutDashboard className="w-4 h-4" />
                Admin
              </Link>
            )}
          </div>

          {/* Right Side Icons */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <>
                {user.role === 'user' && (
                  <>
                    <Link to="/orders" data-testid="nav-orders">
                      <Button variant="ghost" size="sm" className="font-medium">
                        My Orders
                      </Button>
                    </Link>
                    <Link to="/cart" className="relative" data-testid="cart-icon">
                      <Button variant="outline" size="icon" className="relative">
                        <ShoppingCart className="w-5 h-5" />
                        {cartCount > 0 && (
                          <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold" data-testid="cart-count">
                            {cartCount}
                          </span>
                        )}
                      </Button>
                    </Link>
                  </>
                )}
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-2 px-3 py-1 bg-emerald-50 rounded-full" data-testid="user-info">
                    <User className="w-4 h-4 text-emerald-600" />
                    <span className="text-sm font-medium text-gray-700">{user.name}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleLogout}
                    data-testid="logout-button"
                  >
                    <LogOut className="w-5 h-5 text-gray-600" />
                  </Button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <Link to="/login" data-testid="login-button">
                  <Button variant="outline">Login</Button>
                </Link>
                <Link to="/register" data-testid="register-button">
                  <Button className="btn-primary text-white">Sign Up</Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            data-testid="mobile-menu-button"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden pb-4 space-y-3" data-testid="mobile-menu">
            <Link
              to="/"
              className="block py-2 text-gray-700 hover:text-emerald-600 font-medium"
              onClick={() => setIsMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              to="/products"
              className="block py-2 text-gray-700 hover:text-emerald-600 font-medium"
              onClick={() => setIsMenuOpen(false)}
            >
              Products
            </Link>
            {user ? (
              <>
                {user.role === 'admin' ? (
                  <Link
                    to="/admin"
                    className="block py-2 text-gray-700 hover:text-emerald-600 font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Admin Dashboard
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/cart"
                      className="block py-2 text-gray-700 hover:text-emerald-600 font-medium"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Cart ({cartCount})
                    </Link>
                    <Link
                      to="/orders"
                      className="block py-2 text-gray-700 hover:text-emerald-600 font-medium"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      My Orders
                    </Link>
                  </>
                )}
                <button
                  onClick={() => {
                    handleLogout();
                    setIsMenuOpen(false);
                  }}
                  className="block w-full text-left py-2 text-red-600 font-medium"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="block py-2 text-gray-700 hover:text-emerald-600 font-medium"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="block py-2 text-emerald-600 font-bold"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
