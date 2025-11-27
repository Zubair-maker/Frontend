"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { MapPin, ChevronDown, ChevronUp, Home, MessageCircle, Check, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const residentialTypes = ["Apartment", "Townhouse", "Villa Compound", "Land", "Building"];
const commercialTypes = [
  "Office",
  "Warehouse",
  "Shop",
  "Villa",
  "Land",
  "Building",
  "Industrial Land",
  "Showroom",
  "Labour Camp",
  "Bulk Unit",
  "Floor",
  "Factory",
  "Mixed Use Land",
  "Other Commercial",
];

const bedOptions = ["Studio", "1", "2", "3", "4", "5", "6", "7", "8+"];
const bathOptions = ["1", "2", "3", "4", "5", "6+"];

export default function HeroSearch() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"buy" | "rent">("buy");
  const [activeFilter, setActiveFilter] = useState<"All" | "Ready" | "Off-Plan">("All");
  const [isResidentialOpen, setIsResidentialOpen] = useState(false);
  const [propertyTab, setPropertyTab] = useState<"Residential" | "Commercial">("Residential");
  const [selectedProperties, setSelectedProperties] = useState<Set<string>>(new Set());
  const [isBedsBathsOpen, setIsBedsBathsOpen] = useState(false);
  const [selectedBeds, setSelectedBeds] = useState<Set<string>>(new Set());
  const [selectedBaths, setSelectedBaths] = useState<Set<string>>(new Set());
  const [isPriceOpen, setIsPriceOpen] = useState(false);
  const [minPrice, setMinPrice] = useState("0");
  const [maxPrice, setMaxPrice] = useState("Any");
  const [isMinPriceDropdownOpen, setIsMinPriceDropdownOpen] = useState(false);
  const [hoveredMinPrice, setHoveredMinPrice] = useState<string | null>(null);
  const [isMaxPriceDropdownOpen, setIsMaxPriceDropdownOpen] = useState(false);
  const [hoveredMaxPrice, setHoveredMaxPrice] = useState<string | null>(null);
  const [location, setLocation] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const bedsBathsRef = useRef<HTMLDivElement>(null);
  const priceRef = useRef<HTMLDivElement>(null);
  const minPriceRef = useRef<HTMLDivElement>(null);
  const maxPriceRef = useRef<HTMLDivElement>(null);

  const handleSearch = () => {
    // Build query parameters
    const params = new URLSearchParams();
    if (location) params.set("location", location);
    if (activeTab) params.set("type", activeTab);
    if (activeFilter !== "All") params.set("filter", activeFilter);
    if (selectedProperties.size > 0) {
      params.set("properties", Array.from(selectedProperties).join(","));
    }
    if (selectedBeds.size > 0) {
      params.set("beds", Array.from(selectedBeds).join(","));
    }
    if (selectedBaths.size > 0) {
      params.set("baths", Array.from(selectedBaths).join(","));
    }
    if (minPrice !== "0") params.set("minPrice", minPrice);
    if (maxPrice !== "Any") params.set("maxPrice", maxPrice);

    // Navigate to search page
    router.push(`/search?${params.toString()}`);
  };

  // Price options for minimum dropdown
  const minPriceOptions = [
    "0",
    "200,000",
    "225,000",
    "250,000",
    "275,000",
    "300,000",
    "325,000",
    "350,000",
    "375,000",
    "400,000",
    "425,000",
    "450,000",
    "475,000",
    "500,000",
    "550,000",
    "600,000",
    "650,000",
    "700,000",
    "750,000",
    "800,000",
    "850,000",
    "900,000",
    "950,000",
    "1,000,000",
  ];

  // Price options for maximum dropdown (starts with "Any")
  const maxPriceOptions = [
    "Any",
    "400,000",
    "450,000",
    "500,000",
    "550,000",
    "600,000",
    "650,000",
    "700,000",
    "750,000",
    "800,000",
    "850,000",
    "900,000",
    "950,000",
    "1,000,000",
    "1,100,000",
    "1,200,000",
    "1,300,000",
    "1,400,000",
    "1,500,000",
    "1,750,000",
    "2,000,000",
    "2,500,000",
    "3,000,000",
    "4,000,000",
    "5,000,000",
    "10,000,000",
  ];

  // Determine which category is active based on selected properties
  const getActiveCategory = () => {
    if (selectedProperties.size === 0) return "Residential";
    
    const hasCommercial = Array.from(selectedProperties).some((prop) =>
      commercialTypes.includes(prop)
    );
    const hasResidential = Array.from(selectedProperties).some((prop) =>
      residentialTypes.includes(prop)
    );
    
    // If commercial types are selected, show Commercial (even if residential are also selected)
    if (hasCommercial) return "Commercial";
    if (hasResidential) return "Residential";
    return "Residential"; // Default
  };

  const activeCategory = getActiveCategory();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsResidentialOpen(false);
      }
      if (bedsBathsRef.current && !bedsBathsRef.current.contains(event.target as Node)) {
        setIsBedsBathsOpen(false);
      }
      if (priceRef.current && !priceRef.current.contains(event.target as Node)) {
        setIsPriceOpen(false);
      }
      if (minPriceRef.current && !minPriceRef.current.contains(event.target as Node)) {
        setIsMinPriceDropdownOpen(false);
      }
      if (maxPriceRef.current && !maxPriceRef.current.contains(event.target as Node)) {
        setIsMaxPriceDropdownOpen(false);
      }
    };

    if (isResidentialOpen || isBedsBathsOpen || isPriceOpen || isMinPriceDropdownOpen || isMaxPriceDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isResidentialOpen, isBedsBathsOpen, isPriceOpen, isMinPriceDropdownOpen, isMaxPriceDropdownOpen]);

  // Format beds & baths button text
  const getBedsBathsText = () => {
    if (selectedBeds.size === 0 && selectedBaths.size === 0) {
      return "Beds & Baths";
    }

    const bedsText = Array.from(selectedBeds)
      .sort((a, b) => {
        if (a === "Studio") return -1;
        if (b === "Studio") return 1;
        if (a.endsWith("+")) return 1;
        if (b.endsWith("+")) return -1;
        return parseInt(a) - parseInt(b);
      })
      .join(", ");

    const bathsText = Array.from(selectedBaths)
      .sort((a, b) => {
        if (a.endsWith("+")) return 1;
        if (b.endsWith("+")) return -1;
        return parseInt(a) - parseInt(b);
      })
      .join(", ");

    let result = "";
    if (bedsText) {
      result += `${bedsText} Bed${selectedBeds.size > 1 ? "s" : ""}`;
    }
    if (bathsText) {
      if (result) result += " / ";
      result += `${bathsText} Bath${selectedBaths.size > 1 ? "s" : ""}`;
    }

    return result || "Beds & Baths";
  };

  return (
    <section className="relative min-h-[900px] sm:min-h-[700px] flex items-start overflow-hidden">
      {/* Background Image with Blur */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/sectionImage.jpg"
          alt="Modern living room"
          fill
          className="object-cover"
          priority
          sizes="100vw"
        />
        {/* Blur Overlay */}
        <div className="absolute inset-0" />
      </div>

      {/* Content Overlay */}
      <div className="relative z-10 w-full py-8 sm:py-12 md:py-8 lg:py-20">
        <div className="container mx-auto px-3 sm:px-4">
          <div className="max-w-4xl mx-auto">
            {/* Title and Subtitle */}
            <div className="text-center mb-6 sm:mb-8 md:mb-10">
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-3 sm:mb-4">
                Real homes live here
              </h1>
              <p className="text-base sm:text-lg md:text-xl text-gray-700">
                Real Data. Real Brokers. Real Properties.
              </p>
            </div>

            {/* Search Form Container */}
            <div className="bg-white rounded-lg shadow-xl p-4 pb-0 sm:p-6 sm:pb-0 md:p-8 md:pb-0">
              {/* First Row: Buy/Rent Tabs, Location Input, and Search Button */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
                {/* Buy/Rent Tabs - Inside Border */}
                <div className="flex gap-0 border border-gray-300 rounded-lg overflow-hidden">
                  <button
                    onClick={() => setActiveTab("buy")}
                    className={cn(
                      "px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base font-medium transition-colors whitespace-nowrap",
                      activeTab === "buy"
                        ? "bg-[#00A862]/10 text-[#00A862]"
                        : "text-gray-700 hover:bg-gray-100 bg-white"
                    )}
                  >
                    Buy
                  </button>
                  <button
                    onClick={() => setActiveTab("rent")}
                    className={cn(
                      "px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base font-medium transition-colors whitespace-nowrap border-l border-gray-300",
                      activeTab === "rent"
                        ? "bg-[#00A862]/10 text-[#00A862]"
                        : "text-gray-700 hover:bg-gray-100 bg-white"
                    )}
                  >
                    Rent
                  </button>
                </div>

                {/* Location Input */}
                <div className="relative flex-1 min-w-[200px]">
                  <MapPin className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-green-600 h-4 w-4 sm:h-5 sm:w-5 z-10" />
                  <Input
                    type="text"
                    placeholder="Enter location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleSearch();
                      }
                    }}
                    className="pl-10 sm:pl-12 pr-4 h-11 sm:h-12 w-full text-sm sm:text-base border-gray-300 rounded-lg"
                  />
                </div>

                {/* Search Button */}
                <Button 
                  onClick={handleSearch}
                  className="bg-[#00A862] hover:bg-[#008a52] text-white h-11 sm:h-12 px-8 sm:px-12 text-sm sm:text-base font-medium whitespace-nowrap cursor-pointer"
                >
                  Search
                </Button>
              </div>

              {/* Second Row: Filter Buttons and Dropdowns */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2 sm:mb-6">
                {/* Filter Buttons - Inside Border */}
                <div className="flex gap-0 border border-gray-300 rounded-lg overflow-hidden">
                  {(["All", "Ready", "Off-Plan"] as const).map((filter, index) => (
                    <button
                      key={filter}
                      onClick={() => setActiveFilter(filter)}
                      className={cn(
                        "px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap",
                        activeFilter === filter
                          ? "bg-[#00A862]/10 text-[#00A862]"
                          : "bg-white text-gray-700 hover:bg-gray-100",
                        index > 0 && "border-l border-gray-300"
                      )}
                    >
                      {filter}
                    </button>
                  ))}
                </div>

                {/* Dropdowns */}
                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  {/* Residential Dropdown */}
                  <div className="relative" ref={dropdownRef}>
                    <button
                      onClick={() => {
                        // Set the tab to match the active category when opening
                        if (selectedProperties.size > 0) {
                          const hasCommercial = Array.from(selectedProperties).some((prop) =>
                            commercialTypes.includes(prop)
                          );
                          if (hasCommercial) {
                            setPropertyTab("Commercial");
                          } else {
                            setPropertyTab("Residential");
                          }
                        }
                        setIsResidentialOpen(!isResidentialOpen);
                      }}
                      className="px-6 py-2 pr-8 sm:pr-10 border border-gray-300 rounded-lg text-xs sm:text-sm bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#00A862] cursor-pointer whitespace-nowrap flex items-center gap-2"
                    >
                      {activeCategory}
                      {selectedProperties.size > 0 && (
                        <span className="text-[#00A862]">({selectedProperties.size})</span>
                      )}
                      {isResidentialOpen ? (
                        <ChevronUp className="absolute right-2 sm:right-3 top-1/2 transform -translate-y-1/2 h-3 w-3 sm:h-4 sm:w-4 text-gray-400" />
                      ) : (
                        <ChevronDown className="absolute right-2 sm:right-3 top-1/2 transform -translate-y-1/2 h-3 w-3 sm:h-4 sm:w-4 text-gray-400" />
                      )}
                    </button>

                    {/* Property Type Dropdown Menu */}
                    {isResidentialOpen && (
                      <div className="absolute top-full left-0 mt-2 w-[500px] sm:w-[600px] bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                        {/* Tabs */}
                        <div className="flex border-b border-gray-200">
                          <button
                            onClick={() => setPropertyTab("Residential")}
                            className={cn(
                              "flex-1 px-4 py-3 text-sm font-medium transition-colors",
                              propertyTab === "Residential"
                                ? "text-[#00A862] border-b-2 border-[#00A862]"
                                : "text-gray-700 hover:text-[#00A862]"
                            )}
                          >
                            Residential
                          </button>
                          <button
                            onClick={() => setPropertyTab("Commercial")}
                            className={cn(
                              "flex-1 px-4 py-3 text-sm font-medium transition-colors",
                              propertyTab === "Commercial"
                                ? "text-[#00A862] border-b-2 border-[#00A862]"
                                : "text-gray-700 hover:text-[#00A862]"
                            )}
                          >
                            Commercial
                          </button>
                        </div>

                        {/* Property Types Grid */}
                        <div className="p-4">
                          <div className="grid grid-cols-2 gap-2">
                            {(propertyTab === "Residential" ? residentialTypes : commercialTypes).map((type) => {
                              const isSelected = selectedProperties.has(type);
                              return (
                                <button
                                  key={type}
                                  onClick={() => {
                                    const newSelected = new Set(selectedProperties);
                                    if (isSelected) {
                                      newSelected.delete(type);
                                    } else {
                                      newSelected.add(type);
                                    }
                                    setSelectedProperties(newSelected);
                                  }}
                                  className={cn(
                                    "flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors text-left",
                                    isSelected
                                      ? "bg-[#00A862]/10 border-[#00A862] text-[#00A862]"
                                      : "bg-white border-gray-200 text-gray-700 hover:border-gray-300"
                                  )}
                                >
                                  {isSelected ? (
                                    <Check className="h-4 w-4 text-[#00A862]" />
                                  ) : (
                                    <Circle className="h-4 w-4 text-gray-400" />
                                  )}
                                  <span className="text-xs sm:text-sm">{type}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-3 p-4 border-t border-gray-200">
                          <button
                            onClick={() => {
                              setSelectedProperties(new Set());
                            }}
                            className="flex-1 px-4 py-2 border border-[#00A862] text-[#00A862] rounded-lg text-sm font-medium hover:bg-[#00A862]/5 transition-colors"
                          >
                            Reset
                          </button>
                          <button
                            onClick={() => {
                              setIsResidentialOpen(false);
                            }}
                            className="flex-1 px-4 py-2 bg-[#006169] text-white rounded-lg text-sm font-medium hover:bg-[#008a52] transition-colors"
                          >
                            Done
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Beds & Baths Dropdown */}
                  <div className="relative" ref={bedsBathsRef}>
                    <button
                      onClick={() => setIsBedsBathsOpen(!isBedsBathsOpen)}
                      className="px-4 py-2 pr-8 sm:pr-10 border border-gray-300 rounded-lg text-xs sm:text-sm bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#00A862] cursor-pointer whitespace-nowrap"
                    >
                      {getBedsBathsText()}
                      {isBedsBathsOpen ? (
                        <ChevronUp className="absolute right-2 sm:right-3 top-1/2 transform -translate-y-1/2 h-3 w-3 sm:h-4 sm:w-4 text-gray-400" />
                      ) : (
                        <ChevronDown className="absolute right-2 sm:right-3 top-1/2 transform -translate-y-1/2 h-3 w-3 sm:h-4 sm:w-4 text-gray-400" />
                      )}
                    </button>

                    {/* Beds & Baths Dropdown Menu */}
                    {isBedsBathsOpen && (
                      <div className="absolute top-full left-0 mt-2 w-[400px] sm:w-[450px] bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                        <div className="p-4">
                          {/* Beds Section */}
                          <div className="mb-6">
                            <h3 className="text-sm font-semibold text-gray-900 mb-3">Beds</h3>
                            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                              {bedOptions.map((bed) => {
                                const isSelected = selectedBeds.has(bed);
                                return (
                                  <button
                                    key={bed}
                                    onClick={() => {
                                      const newSelected = new Set(selectedBeds);
                                      if (isSelected) {
                                        newSelected.delete(bed);
                                      } else {
                                        newSelected.add(bed);
                                      }
                                      setSelectedBeds(newSelected);
                                    }}
                                    className={cn(
                                      "flex items-center justify-center gap-2 px-3 py-2 rounded-lg border transition-colors text-sm",
                                      isSelected
                                        ? "bg-[#00A862]/10 border-[#00A862] text-[#00A862]"
                                        : "bg-white border-gray-200 text-gray-700 hover:border-gray-300"
                                    )}
                                  >
                                    {isSelected && (
                                      <Check className="h-4 w-4 text-[#00A862]" />
                                    )}
                                    <span>{bed}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Baths Section */}
                          <div className="mb-4">
                            <h3 className="text-sm font-semibold text-gray-900 mb-3">Baths</h3>
                            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                              {bathOptions.map((bath) => {
                                const isSelected = selectedBaths.has(bath);
                                return (
                                  <button
                                    key={bath}
                                    onClick={() => {
                                      const newSelected = new Set(selectedBaths);
                                      if (isSelected) {
                                        newSelected.delete(bath);
                                      } else {
                                        newSelected.add(bath);
                                      }
                                      setSelectedBaths(newSelected);
                                    }}
                                    className={cn(
                                      "flex items-center justify-center gap-2 px-3 py-2 rounded-lg border transition-colors text-sm",
                                      isSelected
                                        ? "bg-[#00A862]/10 border-[#00A862] text-[#00A862]"
                                        : "bg-white border-gray-200 text-gray-700 hover:border-gray-300"
                                    )}
                                  >
                                    {isSelected && (
                                      <Check className="h-4 w-4 text-[#00A862]" />
                                    )}
                                    <span>{bath}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-3 p-4 border-t border-gray-200">
                          <button
                            onClick={() => {
                              setSelectedBeds(new Set());
                              setSelectedBaths(new Set());
                            }}
                            className="flex-1 px-4 py-2 border border-[#00A862] text-[#00A862] rounded-lg text-sm font-medium hover:bg-[#00A862]/5 transition-colors"
                          >
                            Reset
                          </button>
                          <button
                            onClick={() => {
                              setIsBedsBathsOpen(false);
                            }}
                            className="flex-1 px-4 py-2 bg-[#00A862] text-white rounded-lg text-sm font-medium hover:bg-[#008a52] transition-colors"
                          >
                            Done
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Price Dropdown */}
                  <div className="relative" ref={priceRef}>
                    <button
                      onClick={() => setIsPriceOpen(!isPriceOpen)}
                      className="px-4 py-2 pr-8 sm:pr-10 border border-gray-300 rounded-lg text-xs sm:text-sm bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#00A862] cursor-pointer whitespace-nowrap"
                    >
                      Price (AED)
                      {isPriceOpen ? (
                        <ChevronUp className="absolute right-2 sm:right-3 top-1/2 transform -translate-y-1/2 h-3 w-3 sm:h-4 sm:w-4 text-gray-400" />
                      ) : (
                        <ChevronDown className="absolute right-2 sm:right-3 top-1/2 transform -translate-y-1/2 h-3 w-3 sm:h-4 sm:w-4 text-gray-400" />
                      )}
                    </button>

                    {/* Price Dropdown Menu */}
                    {isPriceOpen && (
                      <div className="absolute top-full left-0 mt-2 w-[300px] sm:w-[350px] bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                        <div className="p-2">
                          {/* Minimum and Maximum Price - Side by Side */}
                          <div className="grid grid-cols-2 gap-3 mb-1">
                            {/* Minimum Price */}
                            <div className="relative" ref={minPriceRef}>
                              <label className="block text-sm font-semibold text-gray-900 mb-2">
                                Minimum
                              </label>
                              <Input
                                type="text"
                                value={minPrice}
                                onChange={(e) => setMinPrice(e.target.value)}
                                onFocus={() => setIsMinPriceDropdownOpen(true)}
                                onClick={() => setIsMinPriceDropdownOpen(true)}
                                placeholder="0"
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#00A862] focus:border-[#00A862]"
                              />
                              {/* Minimum Price Dropdown */}
                              {isMinPriceDropdownOpen && (
                                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-[60] max-h-48 overflow-y-auto">
                                  {minPriceOptions.map((option) => {
                                    const isSelected = minPrice === option;
                                    const isHovered = hoveredMinPrice === option;
                                    return (
                                      <button
                                        key={option}
                                        type="button"
                                        onClick={() => {
                                          setMinPrice(option);
                                          setIsMinPriceDropdownOpen(false);
                                        }}
                                        onMouseEnter={() => setHoveredMinPrice(option)}
                                        onMouseLeave={() => setHoveredMinPrice(null)}
                                        className={cn(
                                          "w-full px-3 py-2 text-left text-sm transition-colors",
                                          isSelected || isHovered
                                            ? "bg-[#00A862]/10 text-[#00A862]"
                                            : "text-gray-700 hover:bg-gray-50"
                                        )}
                                      >
                                        {option}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>

                            {/* Maximum Price */}
                            <div className="relative" ref={maxPriceRef}>
                              <label className="block text-sm font-semibold text-gray-900 mb-2">
                                Maximum
                              </label>
                              <Input
                                type="text"
                                value={maxPrice}
                                onChange={(e) => setMaxPrice(e.target.value)}
                                onFocus={() => setIsMaxPriceDropdownOpen(true)}
                                onClick={() => setIsMaxPriceDropdownOpen(true)}
                                placeholder="Any"
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#00A862] focus:border-[#00A862]"
                              />
                              {/* Maximum Price Dropdown */}
                              {isMaxPriceDropdownOpen && (
                                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-[60] max-h-48 overflow-y-auto">
                                  {maxPriceOptions.map((option) => {
                                    const isSelected = maxPrice === option;
                                    const isHovered = hoveredMaxPrice === option;
                                    return (
                                      <button
                                        key={option}
                                        type="button"
                                        onClick={() => {
                                          setMaxPrice(option);
                                          setIsMaxPriceDropdownOpen(false);
                                        }}
                                        onMouseEnter={() => setHoveredMaxPrice(option)}
                                        onMouseLeave={() => setHoveredMaxPrice(null)}
                                        className={cn(
                                          "w-full px-3 py-2 text-left text-sm transition-colors",
                                          isSelected || isHovered
                                            ? "bg-[#00A862]/10 text-[#00A862]"
                                            : "text-gray-700 hover:bg-gray-50"
                                        )}
                                      >
                                        {option}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-3 p-2 border-gray-200">
                          <button
                            onClick={() => {
                              setMinPrice("0");
                              setMaxPrice("Any");
                            }}
                            className="flex-1 px-4 py-2 border border-[#00A862] text-[#00A862] rounded-lg text-sm font-medium hover:bg-[#00A862]/5 transition-colors cursor-pointer bg-white"
                          >
                            Reset
                          </button>
                          <button
                            onClick={() => {
                              setIsPriceOpen(false);
                            }}
                            className="flex-1 px-4 py-2 bg-[#006169] text-white rounded-lg text-sm font-medium hover:bg-[#008a52] transition-colors cursor-pointer"
                          >
                            Done
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Third Row: AI Integration Callout */}
              <div className="mt-1 sm:mt-4 pt-1 sm:pt-4 -mx-4 sm:-mx-6 md:-mx-8 mb-0">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 bg-[#e9f7f0] rounded-b-lg p-3 sm:p-4">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="relative">
                      <MessageCircle className="h-5 w-5 sm:h-6 sm:w-6 text-[#00A862]" fill="#00A862" />
                      <Home className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 h-3 w-3 sm:h-3.5 sm:w-3.5 text-white" />
                    </div>
                    <p className="text-xs sm:text-sm text-gray-700 text-center sm:text-left">
                      Want to find out more about UAE real estate using AI?
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    className="text-[#00A862] hover:text-[#008a52] hover:bg-transparent text-xs sm:text-sm font-medium whitespace-nowrap"
                  >
                    Try BayutGPT →
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

