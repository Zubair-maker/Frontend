"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import PropertyCard from "@/components/cards/PropertyCard";
import LocationCard from "@/components/cards/LocationCard";
import SectionContainer from "@/components/sections/SectionContainer";
import { Property, Location } from "@/types";
import { cn } from "@/lib/utils";

// Mock data - replace with API calls
const featuredProperties: Property[] = [
  {
    id: "1",
    title: "The LX by Mulk",
    location: "The LX by Mulk, Arjan, Dubai",
    image: "/images/propertyImage.webp",
    type: "apartment",
    handover: "Q3 2027",
  },
  {
    id: "2",
    title: "The Central Downtown Tower C",
    location: "The Central Downtown Tower C, The Central, Dubai",
    image: "/images/propertyImage.webp",
    type: "apartment",
    handover: "Q1 2028",
  },
  {
    id: "3",
    title: "Avelia",
    location: "Avelia, The Valley by Emaar, Dubai",
    image: "/images/propertyImage.webp",
    type: "villa",
    handover: "Q4 2029",
  },
  {
    id: "4",
    title: "The First Collection",
    location: "The First Collection, Business Bay, Dubai",
    image: "/images/propertyImage.webp",
    type: "apartment",
    handover: "Q4 2027",
  },
  {
    id: "5",
    title: "The First Collection at Dubai Sports City",
    location: "Dubai Sports City, Dubai",
    image: "/images/propertyImage.webp",
    type: "apartment",
    handover: "Q2 2028",
  },
  {
    id: "6",
    title: "Fairway Residences by Prescott",
    location: "Fairway Residences, Dubai",
    image: "/images/propertyImage.webp",
    type: "apartment",
    handover: "Q3 2028",
  },
  {
    id: "7",
    title: "Peninsula Three",
    location: "Peninsula Three, Business Bay, Dubai",
    image: "/images/propertyImage.webp",
    type: "apartment",
    handover: "Q1 2029",
  },
  {
    id: "8",
    title: "Golf Edge",
    location: "Golf Edge, Dubai",
    image: "/images/propertyImage.webp",
    type: "apartment",
    handover: "Q4 2028",
  },
  {
    id: "9",
    title: "Emaar Beachfront",
    location: "Emaar Beachfront, Dubai Harbour",
    image: "/images/propertyImage.webp",
    type: "apartment",
    handover: "Q2 2029",
  },
  {
    id: "10",
    title: "Sobha Hartland",
    location: "Sobha Hartland, Mohammed Bin Rashid City",
    image: "/images/propertyImage.webp",
    type: "villa",
    handover: "Q3 2029",
  },
];

const popularLocations: Location[] = [
  { id: "1", name: "Dubai Marina", propertyCount: 1250 },
  { id: "2", name: "Downtown Dubai", propertyCount: 980 },
  { id: "3", name: "Palm Jumeirah", propertyCount: 450 },
  { id: "4", name: "Business Bay", propertyCount: 750 },
  { id: "5", name: "Jumeirah", propertyCount: 620 },
  { id: "6", name: "Arabian Ranches", propertyCount: 380 },
  { id: "7", name: "Dubai Hills", propertyCount: 520 },
  { id: "8", name: "JVC", propertyCount: 890 },
];

const uaeLocations = [
  "Dubai",
  "Abu Dhabi",
  "Sharjah",
  "Ajman",
  "Ras Al Khaimah",
  "Umm Al Quwain",
];

