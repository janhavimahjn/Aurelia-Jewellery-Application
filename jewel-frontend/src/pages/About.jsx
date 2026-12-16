
import { Link } from "react-router-dom";

import {
  Gem,
  Heart,
  Sparkles,
  ShieldCheck,
  Truck,
  Headphones,
  ArrowRight,
  Target,
  Eye,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import "../styles/About.css";

export default function About() {
  const values = [
    {
      icon: Gem,
      title: "Quality & Detail",
      description:
        "Beautiful jewellery selected with attention to detail, design and everyday elegance.",
    },
    {
      icon: Heart,
      title: "Made with Love",
      description:
        "Thoughtful pieces that celebrate meaningful relationships and life's special moments.",
    },
    {
      icon: Sparkles,
      title: "Timeless Elegance",
      description:
        "Discover versatile designs that complement your individuality and personal style.",
    },
  ];

  const benefits = [
    {
      icon: ShieldCheck,
      title: "Secure Shopping",
      description:
        "A convenient and secure online shopping experience.",
    },
    {
      icon: Truck,
      title: "Doorstep Delivery",
      description:
        "Your favourite jewellery delivered to your address.",
    },
    {
      icon: Headphones,
      title: "Customer Support",
      description:
        "We are here to help you with your shopping enquiries.",
    },
    {
      icon: Gem,
      title: "Thoughtful Collections",
      description:
        "Discover jewellery for everyday wear and special occasions.",
    },
  ];

  return (
    <>
      <Navbar />

      <main className="aurelia-about-page">

        {/* HERO SECTION */}

        <section className="aurelia-about-hero">
          <div className="aurelia-about-hero-content">

            <span className="aurelia-about-eyebrow">
              THE AURELIA STORY
            </span>

            <h1>
              Jewellery with meaning.
              <br />
              <em>Elegance in every detail.</em>
            </h1>

            <p>
              Thoughtfully designed jewellery that celebrates
              your individuality, confidence and life's
              beautiful moments.
            </p>

            <div className="aurelia-about-hero-line" />

          </div>
        </section>

        {/* OUR STORY */}

        <section className="aurelia-about-story">

          <div className="aurelia-about-story-image">
            <img
              src="/images/jewel.jpg"
              alt="Elegant Aurelia jewellery collection"
              loading="lazy"
            />

            <div className="aurelia-about-image-label">
              <Sparkles size={20} />
              <span>Beauty in simplicity</span>
            </div>
          </div>

          <div className="aurelia-about-story-content">

            <span className="aurelia-about-eyebrow">
              OUR STORY
            </span>

            <h2>
              Made for every moment,
              <br />
              <em>inspired by you.</em>
            </h2>

            <p>
              At Aurelia, we believe jewellery is more than
              just an accessory. It is an expression of
              personality, confidence and timeless beauty.
            </p>

            <p>
              Our collection brings together modern elegance
              and classic designs, offering beautiful pieces
              that complement both everyday outfits and
              special occasions.
            </p>

            <p>
              From delicate necklaces and elegant earrings
              to statement rings and bracelets, Aurelia
              celebrates the beauty of being yourself.
            </p>

            <Link
              to="/#products"
              className="aurelia-about-button"
            >
              Discover Our Collection
              <ArrowRight size={17} />
            </Link>

          </div>

        </section>

        {/* OUR VALUES */}

        <section className="aurelia-about-values">

          <div className="aurelia-about-section-heading">

            <span className="aurelia-about-eyebrow">
              WHAT WE BELIEVE IN
            </span>

            <h2>Our core values</h2>

            <p>
              The principles behind the Aurelia experience.
            </p>

          </div>

          <div className="aurelia-about-values-grid">

            {values.map((value) => {
              const Icon = value.icon;

              return (
                <article
                  className="aurelia-about-value-card"
                  key={value.title}
                >

                  <div className="aurelia-about-value-icon">
                    <Icon size={29} strokeWidth={1.5} />
                  </div>

                  <h3>{value.title}</h3>

                  <p>{value.description}</p>

                </article>
              );
            })}

          </div>

        </section>

        {/* MISSION AND VISION */}

        <section className="aurelia-about-purpose">

          <article className="aurelia-about-purpose-card">

            <div className="aurelia-about-purpose-icon">
              <Target size={30} strokeWidth={1.5} />
            </div>

            <span className="aurelia-about-eyebrow">
              OUR PURPOSE
            </span>

            <h2>Our Mission</h2>

            <p>
              To make elegant and thoughtfully selected
              jewellery accessible through a simple,
              enjoyable and convenient shopping experience.
            </p>

          </article>

          <article className="aurelia-about-purpose-card">

            <div className="aurelia-about-purpose-icon">
              <Eye size={30} strokeWidth={1.5} />
            </div>

            <span className="aurelia-about-eyebrow">
              OUR FUTURE
            </span>

            <h2>Our Vision</h2>

            <p>
              To become a trusted jewellery destination
              where every customer can discover pieces
              that reflect their personality, style
              and confidence.
            </p>

          </article>

        </section>

        {/* WHY CHOOSE AURELIA */}

        <section className="aurelia-about-benefits">

          <div className="aurelia-about-section-heading">

            <span className="aurelia-about-eyebrow">
              THE AURELIA EXPERIENCE
            </span>

            <h2>Why choose Aurelia?</h2>

            <p>
              More than jewellery — an experience designed
              around you.
            </p>

          </div>

          <div className="aurelia-about-benefits-grid">

            {benefits.map((benefit) => {
              const Icon = benefit.icon;

              return (
                <article
                  className="aurelia-about-benefit-card"
                  key={benefit.title}
                >

                  <Icon size={30} strokeWidth={1.5} />

                  <h3>{benefit.title}</h3>

                  <p>{benefit.description}</p>

                </article>
              );
            })}

          </div>

        </section>

        {/* CALL TO ACTION */}

        <section className="aurelia-about-cta">

          <Sparkles size={32} strokeWidth={1.3} />

          <span className="aurelia-about-eyebrow">
            FIND SOMETHING BEAUTIFUL
          </span>

          <h2>
            Every piece tells a story.
            <br />
            <em>Find yours.</em>
          </h2>

          <p>
            Explore our collection and discover jewellery
            that feels uniquely yours.
          </p>

          <Link
            to="/#products"
            className="aurelia-about-button"
          >
            Explore Collection
            <ArrowRight size={17} />
          </Link>

        </section>

      </main>

      <Footer />
    </>
  );
}
