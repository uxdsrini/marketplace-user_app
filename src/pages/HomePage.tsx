import { useState, useEffect } from 'react';
import { MapPin, Star, Loader, Store } from 'lucide-react';
import { FirebaseStore } from '../lib/firebase';
import { searchStoresByLocation } from '../services/firebaseService';

type HomePageProps = {
  onShopSelect: (storeId: string, storeData: FirebaseStore) => void;
};

export function HomePage({ onShopSelect }: HomePageProps) {
  const [stores, setStores] = useState<FirebaseStore[]>([]);
  const [loading, setLoading] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = () => {
    setLoading(true);
    setError('');

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      loadAllStores();
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setUserLocation(location);
        const results = await searchStoresByLocation(location.lat, location.lng);
        setStores(results);
        setLoading(false);
      },
      (err) => {
        setError('Unable to get your location. Loading all stores...');
        loadAllStores();
        console.error('Geolocation error:', err);
      }
    );
  };

  const loadAllStores = async () => {
    setLoading(true);
    const results = await searchStoresByLocation(0, 0, 999999);
    setStores(results);
    setLoading(false);
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  return (
    <div className="pb-20">
      <div className="bg-gradient-to-r from-green-600 to-green-700 text-white p-6">
        <h1 className="text-2xl font-bold mb-2">Grocery Marketplace</h1>
        <div className="flex items-center gap-2 text-green-100">
          <MapPin size={16} />
          <span className="text-sm">
            {userLocation
              ? 'Showing stores near you'
              : 'Showing all available stores'}
          </span>
        </div>
      </div>

      {error && (
        <div className="m-4 p-4 bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-lg">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader className="animate-spin text-green-600 mb-4" size={48} />
          <p className="text-gray-600">Loading grocery stores...</p>
        </div>
      ) : (
        <div className="p-4 space-y-4">
          <h2 className="text-lg font-bold text-gray-800">
            Available Stores ({stores.length})
          </h2>

          {stores.length === 0 ? (
            <div className="text-center py-12">
              <Store size={64} className="text-gray-300 mb-4 mx-auto" />
              <p className="text-gray-600 mb-4">No stores found</p>
              <button
                onClick={getCurrentLocation}
                className="text-green-600 font-semibold underline"
              >
                Refresh
              </button>
            </div>
          ) : (
            <div className="grid gap-4">
              {stores.map((store) => (
                <button
                  key={store.id}
                  onClick={() => onShopSelect(store.id, store)}
                  className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 text-left hover:shadow-md transition-shadow"
                >
                  <div className="flex gap-4">
                    <div className="w-24 h-24 rounded-lg overflow-hidden bg-gray-200 flex-shrink-0">
                      {store.image ? (
                        <img
                          src={store.image}
                          alt={store.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            e.currentTarget.parentElement!.innerHTML = '<div class="w-full h-full flex items-center justify-center text-gray-400"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg></div>';
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <Store size={32} />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 mb-1 truncate">
                        {store.name || 'Store'}
                      </h3>
                      <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                        {store.address || store.description || 'Grocery Store'}
                      </p>

                      <div className="flex items-center gap-4 text-sm flex-wrap">
                        {store.rating && store.rating > 0 && (
                          <div className="flex items-center gap-1 text-yellow-600">
                            <Star size={14} fill="currentColor" />
                            <span className="font-medium">{store.rating.toFixed(1)}</span>
                          </div>
                        )}
                        {userLocation && store.latitude && store.longitude && (
                          <span className="text-gray-500">
                            {calculateDistance(
                              userLocation.lat,
                              userLocation.lng,
                              store.latitude,
                              store.longitude
                            ).toFixed(1)}{' '}
                            km
                          </span>
                        )}
                        {store.category && (
                          <span className="text-green-600 text-xs font-medium bg-green-50 px-2 py-1 rounded">
                            {store.category}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
