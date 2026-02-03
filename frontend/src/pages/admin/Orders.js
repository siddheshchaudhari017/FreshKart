import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Clock, Package, Truck, CheckCircle, Search } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'sonner';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const { getAuthHeader } = useAuth();
  const API_URL = process.env.REACT_APP_BACKEND_URL;

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/api/admin/orders`, {
        headers: getAuthHeader()
      });
      setOrders(response.data.orders);
    } catch (error) {
      toast.error('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await axios.put(
        `${API_URL}/api/admin/orders/${orderId}/status`,
        { status: newStatus },
        { headers: getAuthHeader() }
      );
      toast.success('Order status updated');
      fetchOrders();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Placed':
        return <Clock className="w-5 h-5 text-blue-600" />;
      case 'Packed':
        return <Package className="w-5 h-5 text-yellow-600" />;
      case 'Out for Delivery':
        return <Truck className="w-5 h-5 text-orange-600" />;
      case 'Delivered':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      default:
        return <Clock className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Placed':
        return 'bg-blue-100 text-blue-800';
      case 'Packed':
        return 'bg-yellow-100 text-yellow-800';
      case 'Out for Delivery':
        return 'bg-orange-100 text-orange-800';
      case 'Delivered':
        return 'bg-green-100 text-green-800';
      case 'Cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredOrders = orders.filter(order =>
    order._id.includes(searchTerm) ||
    order.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.user?.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const statusOptions = ['Placed', 'Packed', 'Out for Delivery', 'Delivered'];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4" data-testid="admin-orders">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2" data-testid="orders-title">Manage Orders</h1>
          <p className="text-gray-600">{orders.length} total orders</p>
        </div>

        {/* Search */}
        <div className="glass-effect rounded-2xl p-4 mb-6 shadow-lg">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              type="text"
              placeholder="Search by order ID, customer name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              data-testid="search-input"
            />
          </div>
        </div>

        {/* Orders List */}
        <div className="space-y-6">
          {filteredOrders.length === 0 ? (
            <div className="text-center py-20 glass-effect rounded-2xl" data-testid="no-orders">
              <Package className="w-24 h-24 mx-auto text-gray-300 mb-4" />
              <p className="text-xl text-gray-600">No orders found</p>
            </div>
          ) : (
            filteredOrders.map((order) => (
              <div
                key={order._id}
                className="glass-effect rounded-2xl p-6 shadow-lg"
                data-testid={`order-${order._id}`}
              >
                {/* Order Header */}
                <div className="flex flex-wrap justify-between items-start mb-6 pb-4 border-b border-gray-200">
                  <div className="flex-1 mb-4 md:mb-0">
                    <div className="flex items-center space-x-3 mb-2">
                      {getStatusIcon(order.status)}
                      <span className={`px-4 py-2 rounded-full font-semibold text-sm ${getStatusColor(order.status)}`} data-testid="order-status">
                        {order.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-1">Order ID</p>
                    <p className="font-mono font-bold text-gray-800" data-testid="order-id">{order._id}</p>
                    <p className="text-sm text-gray-600 mt-2" data-testid="order-date">
                      {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>

                  <div className="w-full md:w-64">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Update Status
                    </label>
                    <Select
                      value={order.status}
                      onValueChange={(value) => handleStatusUpdate(order._id, value)}
                    >
                      <SelectTrigger data-testid="status-select">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {statusOptions.map((status) => (
                          <SelectItem key={status} value={status}>
                            {status}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Customer Info */}
                <div className="mb-6 p-4 bg-gray-50 rounded-xl">
                  <h3 className="font-semibold text-gray-800 mb-2">Customer Details</h3>
                  <p className="text-gray-700" data-testid="customer-name">
                    <span className="font-semibold">Name:</span> {order.user?.name || 'N/A'}
                  </p>
                  <p className="text-gray-700" data-testid="customer-email">
                    <span className="font-semibold">Email:</span> {order.user?.email || 'N/A'}
                  </p>
                  <p className="text-gray-700 mt-2" data-testid="delivery-address">
                    <span className="font-semibold">Address:</span> {order.address}
                  </p>
                </div>

                {/* Order Items */}
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-800 mb-3">Order Items</h3>
                  <div className="space-y-3">
                    {order.items.map((item, index) => (
                      <div
                        key={index}
                        className="flex justify-between items-center p-3 bg-white rounded-lg border border-gray-200"
                        data-testid={`order-item-${index}`}
                      >
                        <div className="flex items-center space-x-3">
                          {item.product?.images?.[0] && (
                            <img
                              src={item.product.images[0]}
                              alt={item.name}
                              className="w-12 h-12 rounded-lg object-cover"
                            />
                          )}
                          <div>
                            <p className="font-semibold text-gray-800" data-testid="item-name">{item.name}</p>
                            <p className="text-sm text-gray-600" data-testid="item-quantity">
                              {item.quantity} {item.unit} × ₹{item.price}
                            </p>
                          </div>
                        </div>
                        <p className="font-bold text-emerald-600" data-testid="item-total">
                          ₹{(item.price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Order Footer */}
                <div className="flex flex-wrap justify-between items-center pt-4 border-t border-gray-200">
                  <div>
                    <p className="text-sm text-gray-600">Payment Method</p>
                    <p className="font-semibold text-gray-800" data-testid="payment-method">{order.paymentMethod}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600 mb-1">Total Amount</p>
                    <p className="text-3xl font-bold text-emerald-600" data-testid="order-total">
                      ₹{order.totalPrice.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminOrders;
