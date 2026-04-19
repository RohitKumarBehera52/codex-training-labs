import { useEffect, useMemo, useState } from "react";
import "./App.css";
import heroImage from "./assets/hero.png";

const catalogApiUrl =
  import.meta.env.VITE_CATALOG_API_URL || "http://localhost:5174";

const localProductImages = [
  "/product-saree.svg",
  "/product-sneakers.svg",
  "/product-kurta.svg",
  "/product-watch.svg",
  "/product-coord.svg",
  "/product-sunglasses.svg",
];

const fallbackProducts = [
  {
    id: 1,
    name: "Anaya Chiffon Saree",
    priceFormatted: "₹4,599.00",
    badge: "New",
    category: "Ethnic",
    description: "Lightweight chiffon saree paired with subtle embroidery.",
    delivery: "2-3 days",
    image: localProductImages[0],
    imageAlt: "Folded embroidered saree fabric in warm light",
  },
  {
    id: 2,
    name: "Urban Journey Sneakers",
    priceFormatted: "₹3,199.00",
    badge: "Fast Delivery",
    category: "Western",
    description: "Breathable knit and traction suited for city commutes.",
    delivery: "Next-day",
    image: localProductImages[1],
    imageAlt: "Bright sneakers on a colorful studio background",
  },
  {
    id: 3,
    name: "Studio 87 Raw Silk Kurta",
    priceFormatted: "₹2,450.00",
    badge: "Best Seller",
    category: "Ethnic",
    description: "Raw silk kurta with tonal embroidery details.",
    delivery: "2-4 days",
    image: localProductImages[2],
    imageAlt: "Textured traditional menswear displayed on a hanger",
  },
  {
    id: 4,
    name: "Citify Smart Watch",
    priceFormatted: "₹6,799.00",
    badge: "Trending",
    category: "Gadgets",
    description: "AMOLED screen, NFC payments, and Hindi/English voice assistant.",
    delivery: "24-hour",
    image: localProductImages[3],
    imageAlt: "Smart watch with a clean product display",
  },
  {
    id: 5,
    name: "Heritage Block Print Co-ord",
    priceFormatted: "₹2,999.00",
    badge: "Limited",
    category: "Ethnic",
    description: "Block-printed top and pants set in organic cotton.",
    delivery: "3 days",
    image: localProductImages[4],
    imageAlt: "Patterned clothes arranged in a textile workshop",
  },
  {
    id: 6,
    name: "Noir Edition Sunglasses",
    priceFormatted: "₹1,499.00",
    badge: "Rave Reviews",
    category: "Accessories",
    description: "Curved frames with UV 400 protection and blue light filter.",
    delivery: "2 days",
    image: localProductImages[5],
    imageAlt: "Sunglasses placed on a vivid background",
  },
];

const navLinks = [
  { label: "New In", href: "#new-in" },
  { label: "Categories", href: "#categories" },
  { label: "Stories", href: "#stories" },
];

const serviceNotes = [
  { icon: "documentation-icon", title: "Curated", text: "Fresh edits for festive carts." },
  { icon: "social-icon", title: "Fast COD", text: "Easy checkout across India." },
  { icon: "github-icon", title: "Live API", text: "Products shaped by Express." },
];

function SpriteIcon({ id, label }) {
  return (
    <svg className="sprite-icon" aria-hidden={label ? undefined : "true"} role={label ? "img" : undefined}>
      {label && <title>{label}</title>}
      <use href={`/icons.svg#${id}`} />
    </svg>
  );
}

function ProductCard({ product }) {
  return (
    <article className="product-card">
      <div className="image-wrap">
        <img
          className="product-image"
          src={product.image}
          alt={product.imageAlt}
          onError={(event) => {
            if (event.currentTarget.src.endsWith(product.fallbackImage)) return;
            event.currentTarget.src = product.fallbackImage;
          }}
        />
        <span className="product-badge">{product.badge}</span>
      </div>
      <div className="product-body">
        <div className="product-heading">
          <h3>{product.name}</h3>
          <span>{product.priceFormatted}</span>
        </div>
        <p>{product.description}</p>
        <div className="product-meta">
          <span>{product.category}</span>
          <span>{product.delivery}</span>
        </div>
      </div>
    </article>
  );
}

