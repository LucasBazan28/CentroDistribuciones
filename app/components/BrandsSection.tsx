import Image from "next/image";
import Link from "next/link";
import { BRANDS, brandHref, balancedLogoSize, type Brand } from "@/app/lib/brands";

function BrandCard({ brand, hidden = false }: { brand: Brand; hidden?: boolean }) {
  const size = balancedLogoSize(brand, { area: 7200, maxHeight: 64, maxWidth: 190 });
  return (
    <Link
      href={brandHref(brand)}
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      title={`Ver productos ${brand.name}`}
      className="group flex h-24 w-40 shrink-0 items-center justify-center rounded-2xl border border-gray-200 bg-white px-4 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md focus-visible:outline-2 focus-visible:outline-primary sm:h-32 sm:w-60 sm:px-6"
    >
      <Image
        src={brand.logo}
        alt={hidden ? "" : brand.name}
        width={size.width}
        height={size.height}
        // Eager: lazy-loading makes cards pop in empty as they scroll in from the edge
        loading="eager"
        className="h-auto max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
      />
    </Link>
  );
}

export default function BrandsSection() {
  return (
    <section className="bg-light py-16">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            Marcas que Distribuimos
          </h2>
          <p className="mt-3 text-lg text-gray-500">
            DISTRIBUIDOR OFICIAL DE MARCAS LÍDERES
          </p>
          <p className="mt-3 text-sm text-gray-500">
            CON RESPALDO TÉCNICO Y EXPERIENCIA EN PROYECTOS
          </p>
        </div>
      </div>

      {/* Logo marquee: the list is rendered twice and the track moves -50%, so the loop is seamless.
          Pauses on hover/focus; with reduced motion it becomes a horizontally scrollable row. */}
      {/* Right padding matches the gap so both halves have the same width and the -50% loop has no jump */}
      <div className="brands-marquee relative overflow-hidden">
        <div className="brands-marquee-track flex w-max gap-4 py-2 pr-4 sm:gap-6 sm:pr-6">
          {BRANDS.map((brand) => (
            <BrandCard key={brand.name} brand={brand} />
          ))}
          {BRANDS.map((brand) => (
            <BrandCard key={`${brand.name}-copy`} brand={brand} hidden />
          ))}
        </div>
      </div>
    </section>
  );
}