export default function MainContent() {
  const [selectedLocation, setSelectedLocation] = useState("Dubai");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [cardsToShow, setCardsToShow] = useState(4);

  // Responsive cards calculation
  useEffect(() => {
    const updateCardsToShow = () => {
      if (window.innerWidth < 640) {
        // Mobile: 1 card
        setCardsToShow(1);
      } else if (window.innerWidth < 1024) {
        // Tablet: 2 cards
        setCardsToShow(2);
      } else {
        // Desktop: 4 cards
        setCardsToShow(4);
      }
    };

    updateCardsToShow();
    window.addEventListener("resize", updateCardsToShow);
    return () => window.removeEventListener("resize", updateCardsToShow);
  }, []);

  const totalCards = featuredProperties.length;
  const maxIndex = Math.max(0, totalCards - cardsToShow);

  // Reset index when cardsToShow changes
  useEffect(() => {
    setCurrentIndex(0);
  }, [cardsToShow]);

  const handlePrevious = () => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => Math.min(maxIndex, prev + 1));
  };

  return (
    <main className="container mx-auto px-3 sm:px-4 py-6 sm:py-8 md:py-12">
      {/* Browse New Projects in the UAE */}
      <section className="mb-8 sm:mb-12 md:mb-16">
        <div className="mb-4 sm:mb-6 text-center">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900">
            Browse New Projects in the UAE
          </h2>
        </div>
        
        {/* Location Navigation Bar */}
        <div className="mb-6 sm:mb-8 flex justify-center">
          <div className="inline-flex flex-wrap items-center justify-center gap-2 sm:gap-3 border border-gray-300 rounded-lg bg-white px-3 sm:px-4 py-1 sm:py-2">
            {uaeLocations.map((location) => (
              <button
                key={location}
                onClick={() => setSelectedLocation(location)}
                className={cn(
                  "px-4 py-2 text-sm sm:text-base font-medium transition-all duration-200 rounded-lg cursor-pointer",
                  selectedLocation === location
                    ? "bg-[#e9f7f0] text-green-600 shadow-sm"
                    : "text-gray-700 hover:text-gray-900 bg-transparent"
                )}
              >
                {location}
              </button>
            ))}
          </div>
        </div>

        {/* Property Cards Carousel */}
        <div className="relative">
          {/* Left Navigation Button */}
          <button
            onClick={handlePrevious}
            disabled={currentIndex === 0}
            className={cn(
              "absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full p-2 shadow-lg hover:shadow-xl transition-all border border-gray-200 -translate-x-1/2",
              currentIndex === 0 ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
            )}
            aria-label="Previous"
          >
            <ChevronLeft className="h-6 w-6 text-gray-700" />
          </button>

          {/* Cards Container */}
          <div className="overflow-hidden px-4 sm:px-8 md:px-12">
            <div
              className="flex transition-transform duration-300 ease-in-out gap-3 sm:gap-4 md:gap-6"
              style={{
                transform: `translateX(calc(-${currentIndex} * (100% / ${cardsToShow})))`,
              }}
            >
              {featuredProperties.map((property) => {
                // Calculate gap based on cardsToShow
                const gapSize = cardsToShow === 1 ? 0.75 : cardsToShow === 2 ? 1 : 1.5;
                return (
                  <div
                    key={property.id}
                    className="flex-shrink-0"
                    style={{ 
                      width: `calc((100% - ${(cardsToShow - 1) * gapSize}rem) / ${cardsToShow})` 
                    }}
                  >
                    <PropertyCard property={property} />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Navigation Button */}
          <button
            onClick={handleNext}
            disabled={currentIndex >= maxIndex}
            className={cn(
              "absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full p-2 shadow-lg hover:shadow-xl transition-all border border-gray-200 translate-x-1/2",
              currentIndex >= maxIndex ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
            )}
            aria-label="Next"
          >
            <ChevronRight className="h-6 w-6 text-gray-700" />
          </button>
        </div>
      </section>

      {/* Popular Locations */}
      <section className="mb-8 sm:mb-12 md:mb-16">
        <div className="text-center mb-4 sm:mb-6">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900">Popular Locations</h2>
          <p className="text-sm sm:text-base text-gray-600 mt-1">Explore properties in these areas</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
          {popularLocations.map((location) => (
            <LocationCard key={location.id} location={location} />
          ))}
        </div>
      </section>
    </main>
  );
}

