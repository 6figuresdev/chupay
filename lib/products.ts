export type Product = {
  id: string;
  name: string;
  blurb: string;
  category: string;
  image: string; // file in /public/products. Swap in your own photos with the same names.
  priceUsd: number;
};

// Sample catalog. Prices are small on purpose: payments are real, so testing stays cheap.
export const PRODUCTS: Product[] = [
  { id: "coffee", name: "Coffee voucher", blurb: "One coffee at a partner cafe", category: "Food & drink", image: "/products/coffee.jpg", priceUsd: 1.5 },
  { id: "ebook", name: "E-book bundle", blurb: "3 bestselling digital books", category: "Digital", image: "/products/ebook.jpg", priceUsd: 2.5 },
  { id: "data", name: "Mobile data bundle", blurb: "1 GB, valid 7 days", category: "Airtime & data", image: "/products/data.jpg", priceUsd: 3 },
  { id: "stream", name: "Streaming month", blurb: "1 month, HD, one screen", category: "Subscriptions", image: "/products/stream.jpg", priceUsd: 4 },
  { id: "game", name: "Game credit", blurb: "500 in-game coins", category: "Gaming", image: "/products/game.jpg", priceUsd: 5 },
  { id: "gift", name: "Gift card", blurb: "Everyday shopping credit", category: "Gift cards", image: "/products/gift.jpg", priceUsd: 10 },
  { id: "headphones", name: "Wireless headphones", blurb: "Bluetooth, 30h battery", category: "Electronics", image: "/products/headphones.jpg", priceUsd: 15 },
  { id: "backpack", name: "City backpack", blurb: "20L, water resistant", category: "Fashion", image: "/products/backpack.jpg", priceUsd: 18 },
];
