import { CheckCircle } from 'lucide-react';

type OrderSuccessPageProps = {
  onViewOrders: () => void;
  onContinueShopping: () => void;
};

export function OrderSuccessPage({ onViewOrders, onContinueShopping }: OrderSuccessPageProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4">
      <div className="bg-green-100 rounded-full p-6 mb-6">
        <CheckCircle size={64} className="text-green-600" />
      </div>

      <h1 className="text-2xl font-bold text-gray-900 mb-2">Order Placed Successfully!</h1>
      <p className="text-gray-600 text-center mb-8">
        Your order has been confirmed and will be delivered soon
      </p>

      <div className="w-full max-w-sm space-y-3">
        <button
          onClick={onViewOrders}
          className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
        >
          View My Orders
        </button>
        <button
          onClick={onContinueShopping}
          className="w-full bg-white text-green-600 py-3 rounded-lg font-semibold border-2 border-green-600 hover:bg-green-50 transition-colors"
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
}
