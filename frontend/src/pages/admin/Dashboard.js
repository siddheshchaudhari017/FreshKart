import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Package, ShoppingCart, Users, DollarSign, TrendingUp } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'sonner';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { getAuthHeader } = useAuth();
  const API_URL = process.env.REACT_APP_BACKEND_URL;

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/api/admin/stats`, {
        headers: getAuthHeader()
      });
      setStats(response.data);
    } catch (error) {
      toast.error('Failed to fetch stats');
    } finally {
      setLoading(false);
    }
  };

  const statCards = stats ? [
    {
      title: 'Total Products',
      value: stats.stats.totalProducts,
      icon: <Package className="w-8 h-8 text-emerald-600" />,
      bgColor: 'bg-emerald-50',
      link: '/admin/products'
    },
    {
      title: 'Total Orders',
      value: stats.stats.totalOrders,
      icon: <ShoppingCart className="w-8 h-8 text-blue-600" />,
      bgColor: 'bg-blue-50',
      link: '/admin/orders'
    },
    {
      title: 'Total Users',
      value: stats.stats.totalUsers,
      icon: <Users className="w-8 h-8 text-purple-600" />,
      bgColor: 'bg-purple-50'
    },
    {
      title: 'Total Revenue',
      value: `₹${stats.stats.totalRevenue.toFixed(2)}`,
      icon: <DollarSign className="w-8 h-8 text-yellow-600" />,
      bgColor: 'bg-yellow-50'
    }
  ] : [];

  const getStatusColor = (status) => {
    switch (status) {
      case 'Placed': return 'bg-blue-100 text-blue-800';
      case 'Packed': return 'bg-yellow-100 text-yellow-800';
      case 'Out for Delivery': return 'bg-orange-100 text-orange-800';
      case 'Delivered': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4" data-testid="admin-dashboard">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2" data-testid="dashboard-title">Admin Dashboard</h1>
          <p className="text-gray-600">Manage your FreshKart store</p>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((stat, index) => (
            <div
              key={index}
              className="glass-effect rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow"
              data-testid={`stat-card-${index}`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`${stat.bgColor} p-3 rounded-xl`}>
                  {stat.icon}
                </div>
                {stat.link && (
                  <Link to={stat.link}>
                    <Button variant="ghost" size="sm">View</Button>
                  </Link>
                )}
              </div>
              <p className="text-gray-600 text-sm mb-1">{stat.title}</p>
              <p className="text-3xl font-bold text-gray-800" data-testid={`stat-value-${index}`}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Link to="/admin/products" data-testid="manage-products-link">
            <div className="glass-effect rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 cursor-pointer">
              <div className="flex items-center space-x-4">
                <div className="bg-emerald-50 p-4 rounded-xl">
                  <Package className="w-8 h-8 text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-1">Manage Products</h3>
                  <p className="text-gray-600">Add, edit, or remove products</p>
                </div>
              </div>
            </div>
          </Link>

          <Link to="/admin/orders" data-testid="manage-orders-link">
            <div className="glass-effect rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 cursor-pointer">
              <div className="flex items-center space-x-4">
                <div className="bg-blue-50 p-4 rounded-xl">
                  <ShoppingCart className="w-8 h-8 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-1">Manage Orders</h3>
                  <p className="text-gray-600">View and update order status</p>
                </div>
              </div>
            </div>
          </Link>
        </div>

        {/* Recent Orders */}
        {stats?.recentOrders && stats.recentOrders.length > 0 && (
          <div className="glass-effect rounded-2xl p-6 shadow-lg" data-testid="recent-orders">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Recent Orders</h2>
              <Link to="/admin/orders">
                <Button variant="outline">View All</Button>
              </Link>
            </div>
            
            <div className="space-y-4">
              {stats.recentOrders.map((order) => (
                <div
                  key={order._id}
                  className="flex items-center justify-between p-4 bg-white rounded-xl border border-gray-200 hover:shadow-md transition-shadow"
                  data-testid={`recent-order-${order._id}`}
                >
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800" data-testid="order-customer">
                      {order.user?.name || 'Unknown'}
                    </p>
                    <p className="text-sm text-gray-600" data-testid="order-id">
                      Order #{order._id.slice(-8)}
                    </p>
                    <p className="text-xs text-gray-500 mt-1" data-testid="order-date">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right mr-4">
                    <p className="font-bold text-emerald-600" data-testid="order-amount">
                      ₹{order.totalPrice.toFixed(2)}
                    </p>
                    <p className="text-sm text-gray-600">{order.items.length} items</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`} data-testid="order-status">
                    {order.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
