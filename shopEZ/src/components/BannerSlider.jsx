import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';

function Slide({ b }) {
  const content = (
    <div
      className="position-relative text-white overflow-hidden rounded"
      style={{ height: 220, background: '#212529' }}
    >
      {b.image && (
        <img
          src={b.image}
          alt=""
          className="position-absolute top-0 start-0 w-100 h-100"
          style={{ objectFit: 'cover' }}
        />
      )}
      <div
        className="position-absolute bottom-0 start-0 end-0 p-3"
        style={{ background: 'linear-gradient(transparent, rgba(0,0,0,0.65))' }}
      >
        <h4 className="mb-0">{b.title}</h4>
        {b.subtitle && <div>{b.subtitle}</div>}
      </div>
    </div>
  );
  if (!b.link) return content;
  if (b.link.startsWith('/')) {
    return <Link to={b.link} className="text-decoration-none">{content}</Link>;
  }
  return (
    <a href={b.link} className="text-decoration-none" target="_blank" rel="noreferrer">
      {content}
    </a>
  );
}

export default function BannerSlider() {
  const { banners } = useSite();
  const [index, setIndex] = useState(0);
  const count = banners.length;

  useEffect(() => {
    if (count < 2) return undefined;
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), 5000);
    return () => clearInterval(timer);
  }, [count]);

  if (count === 0) return null;
  const current = banners[index % count];

  return (
    <div className="mb-4 position-relative">
      <Slide b={current} />
      {count > 1 && (
        <>
          <button
            type="button"
            className="btn btn-dark btn-sm position-absolute top-50 start-0 translate-middle-y ms-2 opacity-75"
            aria-label="Previous banner"
            onClick={() => setIndex((index - 1 + count) % count)}
          >
            ‹
          </button>
          <button
            type="button"
            className="btn btn-dark btn-sm position-absolute top-50 end-0 translate-middle-y me-2 opacity-75"
            aria-label="Next banner"
            onClick={() => setIndex((index + 1) % count)}
          >
            ›
          </button>
          <div className="text-center mt-2">
            {banners.map((b, i) => (
              <span
                key={b._id}
                role="button"
                aria-label={`Show banner ${i + 1}`}
                onClick={() => setIndex(i)}
                className={`d-inline-block rounded-circle mx-1 ${i === index % count ? 'bg-dark' : 'bg-secondary-subtle'}`}
                style={{ width: 8, height: 8, cursor: 'pointer' }}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}