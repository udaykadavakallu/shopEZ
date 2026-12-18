import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import { useWishlist } from '../context/WishlistContext';
import BannerSlider from '../components/BannerSlider';
import ScrollingTitle from "../components/ScrollingTitle";
import HeroSlider from "../components/HeroSlider";

export default function Shop() {
  const { ids, toggle, enabled } = useWishlist();
  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get('search') || '';
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: urlSearch, category: '', minPrice: '', maxPrice: '', sort: 'newest',
  });
  const set = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });

  useEffect(() => {
    setFilters((f) => ({ ...f, search: urlSearch }));
  }, [urlSearch]);

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.categories));
  }, []);

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = Object.fromEntries(
          Object.entries(filters).filter(([, v]) => v !== '')
        );
        const { data } = await api.get('/products', { params });
        setProducts(data.products);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [filters]);

  const stockBadge = (p) => {
    if (p.stock === 0) return <span className="badge bg-danger">Out of stock</span>;
    if (p.isLowStock) return <span className="badge bg-warning text-dark">Low stock</span>;
    return <span className="badge bg-success">In stock</span>;
  };

  return (
    <div className="container my-4">
      <BannerSlider />
      <h4 className="mb-3">Shop products</h4>
      <div className="row g-2 mb-4">
        <div className="col-12 col-md-4">
          <input className="form-control" placeholder="Search products..."
            value={filters.search} onChange={set('search')} />
        </div>
        <div className="col-6 col-md-2">
          <select className="form-select" value={filters.category} onChange={set('category')}>
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div className="col-3 col-md-1">
          <input className="form-control" type="number" min="0" placeholder="Min"
            value={filters.minPrice} onChange={set('minPrice')} />
        </div>
        <div className="col-3 col-md-1">
          <input className="form-control" type="number" min="0" placeholder="Max"
            value={filters.maxPrice} onChange={set('maxPrice')} />
        </div>
        <div className="col-12 col-md-2">
          <select className="form-select" value={filters.sort} onChange={set('sort')}>
            <option value="newest">Newest</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p className="text-center text-muted">Loading...</p>
      ) : products.length === 0 ? (
        <p className="text-center text-muted">No products found.</p>
      ) : (
        <div className="row row-cols-2 row-cols-md-4 g-3">
          {products.map((p) => {
            const liked = ids.includes(p._id);
            return (
              <div className="col" key={p._id}>
                <div className="card h-100 position-relative">
                  {enabled && (
                    <button
                      type="button"
                      className="btn btn-light btn-sm rounded-circle position-absolute top-0 end-0 m-2 shadow-sm"
                      aria-label="Toggle wishlist"
                      onClick={() => toggle(p._id)}
                    >
                      <span className={liked ? 'text-danger' : 'text-secondary'}>
                        {liked ? '♥' : '♡'}
                      </span>
                    </button>
                  )}
                  {p.image ? (
                    <img src={p.image} alt={p.name} className="card-img-top"
                      style={{ height: 160, objectFit: 'cover' }} />
                  ) : (
                    <div className="bg-secondary-subtle d-flex align-items-center justify-content-center text-muted"
                      style={{ height: 160 }}>No image</div>
                  )}
                  <div className="card-body">
                    <small className="text-muted">{p.category?.name}</small>
                    <Link to={`/product/${p._id}`} className="text-dark text-decoration-none">
                      <h6 className="card-title mt-1">{p.name}</h6>
                    </Link>
                    <div className="fw-bold mb-2">₹{p.price}</div>
                    {stockBadge(p)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
