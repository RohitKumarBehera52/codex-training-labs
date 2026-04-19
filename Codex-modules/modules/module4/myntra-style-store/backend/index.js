const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 5174;

app.use(cors());
app.use(express.json());

const products = [
  {
    id: 1,
    name: "Anaya Chiffon Saree",
    price: 4599,
    currency: "INR",
    badge: "New",
    category: "Ethnic",
    description: "Lightweight chiffon saree paired with subtle embroidery.",
    delivery: "2-3 days",
    image:
      "https://images.unsplash.com/photo-1610189015254-1a730a5645c1?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Folded embroidered saree fabric in warm light",
  },
  {
    id: 2,
    name: "Urban Journey Sneakers",
    price: 3199,
    currency: "INR",
    badge: "Fast Delivery",
    category: "Western",
    description: "Breathable knit and traction suited for city commutes.",
    delivery: "Next-day",
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Bright sneakers on a colorful studio background",
  },
  {
    id: 3,
    name: "Studio 87 Raw Silk Kurta",
    price: 2450,
    currency: "INR",
    badge: "Best Seller",
    category: "Ethnic",
    description: "Raw silk kurta with tonal embroidery details.",
    delivery: "2-4 days",
    image:
      "https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Textured traditional menswear displayed on a hanger",
  },
  {
    id: 4,
    name: "Citify Smart Watch",
    price: 6799,
    currency: "INR",
    badge: "Trending",
    category: "Gadgets",
    description: "AMOLED screen, NFC payments, and Hindi/English voice assistant.",
    delivery: "24-hour",
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Smart watch with a clean product display",
  },
  {
    id: 5,
    name: "Heritage Block Print Co-ord",
    price: 2999,
    currency: "INR",
    badge: "Limited",
    category: "Ethnic",
    description: "Block-printed top and pants set in organic cotton.",
    delivery: "3 days",
    image:
      "https://images.unsplash.com/photo-1523381294911-8d3cead13475?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Patterned clothes arranged in a textile workshop",
  },
  {
    id: 6,
    name: "Noir Edition Sunglasses",
    price: 1499,
    currency: "INR",
    badge: "Rave Reviews",
    category: "Accessories",
    description: "Curved frames with UV 400 protection and blue light filter.",
    delivery: "2 days",
    image:
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Sunglasses placed on a vivid background",
  },
];

app.get("/api/products", (req, res) => {
  const curated = products.map((product) => ({
    ...product,
    priceFormatted: new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: product.currency,
    }).format(product.price),
  }));
  res.json({ banner: "Festival Drop - Free COD - Express delivery", curated });
});

app.listen(PORT, () => {
  console.log(`Catalog API listening on http://localhost:${PORT}`);
});

