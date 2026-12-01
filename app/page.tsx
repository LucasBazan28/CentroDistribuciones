import HeroBanner from "./components/HeroBanner";
import FeaturesStrip from "./components/FeaturesStrip";
import ProductCategories from "./components/ProductCategories";
import FeaturedProducts from "./components/FeaturedProducts";
import BrandsSection from "./components/BrandsSection";
import CTASection from "./components/CTASection";
import AdminButton from "./components/AdminButton";
import SEOContent from "./components/SEOContent";

// The home only shows public catalog data: render it once and refresh it at most every minute
// instead of querying Supabase on every visit.
export const revalidate = 60;

export default function Home() {
  return (
    <main>
      <AdminButton /> 
      <HeroBanner />
      <FeaturesStrip />
      <ProductCategories />
      <FeaturedProducts />
      <BrandsSection />
      <SEOContent />
      <CTASection />
    </main>
  );
}
