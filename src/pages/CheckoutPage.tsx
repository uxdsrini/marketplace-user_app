import { useState } from 'react';
import { ArrowLeft, CreditCard, Banknote, CheckCircle } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

type CheckoutPageProps = {
  onBack: () => void;
  onOrderComplete: (orderId: string) => void;
};

export function CheckoutPage({ onBack, onOrderComplete }: CheckoutPageProps) {
  const { items, finalAmount, totalDiscount, totalAmount, clearCart, currentShopId } = useCart();
  const { profile, updateProfile } = useAuth();
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'UPI'>('COD');
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState(profile?.address || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [notes, setNotes] = useState('');

  const handlePlaceOrder = async () => {
    if (!address || !phone) {
      alert('Please provide delivery address and phone number');
      return;
    }

    if (!currentShopId) {
      alert('No shop selected');
      return;
    }

    setLoading(true);

    try {
      if (profile && (profile.address !== address || profile.phone !== phone)) {
        await updateProfile({ address, phone });
      }

      const orderNumber = `ORD${Date.now()}`;

      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          shop_id: currentShopId,
          order_number: orderNumber,
          total_amount: totalAmount,
          discount_amount: totalDiscount,
          final_amount: finalAmount,
          payment_method: paymentMethod,
          payment_status: paymentMethod === 'COD' ? 'pending' : 'pending',
          order_status: 'placed',
          delivery_address: address,
          delivery_phone: phone,
          customer_notes: notes || null,
        })
        .select()
        .single();

      if (orderError) throw orderError;

      const orderItems = items.map((item) => ({
        order_id: order.id,
        product_id: item.product.id,
        product_name: item.product.name,
        quantity: item.quantity,
        unit_price: item.product.selling_price,
        total_price: item.product.selling_price * item.quantity,
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) throw itemsError;

      clearCart();
      onOrderComplete(order.id);
    } catch (error) {
      console.error('Error placing order:', error);
      alert('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pb-32">
      <div className="bg-white border-b border-gray-200 p-4 flex items-center gap-4">
        <button onClick={onBack} className="text-gray-700">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-xl font-bold">Checkout</h1>
      </div>

      <div className="p-4 space-y-6">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h2 className="font-bold text-lg mb-4">Delivery Details</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number *
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Enter your phone number"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Delivery Address *
              </label>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Enter complete delivery address"
                rows={3}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Special Instructions (Optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Any special instructions for delivery"
                rows={2}
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h2 className="font-bold text-lg mb-4">Payment Method</h2>

          <div className="space-y-3">
            <button
              onClick={() => setPaymentMethod('COD')}
              className={`w-full flex items-center gap-4 p-4 border-2 rounded-lg transition-colors ${
                paymentMethod === 'COD'
                  ? 'border-green-600 bg-green-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <Banknote size={24} className={paymentMethod === 'COD' ? 'text-green-600' : 'text-gray-600'} />
              <div className="flex-1 text-left">
                <div className="font-semibold">Cash on Delivery</div>
                <div className="text-sm text-gray-600">Pay when you receive</div>
              </div>
              {paymentMethod === 'COD' && (
                <CheckCircle size={24} className="text-green-600" />
              )}
            </button>

            <button
              onClick={() => setPaymentMethod('UPI')}
              className={`w-full flex items-center gap-4 p-4 border-2 rounded-lg transition-colors ${
                paymentMethod === 'UPI'
                  ? 'border-green-600 bg-green-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <CreditCard size={24} className={paymentMethod === 'UPI' ? 'text-green-600' : 'text-gray-600'} />
              <div className="flex-1 text-left">
                <div className="font-semibold">UPI Payment</div>
                <div className="text-sm text-gray-600">Pay using UPI apps</div>
              </div>
              {paymentMethod === 'UPI' && (
                <CheckCircle size={24} className="text-green-600" />
              )}
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h2 className="font-bold text-lg mb-4">Order Summary</h2>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Item Total ({items.length} items)</span>
              <span className="font-semibold">₹{totalAmount.toFixed(2)}</span>
            </div>
            {totalDiscount > 0 && (
              <div className="flex justify-between text-sm text-green-600">
                <span>Discount</span>
                <span className="font-semibold">-₹{totalDiscount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Delivery Charges</span>
              <span className="font-semibold text-green-600">FREE</span>
            </div>
            <div className="border-t border-gray-200 pt-2 mt-2">
              <div className="flex justify-between text-lg font-bold">
                <span>Total Amount</span>
                <span>₹{finalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="fixed bottom-16 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-lg">
        <button
          onClick={handlePlaceOrder}
          disabled={loading || !address || !phone}
          className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {loading ? 'Placing Order...' : `Place Order ₹${finalAmount.toFixed(2)}`}
        </button>
      </div>
    </div>
  );
}
