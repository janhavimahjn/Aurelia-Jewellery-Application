import { ArrowRight, Sparkles } from "lucide-react";

export default function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-content">

        <p className="eyebrow">
          LESS, BUT BETTER
        </p>

        <h1>
          Jewellery that feels like <em>you.</em>
        </h1>

        <p className="hero-description">
          Timeless details. Modern silhouettes.
          Little pieces that make every day special.
        </p>

        <a href="#products" className="primary-button">
          Explore the collection
          <ArrowRight size={18} />
        </a>

        <p className="hero-note">
          <Sparkles size={14} />
          Independent style. Everyday elegance.
        </p>

      </div>

      <div className="hero-image">
        <img
          src="https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=1400"
          alt="Elegant jewellery collection"
        />

        <div className="image-label">
          <span>THE EVERYDAY EDIT</span>
          <span>01 / 04</span>
        </div>
      </div>
    </section>
  );
}