function App() {
  const [products, setProducts] = useState(fallbackProducts);
  const [banner, setBanner] = useState("Festival Drop - Free COD - Express delivery");
  const [status, setStatus] = useState("loading");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    async function fetchCatalog() {
      try {
        const res = await fetch(`${catalogApiUrl}/api/products`);
        if (!res.ok) throw new Error("Catalog service unavailable");
        const data = await res.json();
        setBanner(data.banner);
        setProducts(
          data.curated.map((product, index) => ({
            ...product,
            image: localProductImages[index] || product.image,
            fallbackImage: localProductImages[index % localProductImages.length],
          })),
        );
        setStatus("ready");
      } catch (error) {
        console.error(error);
        setStatus("offline");
      }
    }

    fetchCatalog();
  }, []);

  const categories = useMemo(
    () => Array.from(new Set(products.map((product) => product.category))),
    [products],
  );

  const filteredProducts = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    if (!normalizedQuery) return products;

    return products.filter((product) =>
      [product.name, product.category, product.badge, product.description]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery),
    );
  }, [products, searchQuery]);

  return (
    <div className="app-shell">
      <header className="main-header">
        <a className="brand" href="#top" aria-label="Bazaar India home">
          <span>BI</span>
          Bazaar India
        </a>
        <nav aria-label="Main navigation">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
        <a className="header-action" href="#new-in">
          Shop drop
        </a>
      </header>

      <main id="top">
        <section className="hero" style={{ backgroundImage: `url(${heroImage})` }}>
          <div className="hero-copy">
            <p className="eyebrow">Myntra-style edit</p>
            <h1>Festival fits, delivery-ready picks, and the cart energy to match.</h1>
            <p>
              {banner}. Explore fresh fashion, accessories, and tech with a live
              catalog feed.
            </p>
            <div className="hero-actions">
              <a href="#new-in">Browse new arrivals</a>
              <a href="#categories">Find your category</a>
            </div>
          </div>
          <div className="hero-strip" aria-label="Store status">
            <span>{status === "ready" ? `${products.length} live picks` : "Preview catalog"}</span>
            <span>Free COD</span>
            <span>Express delivery</span>
          </div>
        </section>

        <section className="service-band" aria-label="Store promises">
          {serviceNotes.map((note) => (
            <article key={note.title}>
              <SpriteIcon id={note.icon} label="" />
              <div>
                <h2>{note.title}</h2>
                <p>{note.text}</p>
              </div>
            </article>
          ))}
        </section>

        <section className="category-section" id="categories">
          <div className="section-heading">
            <p className="eyebrow">Shop by mood</p>
            <h2>Every aisle has a visual cue.</h2>
          </div>
          <div className="category-grid">
            {categories.map((category, index) => (
              <a className="category-tile" href="#new-in" key={category}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{category}</strong>
                <small>Explore edit</small>
              </a>
            ))}
          </div>
        </section>

        <section className="products-section" id="new-in">
          <div className="products-header">
            <div className="section-heading">
              <p className="eyebrow">New in store</p>
              <h2>Product cards with imagery, badges, and delivery clarity.</h2>
            </div>
            <label className="search-control">
              <span>Search catalog</span>
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Try saree, watch, sneakers"
                aria-label="Search catalog products"
              />
            </label>
          </div>

          {status === "offline" && (
            <p className="catalog-note">
              Showing the designed preview catalog. Start the backend to load the live API.
            </p>
          )}

          <div className="product-grid" id="stories">
            {filteredProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={{
                  ...product,
                  fallbackImage:
                    product.fallbackImage ||
                    localProductImages[index % localProductImages.length],
                }}
              />
            ))}
            {filteredProducts.length === 0 && (
              <p className="catalog-note">No products match "{searchQuery}".</p>
            )}
          </div>
        </section>
      </main>

      <footer className="main-footer">
        <div>
          <strong>Bazaar India</strong>
          <p>Fresh drops, clear signals, and visual product stories.</p>
        </div>
        <div className="footer-icons" aria-label="Available icons">
          <SpriteIcon id="documentation-icon" label="Documentation" />
          <SpriteIcon id="social-icon" label="Social" />
          <SpriteIcon id="github-icon" label="GitHub" />
        </div>
      </footer>
    </div>
  );
}

export default App;
