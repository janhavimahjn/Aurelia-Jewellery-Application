import { Link } from "react-router-dom";
import { Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="footer">

      <div className="footer-brand">
        <a href="#home" className="brand">
          aurelia<span>.</span>
        </a>

        <p>Small details. Lasting impressions.</p>
      </div>

      <div className="footer-links">
        <h4>Explore</h4>
        <Link to="/">Home</Link>
        <Link to="/#collections">Collections</Link>
        <Link to="/#products">Shop All</Link>
        <Link to="/about">Our Story</Link>
      </div>

      <div className="footer-links">
        <h4>Customer Care</h4>
        <a href="#footer">Shipping Information</a>
        <a href="#footer">Returns & Exchanges</a>
        <a href="#footer">Privacy Policy</a>
        <a href="mailto:hello@aurelia.com">Contact Us</a>
      </div>

      <div className="footer-social">
        <h4>Connect With Us</h4>

        <div className="social-icons">
          <a href="#footer" aria-label="Instagram">
            <span className="social-text">ig</span>
          </a>

          <a href="#footer" aria-label="Facebook">
            <span className="social-text">f</span>
          </a>

          <a
            href="mailto:hello@aurelia.com"
            aria-label="Email"
          >
            <Mail />
          </a>
        </div>
      </div>

      <div className="footer-bottom" id="footer">
        © {new Date().getFullYear()} Aurelia Jewellery.
        All rights reserved.
      </div>

    </footer>
  );
}
