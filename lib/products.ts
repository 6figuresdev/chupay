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
  { id: "coffee", name: "Coffee voucher", blurb: "One coffee at a partner cafe", category: "Food & drink", image: "/products/coffee.svg", priceUsd: 1.5 },
  { id: "ebook", name: "E-book bundle", blurb: "3 bestselling digital books", category: "Digital", image: "/products/ebook.svg", priceUsd: 2.5 },
  { id: "data", name: "Mobile data bundle", blurb: "1 GB, valid 7 days", category: "Airtime & data", image: "/products/data.svg", priceUsd: 3 },
  { id: "stream", name: "Streaming month", blurb: "1 month, HD, one screen", category: "Subscriptions", image: "/products/stream.svg", priceUsd: 4 },
  { id: "game", name: "Game credit", blurb: "500 in-game coins", category: "Gaming", image: "/products/game.svg", priceUsd: 5 },
  { id: "gift", name: "Gift card", blurb: "Everyday shopping credit", category: "Gift cards", image: "/products/gift.svg", priceUsd: 10 },
  { id: "headphones", name: "Wireless headphones", blurb: "Bluetooth, 30h battery", category: "Electronics", image: "/products/headphones.svg", priceUsd: 15 },
  { id: "backpack", name: "City backpack", blurb: "20L, water resistant", category: "Fashion", image: "/products/backpack.svg", priceUsd: 18 },
];
