import { Home, ShoppingCart, FileText, User } from 'lucide-react';
import { useCart } from '../contexts/CartContext';

type BottomNavProps = {
  currentView: 'home' | 'cart' | 'orders' | 'profile';
  onNavigate: (view: 'home' | 'cart' | 'orders' | 'profile') => void;
};

export function BottomNav({ currentView, onNavigate }: BottomNavProps) {
  const { totalItems } = useCart();

  const navItems = [
    { id: 'home' as const, icon: Home, label: 'Home' },
    { id: 'cart' as const, icon: ShoppingCart, label: 'Cart', badge: totalItems },
    { id: 'orders' as const, icon: FileText, label: 'Orders' },
    { id: 'profile' as const, icon: User, label: 'Profile' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 z-40">
      <div className="max-w-screen-xl mx-auto flex justify-around items-center">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center gap-1 py-2 px-4 rounded-lg transition-colors ${
                isActive ? 'text-green-600' : 'text-gray-600'
              }`}
            >
            <div className="relative">
                <Icon className="w-6 h-6" />
                {/* Badge (only show if cart and has items) */}
                {item.id === 'cart' && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-red-500 text-white text-[10px] font-bold rounded-full px-1.5 py-[1px]">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
