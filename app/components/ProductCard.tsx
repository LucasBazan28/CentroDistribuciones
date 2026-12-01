"use client";

import { memo } from "react";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { Product } from "@/app/lib/types";
import { cloudinaryImageProps } from "@/app/lib/cloudinary";

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  formatPrice: (price: number, monedaId: number) => string;
}

const gradients = [
  "bg-gradient-to-br from-blue-100 to-blue-200",
  "bg-gradient-to-br from-green-100 to-green-200",
  "bg-gradient-to-br from-amber-100 to-amber-200",
  "bg-gradient-to-br from-red-100 to-red-200",
  "bg-gradient-to-br from-purple-100 to-purple-200",
  "bg-gradient-to-br from-cyan-100 to-cyan-200",
  "bg-gradient-to-br from-gray-100 to-gray-200",
  "bg-gradient-to-br from-yellow-100 to-yellow-200",
];

function getGradientForProduct(id: number): string {
  return gradients[id % gradients.length];
}

// Memoized: grids render dozens of cards and the parent re-renders on every filter/scroll change.
function ProductCard({
  product,
  onAddToCart,
  formatPrice,
}: ProductCardProps) {
  return (
    <div className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-md transition-all hover:-translate-y-1 hover:shadow-xl">
      {/* Product image */}
      <div
        className={`relative h-48 overflow-hidden ${getGradientForProduct(
          product.id
        )}`}
      >
        {product.imageURL ? (
          <img
            {...cloudinaryImageProps(product.imageURL, [320, 480, 640])}
            sizes="(min-width: 1024px) 16vw, (min-width: 640px) 33vw, 50vw"
            alt={product.referencia}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <span className="text-4xl font-light text-gray-300">P</span>
          </div>
        )}
        {/* Always visible on touch screens; on mouse devices it appears on hover/focus */}
        <div className="absolute right-3 top-3 flex flex-col gap-2 transition-opacity pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:focus-within:opacity-100">
          <button
            onClick={() => onAddToCart(product)}
            className="rounded-full bg-white p-2 shadow-md transition-colors hover:bg-primary hover:text-white"
            aria-label="Agregar al carrito"
          >
            <ShoppingCart size={16} />
          </button>
        </div>
      </div>

      <div className="p-5">
        <span className="text-xs font-semibold uppercase tracking-wider text-primary">
          {product.categorias?.nombre || "Sin categoría"}
        </span>
        <h3 className="mt-1.5 text-sm font-semibold leading-snug text-gray-800 line-clamp-2">
          {product.referencia} - {product.descripcion}
        </h3>

        {/* Brand Info */}
        {product.marcas && (
          <p className="mt-1 text-xs text-gray-500">{product.marcas.nombre}</p>
        )}

        <div className="mt-3 flex flex-col gap-2">
          <span className="text-lg font-bold text-gray-900">
            {formatPrice(product.precio_venta, product.moneda_id)}
          </span>
          <Link
            href={`/products/${product.id}`}
            className="w-full rounded-lg bg-primary/10 px-3 py-1.5 text-center text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-white"
          >
            Ver más
          </Link>
        </div>

        {/* Stock indicator */}
        {product.stock === 0 && (
          <div className="mt-2 rounded bg-red-50 px-2 py-1 text-center">
            <span className="text-xs font-semibold text-red-600">Agotado</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default memo(ProductCard);
