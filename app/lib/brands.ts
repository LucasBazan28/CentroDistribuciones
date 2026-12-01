// Single source of truth for the brands shown on the site (hero slide, brands marquee).
// Logos live in /public/logos/marcas: transparent background, trimmed, max 720x240.
// They are generated from the originals in /public/logos by scripts/normalize-logos.py.

export interface Brand {
  /** Display name */
  name: string;
  /** Name as stored in the `marcas` table, used for /products?brand= */
  filterName: string;
  logo: string;
  /** Intrinsic size of the logo file, used to keep logos visually balanced */
  width: number;
  height: number;
}

export const BRANDS: Brand[] = [
  { name: "Zoloda", filterName: "ZOLODA", logo: "/logos/marcas/zoloda.png", width: 180, height: 180 },
  { name: "WEG", filterName: "WEG", logo: "/logos/marcas/weg.png", width: 91, height: 65 },
  { name: "Nuban", filterName: "NUBAN", logo: "/logos/marcas/nuban.png", width: 720, height: 193 },
  { name: "Wentinck", filterName: "WENTINCK", logo: "/logos/marcas/wentinck.png", width: 648, height: 240 },
  { name: "Tecnobox", filterName: "TECNOBOX", logo: "/logos/marcas/tecnobox.png", width: 663, height: 240 },
  { name: "Scame", filterName: "SCAME", logo: "/logos/marcas/scame.png", width: 720, height: 101 },
  { name: "HellermannTyton", filterName: "HELLERMANN TYTON", logo: "/logos/marcas/hellermann-tyton.png", width: 720, height: 95 },
  { name: "Tramontina", filterName: "TRAMONTINA", logo: "/logos/marcas/tramontina.png", width: 720, height: 87 },
  { name: "IMSA", filterName: "IMSA", logo: "/logos/marcas/imsa.png", width: 663, height: 204 },
];

export const brandHref = (brand: Brand) => `/products?brand=${encodeURIComponent(brand.filterName)}`;

export const findBrandByFilterName = (filterName: string) =>
  BRANDS.find((b) => b.filterName.toLowerCase() === filterName.toLowerCase());

/**
 * Display size that gives every logo roughly the same visual area, so square logos
 * don't dwarf wide ones (and vice versa).
 */
export function balancedLogoSize(
  brand: Brand,
  { area, maxHeight, maxWidth }: { area: number; maxHeight: number; maxWidth: number }
) {
  const ratio = brand.width / brand.height;
  let height = Math.min(Math.sqrt(area / ratio), maxHeight);
  let width = height * ratio;
  if (width > maxWidth) {
    width = maxWidth;
    height = width / ratio;
  }
  return { width: Math.round(width), height: Math.round(height) };
}
