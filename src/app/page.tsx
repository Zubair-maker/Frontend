import Header from "@/components/layout/Header";
import HeroSearch from "@/components/sections/HeroSearch";
import MainContent from "@/components/sections/MainContent";
import Footer from "@/components/layout/Footer";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <HeroSearch />
      <MainContent />
      <Footer />
    </div>
  );
}
