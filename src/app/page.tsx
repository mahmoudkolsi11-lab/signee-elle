import { CartProvider } from '@/context/CartContext';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import BagConfigurator from '@/components/BagConfigurator';
import CartDrawer from '@/components/CartDrawer';
import { SituationSection, CombosSection, AccessoriesSection, AtelierSection, Footer, InfoDialog, MobileBar } from '@/components/StaticSections';

export default function Home() {
  return (
    <CartProvider>
      <Header />
      <Hero />
      <BagConfigurator />
      <SituationSection />
      <CombosSection />
      <AccessoriesSection />
      <AtelierSection />
      <Footer />
      <InfoDialog />
      <MobileBar />
      <CartDrawer />
    </CartProvider>
  );
}
