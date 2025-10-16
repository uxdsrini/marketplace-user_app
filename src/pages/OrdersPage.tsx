import { useState, useEffect } from 'react';
import { Package, Clock, CheckCircle, XCircle, Loader } from 'lucide-react';
import { supabase, Order, OrderItem } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadOrders();
    }
  }, [user]);

  const loadOrders = async () => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadOrderItems = async (orderId: string) => {
    try {
      const { data, error } = await supabase
        .from('order_items')
        .select('*')
        .eq('order_id', orderId);

      if (error) throw error;
      setOrderItems(data || []);
    } catch (error) {
      console.error('Error loading order items:', error);
    }
  };

  const handleOrderClick = (orderId: string) => {
    if (selectedOrder === orderId) {
      setSelectedOrder(null);
      setOrderItems([]);
    } else {
      setSelectedOrder(orderId);
      loadOrderItems(orderId);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'delivered':
        return <CheckCircle className="text-green-600" size={20} />;
      case 'cancelled':
        return <XCircle className="text-red-600" size={20} />;
      case 'out_for_delivery':
        return <Package className="text-blue-600" size={20} />;
      default:
        return <Clock className="text-yellow-600" size={20} />;
    }
  };

  const getStatusText = (status: string) => {
    return status
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      case 'out_for_delivery':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4">
        <Package size={64} className="text-gray-300 mb-4" />
        <h2 className="text-xl font-bold text-gray-800 mb-2">Login Required</h2>
        <p className="text-gray-600 text-center">
          Please login to view your orders
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader className="animate-spin text-green-600" size={48} />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4">
        <Package size={64} className="text-gray-300 mb-4" />
        <h2 className="text-xl font-bold text-gray-800 mb-2">No Orders Yet</h2>
        <p className="text-gray-600 text-center">
          Your order history will appear here
        </p>
      </div>
    );
  }

  return (
    <div className="pb-20">
      <div className="bg-white border-b border-gray-200 p-4">
        <h1 className="text-xl font-bold">My Orders</h1>
        <p className="text-sm text-gray-600">{orders.length} orders</p>
      </div>

      <div className="p-4 space-y-4">
        {orders.map((order) => (
          <div
            key={order.id}
            className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden"
          >
            <button
              onClick={() => handleOrderClick(order.id)}
              className="w-full p-4 text-left"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="font-bold text-gray-900 mb-1">
                    {order.order_number}
                  </div>
                  <div className="text-sm text-gray-600">
                    {new Date(order.created_at).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {getStatusIcon(order.order_status)}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                    order.order_status
                  )}`}
                >
                  {getStatusText(order.order_status)}
                </span>
                <div className="text-right">
                  <div className="text-lg font-bold text-gray-900">
                    ₹{order.final_amount.toFixed(2)}
                  </div>
                  <div className="text-xs text-gray-600 capitalize">
                    {order.payment_method}
                  </div>
                </div>
              </div>
            </button>

            {selectedOrder === order.id && orderItems.length > 0 && (
              <div className="border-t border-gray-200 p-4 bg-gray-50">
                <h3 className="font-semibold text-sm text-gray-700 mb-3">
                  Order Items
                </h3>
                <div className="space-y-2">
                  {orderItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between text-sm"
                    >
                      <span className="text-gray-700">
                        {item.product_name} x {item.quantity}
                      </span>
                      <span className="font-semibold text-gray-900">
                        ₹{item.total_price.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 pt-3 border-t border-gray-300">
                  <div className="text-sm text-gray-700 mb-1">
                    <span className="font-medium">Delivery Address:</span>
                    <br />
                    {order.delivery_address}
                  </div>
                  <div className="text-sm text-gray-700">
                    <span className="font-medium">Contact:</span> {order.delivery_phone}
                  </div>
                  {order.customer_notes && (
                    <div className="text-sm text-gray-700 mt-2">
                      <span className="font-medium">Notes:</span> {order.customer_notes}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
