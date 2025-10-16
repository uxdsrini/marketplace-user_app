import { Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';

type CartPageProps = {
  onCheckout: () => void;
  onContinueShopping: () => void;
};

export function CartPage({ onCheckout, onContinueShopping }: CartPageProps) {
  const { items, updateQuantity, removeItem, totalAmount, totalDiscount, finalAmount } = useCart();
  const { user } = useAuth();

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4">
        <ShoppingBag size={64} className="text-gray-300 mb-4" />
        <h2 className="text-xl font-bold text-gray-800 mb-2">Your cart is empty</h2>
        <p className="text-gray-600 text-center mb-6">
          Add items from nearby shops to get started
        </p>
        <button
          onClick={onContinueShopping}
          className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
        >
          Browse Shops
        </button>
      </div>
    );
  }

  return (
    <div className="pb-32">
      <div className="bg-white border-b border-gray-200 p-4">
        <h1 className="text-xl font-bold">My Cart</h1>
        <p className="text-sm text-gray-600">{items.length} items</p>
      </div>

      <div className="p-4 space-y-4">
        {items.map((item) => (
          <div
            key={item.product.id}
            className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm"
          >
            <div className="flex gap-4">
              <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                <img
                  src={item.product.image_url || ''}
                  alt={item.product.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 mb-1">
                  {item.product.name}
                </h3>
                <p className="text-xs text-gray-500 mb-2">{item.product.unit}</p>

                <div className="flex items-baseline gap-2">
                  <span className="text-lg font-bold text-green-600">
                    ₹{item.product.selling_price}
                  </span>
                  {item.product.discount_percentage > 0 && (
                    <span className="text-xs text-gray-400 line-through">
                      ₹{item.product.mrp}
                    </span>
                  )}
                </div>
              </div>

              <button
                onClick={() => removeItem(item.product.id)}
                className="text-red-500 hover:text-red-600 p-2 h-fit"
              >
                <Trash2 size={20} />
              </button>
            </div>

            <div className="flex items-center justify-between mt-4">
              <div className="flex items-center bg-gray-100 rounded-lg">
                <button
                  onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                  className="text-gray-700 p-2 hover:bg-gray-200 rounded-l-lg transition-colors"
                >
                  <Minus size={18} />
                </button>
                <span className="px-4 font-semibold text-gray-900">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                  className="text-gray-700 p-2 hover:bg-gray-200 rounded-r-lg transition-colors"
                >
                  <Plus size={18} />
                </button>
              </div>

              <span className="text-lg font-bold text-gray-900">
                ₹{(item.product.selling_price * item.quantity).toFixed(2)}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="fixed bottom-16 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-lg">
        <div className="space-y-2 mb-4">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Item Total</span>
            <span className="font-semibold">₹{totalAmount.toFixed(2)}</span>
          </div>
          {totalDiscount > 0 && (
            <div className="flex justify-between text-sm text-green-600">
              <span>Discount</span>
              <span className="font-semibold">-₹{totalDiscount.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-200">
            <span>Total</span>
            <span>₹{finalAmount.toFixed(2)}</span>
          </div>
        </div>

        <button
          onClick={user ? onCheckout : () => alert('Please login to proceed')}
          className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
        >
          {user ? 'Proceed to Checkout' : 'Login to Checkout'}
        </button>
      </div>
    </div>
  );
}
