import { useState, useEffect } from "react";

function HeroSlider() {
  const slides = [
    "🔥 Welcome to ShopEZ - Best Deals!",
    "💻 Discover Amazing Electronics",
    "📱 Latest Mobiles at Great Prices",
    "🛍️ Shop More, Enjoy More!"
  ];

  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent(prev =>
        (prev + 1) % slides.length
      );
    }, 3000);

    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <div className="hero-slider">
      <h2>{slides[current]}</h2>

      <div className="slider-dots">
        {slides.map((slide, index) => (
          <button
            key={index}
            onClick={() => setCurrent(index)}
            className={current === index ? "active" : ""}
          >
            ●
          </button>
        ))}
      </div>
    </div>
  );
}

export default HeroSlider;