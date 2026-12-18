import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useSite } from '../context/SiteContext';
import Shop from './Shop';

// Change this to any image address you like. If it cannot load, a gradient is shown instead.
const HERO_IMAGE =
  'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80';

const perks = [
  ['↩️', 'Easy 7-day returns'],
  ['🛍️', 'New products every day'],
  ['🔒', 'Safe and secure shopping'],
  ['📦', 'Track every order'],
  ['🔑', 'Delivery confirmed with a secure code'],
  ['💵', 'Cash on delivery available'],
];

export default function Home() {
  const { user } = useAuth();
  const { settings } = useSite();
  const [featured, setFeatured] = useState(null);
  const [imgOk, setImgOk] = useState(true);

  useEffect(() => {
    api
      .get('/products', { params: { sort: 'newest', limit: 1 } })
      .then((res) => setFeatured(res.data.products[0] || null))
      .catch(() => {});
  }, []);

  return (
    <>
      <div className="perk-strip">
        <div className="perk-track">
          {perks.map(([icon, text]) => (
            <span key={text}>{icon} {text}</span>
          ))}
        </div>
      </div>

      <div className="hero-wrap">
        <section className="hero">
          <div>
            <span className="hero-pill">New season deals are live</span>
            <h1>Discover. <span>Shop.</span> Repeat.</h1>
            <p>
              {settings.tagline ||
                'Everything you need in one place. Great prices, fast delivery and a checkout that takes seconds.'}
            </p>
            <div className="hero-actions">
              <Link to="/shop" className="btn-hero">Shop now</Link>
              {!user && <Link to="/register" className="btn-hero-outline">Create account</Link>}
            </div>
            <div className="hero-trust">
              <span>🚚 Doorstep delivery</span>
              <span>💵 Cash on delivery</span>
              <span>↩️ Easy returns</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-photo">
              {imgOk && (
                <img className="hero-img" src={HERO_IMAGE} alt="" onError={() => setImgOk(false)} />
              )}
            </div>
            <span className="hero-tag">⭐ New arrivals</span>

            {featured && (
              <Link className="float-product" to={`/product/${featured._id}`}>
                {featured.image ? (
                  <img className="float-thumb" src={featured.image} alt="" />
                ) : (
                  <span className="float-thumb" />
                )}
                <span>
                  <span className="float-name d-block">{featured.name}</span>
                  <span className="float-price">₹{featured.price}</span>
                </span>
              </Link>
            )}

            <div className="float-note">
              <b>Fast, secure checkout</b>
              <span>Save your address once and check out in a few taps.</span>
            </div>
          </div>
        </section>
      </div>

      <Shop />
    </>
  );
}