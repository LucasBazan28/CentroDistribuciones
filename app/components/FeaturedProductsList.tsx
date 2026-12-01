"use client";

import { useCallback } from "react";
import { Product } from "@/app/lib/types";
import { useCart } from "@/app/lib/cartContext";
import { useExchangeRate } from "@/app/lib/exchangeRateContext";
import { useToast } from "@/app/lib/toastProvider";
import ProductCard from "./ProductCard";

interface FeaturedProductsListProps {
  products: Product[];
}

export default function FeaturedProductsList({
  products,
}: FeaturedProductsListProps) {
  const { addItem } = useCart();
  const { formatPrice } = useExchangeRate();
  const { addToast } = useToast();

  // Stable so the memoized ProductCards don't re-render when the grid does
  const handleAddToCart = useCallback((product: Product) => {
    addItem(product, 1);
    addToast(`${product.referencia} agregado al carrito`, "success");
  }, [addItem, addToast]);

  return (
    <>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onAddToCart={handleAddToCart}
          formatPrice={formatPrice}
        />
      ))}
    </>
  );
}
