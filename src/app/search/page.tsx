"use client";

import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import PropertyListingCard from "@/components/cards/PropertyListingCard";
import { Property } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { List, Map, ChevronDown, ChevronUp, MapPin, SlidersHorizontal, Menu, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { propertiesAPI, PropertiesQueryParams, PropertyAPIResponse, PropertiesResponse } from "@/lib/api/properties";
import { mapPropertyFromAPI } from "@/lib/utils/propertyMapper";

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

// Mock data - replace with API calls
const mockProperties: Property[] = [
  {
    id: "1",
    title: "Binghatti Starlight",
    price: "1,370,000",
    location: "Binghatti Starlight, Dubai Healthcare City Phase 2, Al Jaddaf, Dubai",
    image: "/images/propertyImage.webp",
    images: [
      "/images/propertyImage.webp",
      "/images/propertyImage.webp",
      "/images/propertyImage.webp",
      "/images/propertyImage.webp",
      "/images/propertyImage.webp",
    ],
    type: "apartment",
    bedrooms: 1,
    bathrooms: 2,
    area: "757 sqft",
    handover: "Q1 2026",
    paymentPlan: "70/30",
    description: "What You See Is What You Pay. Guaranteed | Limited-Time Offer | High Investment Returns",
    isTruCheck: true,
    isOffPlan: true,
    isTruBroker: true,
    brokerName: "KOMMANDA REAL ESTATE",
    brokerLogo: "/images/propertyImage.webp",
    authenticityDate: "26th of November",
  },
  {
    id: "2",
    title: "The Central Downtown Tower C",
    price: "2,500,000",
    location: "The Central Downtown Tower C, The Central, Dubai",
    image: "/images/propertyImage.webp",
    images: [
      "/images/propertyImage.webp",
      "/images/propertyImage.webp",
      "/images/propertyImage.webp",
      "/images/propertyImage.webp",
      "/images/propertyImage.webp",
    ],
    type: "apartment",
    bedrooms: 2,
    bathrooms: 2,
    area: "1,200 sqft",
    handover: "Q1 2028",
    paymentPlan: "80/20",
    description: "Luxury apartment in the heart of Downtown Dubai",
    isTruCheck: true,
    isOffPlan: true,
  },
  {
    id: "3",
    title: "Avelia",
    price: "3,800,000",
    location: "Avelia, The Valley by Emaar, Dubai",
    image: "/images/propertyImage.webp",
    images: [
      "/images/propertyImage.webp",
      "/images/propertyImage.webp",
      "/images/propertyImage.webp",
    ],
    type: "villa",
    bedrooms: 4,
    bathrooms: 4,
    area: "3,500 sqft",
    handover: "Q4 2029",
    paymentPlan: "60/40",
    description: "Spacious villa in a premium community",
    isTruCheck: true,
  },
  {
    id: "4",
    title: "The First Collection",
    price: "1,950,000",
    location: "The First Collection, Business Bay, Dubai",
    image: "/images/propertyImage.webp",
    images: [
      "/images/propertyImage.webp",
      "/images/propertyImage.webp",
    ],
    type: "apartment",
    bedrooms: 2,
    bathrooms: 2,
    area: "1,100 sqft",
    handover: "Q4 2027",
    description: "Modern apartment with stunning views",
    isOffPlan: true,
  },
  {
    id: "5",
    title: "Sobha Hartland",
    price: "4,200,000",
    location: "Sobha Hartland, Mohammed Bin Rashid City",
    image: "/images/propertyImage.webp",
    images: [
      "/images/propertyImage.webp",
      "/images/propertyImage.webp",
      "/images/propertyImage.webp",
      "/images/propertyImage.webp",
    ],
    type: "villa",
    bedrooms: 5,
    bathrooms: 5,
    area: "4,200 sqft",
    handover: "Q3 2029",
    paymentPlan: "70/30",
    description: "Premium villa in exclusive community",
    isTruCheck: true,
    isTruBroker: true,
    brokerName: "PREMIUM REAL ESTATE",
  },
];

const uaeLocations = [
  { name: "Dubai", count: 130348 },
  { name: "Ajman", count: 79165 },
  { name: "Sharjah", count: 58766 },
];

export default function SearchPage() {
  const searchParams = useSearchParams();
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [selectedLocation, setSelectedLocation] = useState("Dubai");
  const [sortBy, setSortBy] = useState("Popular");
  const [activeTab, setActiveTab] = useState<"buy" | "rent">("buy");
  const [activeFilter, setActiveFilter] = useState<"All" | "Ready" | "Off-Plan">("All");
  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [isSortDropdownOpen, setIsSortDropdownOpen] = useState(false);
  const sortDropdownRef = useRef<HTMLDivElement>(null);
  
  // Filter states
  const [isResidentialOpen, setIsResidentialOpen] = useState(false);
  const [propertyTab, setPropertyTab] = useState<"Residential" | "Commercial">("Residential");
  const [selectedProperties, setSelectedProperties] = useState<Set<string>>(new Set());
  const [isBedsBathsOpen, setIsBedsBathsOpen] = useState(false);
  const [selectedBeds, setSelectedBeds] = useState<Set<string>>(new Set());
  const [selectedBaths, setSelectedBaths] = useState<Set<string>>(new Set());
  const residentialDropdownRef = useRef<HTMLDivElement>(null);
  const bedsBathsDropdownRef = useRef<HTMLDivElement>(null);

  // Determine active category label
  const getActiveCategory = () => {
    if (selectedProperties.size === 0) return "Residential";
    
    const hasCommercial = Array.from(selectedProperties).some((prop) =>
      commercialTypes.includes(prop)
    );
    const hasResidential = Array.from(selectedProperties).some((prop) =>
      residentialTypes.includes(prop)
    );
    
    if (hasCommercial && hasResidential) return "Mixed";
    if (hasCommercial) return "Commercial";
    return "Residential";
  };

  const activeCategory = getActiveCategory();
  
  // Properties state
  const [properties, setProperties] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const sortOptions = [
    "Popular",
    "TruCheck™ first",
    "Newest",
    "Lowest Price",
    "Highest Price",
  ];

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (sortDropdownRef.current && !sortDropdownRef.current.contains(event.target as Node)) {
        setIsSortDropdownOpen(false);
      }
      if (residentialDropdownRef.current && !residentialDropdownRef.current.contains(event.target as Node)) {
        setIsResidentialOpen(false);
      }
      if (bedsBathsDropdownRef.current && !bedsBathsDropdownRef.current.contains(event.target as Node)) {
        setIsBedsBathsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Initialize filters from URL params
  useEffect(() => {
    const typeParam = searchParams.get("type");
    const filterParam = searchParams.get("filter");
    const bedsParam = searchParams.get("beds");
    const bathsParam = searchParams.get("baths");
    const propertiesParam = searchParams.get("properties");
    
    if (typeParam === "rent" || typeParam === "buy") {
      setActiveTab(typeParam);
    }
    
    if (filterParam === "Ready" || filterParam === "Off-Plan") {
      setActiveFilter(filterParam);
    }

    // Initialize beds
    if (bedsParam) {
      const bedsArray = bedsParam.split(",");
      setSelectedBeds(new Set(bedsArray));
    }

    // Initialize baths
    if (bathsParam) {
      const bathsArray = bathsParam.split(",");
      setSelectedBaths(new Set(bathsArray));
    }

    // Initialize property types
    if (propertiesParam) {
      const propertiesArray = propertiesParam.split(",");
      setSelectedProperties(new Set(propertiesArray));
      
      // Set the tab based on selected properties
      const hasCommercial = propertiesArray.some((prop) => commercialTypes.includes(prop));
      if (hasCommercial) {
        setPropertyTab("Commercial");
      } else {
        setPropertyTab("Residential");
      }
    }
  }, [searchParams]);

  // Fetch properties from API
  useEffect(() => {
    const fetchProperties = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // Build query parameters from search params and current filters
        const queryParams: PropertiesQueryParams = {
          page: currentPage,
          limit: 10,
        };

        // Add location filter
        if (location) {
          queryParams.location = location;
        }

        // Add purpose filter (buy = "Buy", rent = "Rent")
        if (activeTab === "buy") {
          queryParams.purpose = "Buy";
        } else if (activeTab === "rent") {
          queryParams.purpose = "Rent";
        }

        // Add completion filter
        if (activeFilter === "Ready") {
          queryParams.completion = "Ready";
        } else if (activeFilter === "Off-Plan") {
          queryParams.completion = "Off-Plan";
        } else {
          queryParams.completion = "All";
        }

        // Add filters from URL params
        const typeParam = searchParams.get("type");
        const filterParam = searchParams.get("filter");
        const minPriceParam = searchParams.get("minPrice");
        const maxPriceParam = searchParams.get("maxPrice");
        const bedsParam = searchParams.get("beds");
        const bathsParam = searchParams.get("baths");
        const propertiesParam = searchParams.get("properties");

        // Handle price filters
        if (minPriceParam) {
          const minPrice = parseFloat(minPriceParam.replace(/,/g, ""));
          if (!isNaN(minPrice)) {
            queryParams.minPrice = minPrice;
          }
        }
        if (maxPriceParam && maxPriceParam !== "Any") {
          const maxPrice = parseFloat(maxPriceParam.replace(/,/g, ""));
          if (!isNaN(maxPrice)) {
            queryParams.maxPrice = maxPrice;
          }
        }

        // Handle bedrooms from state or URL
        const bedsToUse = selectedBeds.size > 0 ? Array.from(selectedBeds) : (bedsParam ? bedsParam.split(",") : []);
        if (bedsToUse.length > 0 && bedsToUse[0] !== "Studio") {
          const bedrooms = parseInt(bedsToUse[0]);
          if (!isNaN(bedrooms)) {
            queryParams.bedrooms = bedrooms;
          }
        }

        // Handle bathrooms from state or URL
        const bathsToUse = selectedBaths.size > 0 ? Array.from(selectedBaths) : (bathsParam ? bathsParam.split(",") : []);
        if (bathsToUse.length > 0) {
          const bathrooms = parseInt(bathsToUse[0]);
          if (!isNaN(bathrooms)) {
            queryParams.bathrooms = bathrooms;
          }
        }

        // Handle property type from state or URL
        const propertiesToUse = selectedProperties.size > 0 ? Array.from(selectedProperties) : (propertiesParam ? propertiesParam.split(",") : []);
        if (propertiesToUse.length > 0) {
          // Take first property type as the type filter
          queryParams.type = propertiesToUse[0];
        }

        // Fetch properties using POST request
        const response = await propertiesAPI.getProperties(queryParams);
        
        // Handle response - could be array directly or object with data property
        let propertiesData: PropertyAPIResponse[] = [];
        let paginationData = {
          page: currentPage,
          limit: 10,
          total: 0,
          totalPages: 1,
          hasNextPage: false,
          hasPreviousPage: false,
        };

        if (Array.isArray(response)) {
          // If response is directly an array
          propertiesData = response;
          paginationData.total = response.length;
        } else {
          // If response is an object
          const responseObj = response as PropertiesResponse;
          if (responseObj.data) {
            propertiesData = responseObj.data;
            if (responseObj.pagination) {
              paginationData = responseObj.pagination;
            } else {
              paginationData.total = responseObj.data.length;
            }
          }
        }
        
        // Map API response to Property type
        const mappedProperties = propertiesData.map(mapPropertyFromAPI);
        setProperties(mappedProperties);
        setPagination(paginationData);
      } catch (err: any) {
        console.error("Error fetching properties:", err);
        setError(err.response?.data?.message || err.message || "Failed to fetch properties");
        setProperties([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProperties();
  }, [searchParams, location, activeTab, activeFilter, currentPage, selectedBeds, selectedBaths, selectedProperties]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [location, activeTab, activeFilter, searchParams]);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      
      <main className="flex-1">
        {/* Search Bar Section */}
        <div className="bg-white border-b border-gray-200 sticky top-16 z-40">
          <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-4">
            {/* First Row: Buy/Rent Tabs, Location Input */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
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
                  className="pl-10 sm:pl-12 pr-4 h-11 sm:h-12 w-full text-sm sm:text-base border-gray-300 rounded-lg"
                />
              </div>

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

              {/* Residential Dropdown */}
              <div className="relative" ref={residentialDropdownRef}>
                <button
                  onClick={() => {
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
                  className="px-4 py-2 pr-8 border border-gray-300 rounded-lg text-xs sm:text-sm bg-white text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#00A862] cursor-pointer whitespace-nowrap flex items-center gap-2"
                >
                  {selectedProperties.size > 0 ? (
                    <>
                      {activeCategory}
                      <span className="text-[#00A862]">({selectedProperties.size})</span>
                    </>
                  ) : (
                    activeCategory
                  )}
                  {isResidentialOpen ? (
                    <ChevronUp className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  ) : (
                    <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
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
                                setCurrentPage(1); // Reset to page 1 when filter changes
                              }}
                              className={cn(
                                "flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors text-sm",
                                isSelected
                                  ? "bg-[#00A862]/10 border-[#00A862] text-[#00A862]"
                                  : "bg-white border-gray-200 text-gray-700 hover:border-gray-300"
                              )}
                            >
                              {isSelected && (
                                <Check className="h-4 w-4 text-[#00A862]" />
                              )}
                              <span>{type}</span>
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
                          setCurrentPage(1);
                        }}
                        className="flex-1 px-4 py-2 border border-[#00A862] text-[#00A862] rounded-lg text-sm font-medium hover:bg-[#00A862]/5 transition-colors"
                      >
                        Reset
                      </button>
                      <button
                        onClick={() => {
                          setIsResidentialOpen(false);
                          setCurrentPage(1);
                        }}
                        className="flex-1 px-4 py-2 bg-[#00A862] text-white rounded-lg text-sm font-medium hover:bg-[#008a52] transition-colors"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Beds & Baths Dropdown */}
              <div className="relative" ref={bedsBathsDropdownRef}>
                <button
                  onClick={() => setIsBedsBathsOpen(!isBedsBathsOpen)}
                  className="px-4 py-2 pr-8 border border-gray-300 rounded-lg text-xs sm:text-sm bg-white text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#00A862] cursor-pointer whitespace-nowrap flex items-center gap-2"
                >
                  Beds & Baths
                  {(selectedBeds.size > 0 || selectedBaths.size > 0) && (
                    <span className="text-[#00A862]">({selectedBeds.size + selectedBaths.size})</span>
                  )}
                  {isBedsBathsOpen ? (
                    <ChevronUp className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  ) : (
                    <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  )}
                </button>

                {/* Beds & Baths Dropdown Menu */}
                {isBedsBathsOpen && (
                  <div className="absolute top-full left-0 mt-2 w-[400px] sm:w-[500px] bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                    <div className="p-4">
                      {/* Beds Section */}
                      <div className="mb-4">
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
                                  setCurrentPage(1);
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
                                  setCurrentPage(1);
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
                          setCurrentPage(1);
                        }}
                        className="flex-1 px-4 py-2 border border-[#00A862] text-[#00A862] rounded-lg text-sm font-medium hover:bg-[#00A862]/5 transition-colors"
                      >
                        Reset
                      </button>
                      <button
                        onClick={() => {
                          setIsBedsBathsOpen(false);
                          setCurrentPage(1);
                        }}
                        className="flex-1 px-4 py-2 bg-[#00A862] text-white rounded-lg text-sm font-medium hover:bg-[#008a52] transition-colors"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* More Filters Button */}
              <Button
                variant="outline"
                className="border-gray-300 text-gray-700 hover:bg-gray-50 text-xs sm:text-sm whitespace-nowrap"
              >
                <SlidersHorizontal className="h-4 w-4 mr-1" />
                More Filters
              </Button>
            </div>

            {/* Additional Filter Options */}
            <div className="flex flex-wrap items-center justify-between gap-3 mt-3 pt-3 border-gray-200">
              <div className="flex flex-wrap items-center gap-3">
                <button className="flex items-center gap-1.5 px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                  <span>TruCheck™ listings first</span>
                  <svg className="w-4 h-4 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.829V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                  </svg>
                </button>
                <button className="flex items-center gap-1.5 px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                  <span>Properties with floor plans</span>
                  <svg className="w-4 h-4 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.829V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
              
              {/* Save Search Link */}
              <a
                href="#"
                className="text-sm text-[#00A862] hover:underline whitespace-nowrap font-medium"
              >
                Save Search
              </a>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="container mx-auto px-3 sm:px-4 py-6 sm:py-8">
          <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
            {/* Left Side - Main Content */}
            <div className="flex-1">
              {/* Page Title and Sort/View Options */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4 sm:mb-6">
                {/* Page Title */}
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                  Properties for sale in UAE
                </h1>

                {/* Sort and View Options */}
                <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
                  {/* Sort Dropdown */}
                  <div className="relative" ref={sortDropdownRef}>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsSortDropdownOpen(!isSortDropdownOpen)}
                      className="border-gray-300 text-gray-700 bg-white hover:bg-gray-50"
                    >
                      <Menu className="h-4 w-4 mr-1" />
                      {sortBy}
                      {isSortDropdownOpen ? (
                        <ChevronUp className="h-4 w-4 ml-1" />
                      ) : (
                        <ChevronDown className="h-4 w-4 ml-1" />
                      )}
                    </Button>

                    {/* Sort Dropdown Menu */}
                    {isSortDropdownOpen && (
                      <div className="absolute top-full left-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                        <div className="py-1">
                          {sortOptions.map((option) => (
                            <button
                              key={option}
                              onClick={() => {
                                setSortBy(option);
                                setIsSortDropdownOpen(false);
                              }}
                              className={cn(
                                "w-full px-4 py-2 text-left text-sm transition-colors",
                                sortBy === option
                                  ? "bg-[#e9f7f0] text-[#00A862]"
                                  : "text-gray-700 hover:bg-gray-50"
                              )}
                            >
                              {option}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* View Options */}
                  <div className="flex items-center gap-0 border border-gray-300 rounded-lg overflow-hidden bg-white">
                    <button
                      onClick={() => setViewMode("list")}
                      className={cn(
                        "px-3 py-2 transition-colors flex items-center gap-1.5",
                        viewMode === "list"
                          ? "bg-[#00A862] text-white"
                          : "bg-white text-gray-700 hover:bg-gray-100"
                      )}
                      aria-label="List view"
                    >
                      <List className="h-4 w-4" />
                      <span className="text-sm font-medium">List</span>
                    </button>
                    <button
                      onClick={() => setViewMode("map")}
                      className={cn(
                        "px-3 py-2 transition-colors border-l border-gray-300 flex items-center gap-1.5",
                        viewMode === "map"
                          ? "bg-[#00A862] text-white"
                          : "bg-white text-gray-700 hover:bg-gray-100"
                      )}
                      aria-label="Map view"
                    >
                      <Map className="h-4 w-4" />
                      <span className="text-sm font-medium">Map</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Location Tabs */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-4 mb-4 sm:mb-6 pb-4 border-b border-gray-200 bg-white rounded-lg px-3 sm:px-4 py-2 sm:py-3">
                {uaeLocations.map((location) => (
                  <button
                    key={location.name}
                    onClick={() => setSelectedLocation(location.name)}
                    className={cn(
                      "text-sm font-medium transition-colors",
                      selectedLocation === location.name
                        ? "text-[#00A862]"
                        : "text-blue-600 hover:text-blue-700"
                    )}
                  >
                    <span className="text-blue-600">{location.name}</span>
                    <span className="text-gray-600"> ({location.count.toLocaleString()})</span>
                  </button>
                ))}
                <a
                  href="#"
                  className="ml-auto text-sm text-blue-600 hover:underline whitespace-nowrap font-medium"
                >
                  VIEW ALL LOCATIONS
                </a>
              </div>

              {/* Property Listings */}
              {viewMode === "list" ? (
                <>
                  {isLoading ? (
                    <div className="flex items-center justify-center py-12">
                      <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00A862] mx-auto mb-4"></div>
                        <p className="text-gray-600">Loading properties...</p>
                      </div>
                    </div>
                  ) : error ? (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                      <p className="text-red-600 mb-4">{error}</p>
                      <Button
                        onClick={() => window.location.reload()}
                        className="bg-[#00A862] hover:bg-[#008a52] text-white"
                      >
                        Try Again
                      </Button>
                    </div>
                  ) : properties.length === 0 ? (
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-12 text-center">
                      <p className="text-gray-600 text-lg mb-2">No properties found</p>
                      <p className="text-gray-500">Try adjusting your search criteria</p>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-4 sm:space-y-6">
                        {properties.map((property) => (
                          <PropertyListingCard key={property.id} property={property} />
                        ))}
                      </div>
                      
                      {/* Pagination */}
                      {pagination.totalPages > 1 && (
                        <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200">
                          <div className="text-sm text-gray-600">
                            Showing {((pagination.page - 1) * pagination.limit) + 1} to{" "}
                            {Math.min(pagination.page * pagination.limit, pagination.total)} of{" "}
                            {pagination.total} properties
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              onClick={() => setCurrentPage(prev => prev - 1)}
                              disabled={!pagination.hasPreviousPage || isLoading}
                              className="border-gray-300"
                            >
                              Previous
                            </Button>
                            <div className="text-sm text-gray-600 px-4">
                              Page {pagination.page} of {pagination.totalPages}
                            </div>
                            <Button
                              variant="outline"
                              onClick={() => setCurrentPage(prev => prev + 1)}
                              disabled={!pagination.hasNextPage || isLoading}
                              className="border-gray-300"
                            >
                              Next
                            </Button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </>
              ) : (
                <div className="bg-gray-200 rounded-lg h-[600px] flex items-center justify-center">
                  <p className="text-gray-500">Map view coming soon</p>
                </div>
              )}
            </div>

            {/* Right Sidebar */}
            <aside className="w-full lg:w-80 flex-shrink-0 space-y-4">
              {/* Find Homes by Drive Time */}
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <h3 className="font-semibold text-gray-900 mb-3">Find Homes by Drive Time</h3>
                <div className="bg-gray-100 rounded-lg h-48 flex items-center justify-center">
                  <p className="text-sm text-gray-500">Map widget</p>
                </div>
              </div>

              {/* Sell or Rent Your Property */}
              <div className="bg-[#00A862] rounded-lg p-4 text-white">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-red-500 text-white text-xs font-semibold px-2 py-0.5 rounded uppercase">
                    NEW
                  </span>
                </div>
                <h3 className="font-semibold mb-2">Sell or Rent Your Property</h3>
                <p className="text-sm mb-4 opacity-90">
                  Connect with a trusted agent to secure the best deal, faster.
                </p>
                <Button
                  variant="outline"
                  className="w-full bg-white text-[#00A862] hover:bg-gray-100 border-white"
                >
                  Get Started →
                </Button>
              </div>

              {/* Alert Me */}
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-sm text-gray-700 mb-3">
                  Be the first to hear about new properties
                </p>
                <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                  <svg className="h-4 w-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
                  </svg>
                  ALERT ME OF NEW PROPERTIES
                </Button>
              </div>

              {/* Recommended Searches */}
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <h3 className="font-semibold text-gray-900 mb-3">Recommended searches</h3>
                <div className="space-y-2">
                  <a href="#" className="block text-sm text-[#00A862] hover:underline">
                    Apartments for sale in Dubai
                  </a>
                  <a href="#" className="block text-sm text-[#00A862] hover:underline">
                    Villas for sale in Dubai
                  </a>
                  <a href="#" className="block text-sm text-[#00A862] hover:underline">
                    Off-plan properties in Dubai
                  </a>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

