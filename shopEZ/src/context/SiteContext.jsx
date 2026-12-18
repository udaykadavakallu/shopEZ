import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const SiteContext = createContext(null);
export const useSite = () => useContext(SiteContext);

const defaults = { storeName: 'ShopEZ', tagline: '', announcement: '' };

export function SiteProvider({ children }) {
  const [settings, setSettings] = useState(defaults);
  const [banners, setBanners] = useState([]);

  const refresh = useCallback(
    () =>
      api
        .get('/site')
        .then((res) => {
          setSettings({ ...defaults, ...res.data.settings });
          setBanners(res.data.banners);
        })
        .catch(() => {}),
    []
  );

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    document.title = settings.storeName;
  }, [settings.storeName]);

  return (
    <SiteContext.Provider value={{ settings, banners, refresh }}>
      {children}
    </SiteContext.Provider>
  );
}