import { useState } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { AuthModal } from './components/AuthModal';
import { BottomNav } from './components/BottomNav';
import { HomePage } from './pages/HomePage';
import { ShopDetailPage } from './pages/ShopDetailPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrdersPage } from './pages/OrdersPage';
import { ProfilePage } from './pages/ProfilePage';
import { OrderSuccessPage } from './pages/OrderSuccessPage';
import { FirebaseStore } from './lib/firebase';

type View = 'home' | 'shop' | 'cart' | 'checkout' | 'orders' | 'profile' | 'order-success';

function App() {
  const [currentView, setCurrentView] = useState<View>('home');
  const [selectedShop, setSelectedShop] = useState<FirebaseStore | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const handleShopSelect = (storeId: string, storeData: FirebaseStore) => {
    setSelectedShop(storeData);
    setCurrentView('shop');
  };

  const handleNavigate = (view: 'home' | 'cart' | 'orders' | 'profile') => {
    setCurrentView(view);
    if (view === 'home') {
      setSelectedShop(null);
    }
  };

  const handleCheckout = () => {
    setCurrentView('checkout');
  };

  const handleOrderComplete = (orderId: string) => {
    setCurrentView('order-success');
  };

  return (
    <AuthProvider>
      <CartProvider>
        <div className="min-h-screen bg-gray-50">
          {currentView === 'home' && <HomePage onShopSelect={handleShopSelect} />}

          {currentView === 'shop' && selectedShop && (
            <ShopDetailPage
              shopData={selectedShop}
              onBack={() => setCurrentView('home')}
            />
          )}

          {currentView === 'cart' && (
            <CartPage
              onCheckout={handleCheckout}
              onContinueShopping={() => setCurrentView('home')}
            />
          )}

          {currentView === 'checkout' && (
            <CheckoutPage
              onBack={() => setCurrentView('cart')}
              onOrderComplete={handleOrderComplete}
            />
          )}

          {currentView === 'orders' && <OrdersPage />}

          {currentView === 'profile' && (
            <ProfilePage onShowAuthModal={() => setShowAuthModal(true)} />
          )}

          {currentView === 'order-success' && (
            <OrderSuccessPage
              onViewOrders={() => setCurrentView('orders')}
              onContinueShopping={() => setCurrentView('home')}
            />
          )}

          {currentView !== 'checkout' && currentView !== 'order-success' && (
            <BottomNav
              currentView={
                currentView === 'shop' ? 'home' : (currentView as 'home' | 'cart' | 'orders' | 'profile')
              }
              onNavigate={handleNavigate}
            />
          )}

          <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
        </div>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
