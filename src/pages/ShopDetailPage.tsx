import { useState, useEffect } from 'react';
import { ArrowLeft, Star, MapPin, Plus, Minus, ShoppingCart, Store } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { FirebaseStore, FirebaseProduct } from '../lib/firebase';
import { getProductsByStore } from '../services/firebaseService';

type ShopDetailPageProps = {
  shopData: FirebaseStore;
  onBack: () => void;
};

type CartProduct = {
  id: string;
  shop_id: string;
  name: string;
  description: string | null;
  category: string;
  image_url: string | null;
  mrp: number;
  discount_percentage: number;
  selling_price: number;
  unit: string;
  stock_quantity: number;
  is_available: boolean;
  created_at: string;
  updated_at: string;
};

export function ShopDetailPage({ shopData, onBack }: ShopDetailPageProps) {
  const [products, setProducts] = useState<FirebaseProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const { addItem, items } = useCart();

  useEffect(() => {
    loadProducts();
  }, [shopData.id]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const fetchedProducts = await getProductsByStore(shopData.id);
      setProducts(fetchedProducts);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const convertToCartProduct = (firebaseProduct: FirebaseProduct): CartProduct => {
    return {
      id: firebaseProduct.id,
      shop_id: firebaseProduct.storeId,
      name: firebaseProduct.name,
      description: firebaseProduct.description || null,
      category: firebaseProduct.category || 'General',
      image_url: firebaseProduct.image || null,
      mrp: firebaseProduct.price,
      discount_percentage: 0,
      selling_price: firebaseProduct.price,
      unit: firebaseProduct.unit || 'piece',
      stock_quantity: firebaseProduct.inStock ? 100 : 0,
      is_available: firebaseProduct.inStock !== false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  };

  const getItemQuantity = (productId: string) => {
    const item = items.find((i) => i.product.id === productId);
    return item?.quantity || 0;
  };

  const handleAddItem = (product: FirebaseProduct, quantity: number = 1) => {
    const cartProduct = convertToCartProduct(product);
    addItem(cartProduct, quantity);
  };

  const categories = ['All', ...new Set(products.map((p) => p.category || 'General'))];
  const filteredProducts =
    selectedCategory === 'All'
      ? products
      : products.filter((p) => (p.category || 'General') === selectedCategory);

  return (
    <div className="pb-20">
      <div className="sticky top-0 bg-white border-b border-gray-200 z-10">
        <div className="flex items-center gap-4 p-4">
          <button onClick={onBack} className="text-gray-700">
            <ArrowLeft size={24} />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="font-bold text-lg truncate">{shopData.name || 'Store'}</h1>
            <div className="flex items-center gap-3 text-sm text-gray-600">
              {shopData.rating && shopData.rating > 0 && (
                <div className="flex items-center gap-1">
                  <Star size={14} fill="currentColor" className="text-yellow-500" />
                  <span>{shopData.rating.toFixed(1)}</span>
                </div>
              )}
              {shopData.address && (
                <div className="flex items-center gap-1">
                  <MapPin size={14} />
                  <span className="truncate">{shopData.address}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex gap-2 px-4 pb-3 overflow-x-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-600 border-t-transparent"></div>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Store size={64} className="text-gray-300 mb-4" />
          <p className="text-gray-600">No products available</p>
        </div>
      ) : (
        <div className="p-4 grid grid-cols-2 gap-4">
          {filteredProducts.map((product) => {
            const quantity = getItemQuantity(product.id);
            return (
              <div
                key={product.id}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm"
              >
                <div className="aspect-square bg-gray-100">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        const parent = e.currentTarget.parentElement;
                        if (parent) {
                          parent.innerHTML = '<div class="w-full h-full flex items-center justify-center text-gray-400"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg></div>';
                        }
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <ShoppingCart size={32} />
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <h3 className="font-semibold text-sm mb-1 line-clamp-2">
                    {product.name}
                  </h3>
                  <p className="text-xs text-gray-500 mb-2">{product.unit || 'piece'}</p>
                  <div className="flex items-baseline gap-2 mb-3">
                    <span className="text-lg font-bold text-green-600">
                      ₹{product.price}
                    </span>
                  </div>

                  {quantity === 0 ? (
                    <button
                      onClick={() => handleAddItem(product)}
                      disabled={!product.inStock}
                      className={`w-full py-2 rounded-lg font-semibold text-sm transition-colors flex items-center justify-center gap-2 ${
                        product.inStock
                          ? 'bg-green-600 text-white hover:bg-green-700'
                          : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      <ShoppingCart size={16} />
                      {product.inStock ? 'Add' : 'Out of Stock'}
                    </button>
                  ) : (
                    <div className="flex items-center justify-between bg-green-600 rounded-lg">
                      <button
                        onClick={() => handleAddItem(product, -1)}
                        className="text-white p-2 hover:bg-green-700 rounded-l-lg transition-colors"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="text-white font-semibold">{quantity}</span>
                      <button
                        onClick={() => handleAddItem(product, 1)}
                        className="text-white p-2 hover:bg-green-700 rounded-r-lg transition-colors"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
