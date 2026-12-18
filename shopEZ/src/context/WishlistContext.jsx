import { createContext, useContext, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../api/axios';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);
export const useWishlist = () => useContext(WishlistContext);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [ids, setIds] = useState([]);
  const isCustomer = user?.role === 'customer';
  const enabled = !user || isCustomer;

  useEffect(() => {
    if (!isCustomer) {
      setIds([]);
      return;
    }
    api
      .get('/account/wishlist/ids')
      .then((res) => setIds(res.data.ids))
      .catch(() => setIds([]));
  }, [isCustomer, user?.id]);

  // Returns true if the product is now in the wishlist, false if removed, null on failure
  const toggle = async (productId) => {
    if (!user) {
      toast.info('Please log in to use your wishlist');
      return null;
    }
    if (!isCustomer) return null;
    try {
      const { data } = await api.post(`/account/wishlist/${productId}`);
      setIds((prev) => {
        const without = prev.filter((i) => i !== productId);
        return data.inWishlist ? [...without, productId] : without;
      });
      return data.inWishlist;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update wishlist');
      return null;
    }
  };

  return (
    <WishlistContext.Provider value={{ ids, toggle, enabled }}>
      {children}
    </WishlistContext.Provider>
  );
}