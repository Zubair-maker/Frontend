"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import {
  MapPin,
  Bed,
  Bath,
  Square,
  Heart,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  Share2,
  Map,
  Play,
  CheckCircle2,
  Info,
  ArrowLeft,
  ChevronRight as ChevronRightIcon,
} from "lucide-react";
import { Property } from "@/types";
import { cn } from "@/lib/utils";
import { propertiesAPI } from "@/lib/api/properties";
import { mapPropertyFromAPI } from "@/lib/utils/propertyMapper";

// Mock data - kept for "Near This Property" section (can be replaced with API call later)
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

export default function PropertyDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const propertyId = params.id as string;
  const [property, setProperty] = useState<Property | null>(null);
  const [apiProperty, setApiProperty] = useState<any>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProperty = async () => {
      if (!propertyId) return;

      setIsLoading(true);
      setError(null);

      try {
        const response = await propertiesAPI.getPropertyById(propertyId);
        const mappedProperty = mapPropertyFromAPI(response);
        setProperty(mappedProperty);
        setApiProperty(response); // Keep original API response for additional fields
      } catch (err: any) {
        console.error("Error fetching property:", err);
        setError(err.response?.data?.message || err.message || "Failed to fetch property details");
        setProperty(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProperty();
  }, [propertyId]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00A862] mx-auto mb-4"></div>
            <p className="text-gray-600">Loading property details...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4 text-gray-900">
              {error || "Property Not Found"}
            </h1>
            <p className="text-gray-600 mb-6">
              {error || "The property you're looking for doesn't exist."}
            </p>
            <div className="flex gap-3 justify-center">
              <Button onClick={() => router.back()} variant="outline">
                Go Back
              </Button>
              <Button onClick={() => router.push("/search")} className="bg-[#00A862] hover:bg-[#008a52] text-white">
                Back to Search
              </Button>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const images = property.images && property.images.length > 0 ? property.images : [property.image];
  const locationParts = property.location.split(",");
  const community = apiProperty?.community || locationParts[0] || property.location;
  const area = locationParts[1] || "";
  const city = locationParts[locationParts.length - 1]?.trim() || "Dubai";

  // Use reference number from API
  const referenceNo = apiProperty?.referenceNo || `Bayut - ${property.id.padStart(6, "0")}-p8p0oG`;
  
  // Format date helper
  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  };
  
  // Format area helper
  const formatAreaValue = (size: number | string | null | undefined): string => {
    if (size === null || size === undefined) return "N/A";
    const numSize = typeof size === 'string' ? parseFloat(size) : size;
    if (isNaN(numSize)) return "N/A";
    return `${numSize.toLocaleString('en-US')} sqft`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />

      <main className="flex-1">
        {/* Breadcrumbs */}
        <div className="bg-white border-b border-gray-200">
          <div className="container mx-auto px-4 py-3">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <button
                onClick={() => router.back()}
                className="hover:text-[#00A862] transition-colors"
              >
                Back to Search
              </button>
              <ChevronRightIcon className="h-4 w-4" />
              <span>
                {apiProperty?.purpose || "For Sale"}: {city} {property.type.charAt(0).toUpperCase() + property.type.slice(1)}s
              </span>
              {area && (
                <>
                  <ChevronRightIcon className="h-4 w-4" />
                  <span>{area.trim()}</span>
                </>
              )}
              {community && (
                <>
                  <ChevronRightIcon className="h-4 w-4" />
                  <span>{community}</span>
                </>
              )}
              <ChevronRightIcon className="h-4 w-4" />
              <span className="text-gray-900">{referenceNo}</span>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Left Side - Main Content */}
            <div className="flex-1">
              {/* Image Gallery */}
              <div className="mb-6">
                <div className="flex gap-4">
                  {/* Main Image */}
                  <div className="flex-1 relative h-[500px] lg:h-[600px] bg-gray-200 rounded-lg overflow-hidden">
                    <Image
                      src={images[currentImageIndex] || property.image}
                      alt={property.title}
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 70vw"
                      priority
                    />

                    {/* Overlay Buttons */}
                    <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
                      {property.isTruCheck && (
                        <div className="bg-white px-3 py-1.5 rounded flex items-center gap-1.5 text-sm font-semibold">
                          <CheckCircle2 className="h-4 w-4 text-[#00A862]" />
                          <span>TruCheck™</span>
                        </div>
                      )}
                      {property.isOffPlan && (
                        <div className="bg-white px-3 py-1.5 rounded text-sm font-semibold">
                          Off-Plan
                        </div>
                      )}
                    </div>

                    <div className="absolute top-4 right-4 flex flex-col gap-2 z-10">
                      <button className="bg-white/90 hover:bg-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-colors">
                        <Map className="h-4 w-4" />
                        Map
                      </button>
                      <button className="bg-white/90 hover:bg-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-colors">
                        <Play className="h-4 w-4" />
                        Request video
                      </button>
                    </div>

                    {/* Navigation Arrows */}
                    {images.length > 1 && (
                      <>
                        <button
                          onClick={() => setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length)}
                          className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-2 shadow-lg transition-all z-10"
                        >
                          <ChevronLeft className="h-5 w-5 text-gray-700" />
                        </button>
                        <button
                          onClick={() => setCurrentImageIndex((prev) => (prev + 1) % images.length)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-2 shadow-lg transition-all z-10"
                        >
                          <ChevronRight className="h-5 w-5 text-gray-700" />
                        </button>
                      </>
                    )}
                  </div>

                  {/* Thumbnail Images */}
                  {images.length > 1 && (
                    <div className="hidden lg:flex flex-col gap-2 w-32">
                      {images.slice(0, 3).map((img, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentImageIndex(index)}
                          className={cn(
                            "relative aspect-square rounded-lg overflow-hidden border-2 transition-all",
                            currentImageIndex === index
                              ? "border-[#00A862]"
                              : "border-transparent hover:border-gray-300"
                          )}
                        >
                          <Image
                            src={img}
                            alt={`${property.title} ${index + 1}`}
                            fill
                            className="object-cover"
                            sizes="128px"
                          />
                        </button>
                      ))}
                      {images.length > 3 && (
                        <button
                          onClick={() => setCurrentImageIndex(3)}
                          className="relative aspect-square rounded-lg overflow-hidden border-2 border-gray-300 hover:border-[#00A862] bg-gray-100 flex items-center justify-center text-xs font-medium text-gray-700"
                        >
                          +{images.length - 3}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Property Overview */}
              <div className="mb-6">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
                  <div className="flex-1">
                    <div className="flex items-baseline gap-3 mb-2">
                      <h1 className="text-3xl font-bold text-gray-900">{property.title}</h1>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600 mb-4">
                      <MapPin className="h-5 w-5" />
                      <span>{property.location}</span>
                    </div>
                    <div className="flex items-baseline gap-2 mb-4">
                      <span className="text-4xl font-bold text-gray-900">AED {property.price}</span>
                    </div>
                    <div className="flex items-center gap-6 text-gray-700 mb-4">
                      {property.bedrooms !== undefined && (
                        <div className="flex items-center gap-2">
                          <Bed className="h-5 w-5" />
                          <span className="font-medium">{property.bedrooms} Bed</span>
                        </div>
                      )}
                      {property.bathrooms !== undefined && (
                        <div className="flex items-center gap-2">
                          <Bath className="h-5 w-5" />
                          <span className="font-medium">{property.bathrooms} Bath</span>
                        </div>
                      )}
                      {property.area && (
                        <div className="flex items-center gap-2">
                          <Square className="h-5 w-5" />
                          <span className="font-medium">{property.area}</span>
                        </div>
                      )}
                    </div>
                    {property.description && (
                      <div className="text-gray-700 mb-4">
                        <p>{property.description}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setIsFavorite(!isFavorite)}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <Heart
                        className={cn(
                          "h-5 w-5",
                          isFavorite ? "fill-red-500 text-red-500" : "text-gray-600"
                        )}
                      />
                    </button>
                    <button
                      onClick={() => {
                        if (navigator.share) {
                          navigator.share({
                            title: property.title,
                            text: property.description,
                            url: window.location.href,
                          });
                        }
                      }}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
                    >
                      <Share2 className="h-5 w-5 text-gray-600" />
                      <span className="hidden sm:inline">Share</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Property Details */}
              <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Property Details</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Community</div>
                    <div className="font-medium text-gray-900">{community}</div>
                  </div>
                  {property.area && (
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Size</div>
                      <div className="font-medium text-gray-900">{property.area}</div>
                    </div>
                  )}
                  {property.bedrooms !== undefined && (
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Bedrooms</div>
                      <div className="font-medium text-gray-900">{property.bedrooms}</div>
                    </div>
                  )}
                  {property.bathrooms !== undefined && (
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Bathrooms</div>
                      <div className="font-medium text-gray-900">{property.bathrooms}</div>
                    </div>
                  )}
                  {apiProperty?.balcony !== undefined && (
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Balcony</div>
                      <div className="font-medium text-gray-900">{apiProperty.balcony ? "Yes" : "No"}</div>
                    </div>
                  )}
                </div>
                <button className="mt-4 text-[#00A862] hover:underline text-sm font-medium">
                  Read More
                </button>
              </div>

              {/* Property Information */}
              <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Property Information</h2>
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">Type</span>
                    <span className="font-medium text-gray-900 capitalize">{property.type}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">Purpose</span>
                    <span className="font-medium text-gray-900">{apiProperty?.purpose || "For Sale"}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">Reference no.</span>
                    <span className="font-medium text-gray-900">{referenceNo}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">Completion</span>
                    <span className="font-medium text-gray-900">
                      {property.isOffPlan ? "Off-Plan" : "Ready"}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">Furnishing</span>
                    <span className="font-medium text-gray-900">{apiProperty?.furnishing || "Unfurnished"}</span>
                  </div>
                  {property.isTruCheck && property.authenticityDate && (
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-gray-600 flex items-center gap-1">
                        TruCheck™ on
                        <Info className="h-4 w-4 text-gray-400" />
                      </span>
                      <span className="font-medium text-gray-900">{property.authenticityDate}</span>
                    </div>
                  )}
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">Added on</span>
                    <span className="font-medium text-gray-900">
                      {apiProperty?.addedOn ? formatDate(apiProperty.addedOn) : "N/A"}
                    </span>
                  </div>
                  {property.handover && (
                    <div className="flex justify-between py-2">
                      <span className="text-gray-600">Handover date</span>
                      <span className="font-medium text-gray-900">{property.handover}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Validated Information */}
              <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle2 className="h-5 w-5 text-[#00A862]" />
                  <h2 className="text-xl font-bold text-gray-900">Validated Information</h2>
                </div>
                <div className="space-y-3">
                  {apiProperty?.developer && (
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-gray-600">Developer</span>
                      <span className="font-medium text-gray-900">{apiProperty.developer}</span>
                    </div>
                  )}
                  {apiProperty?.ownership && (
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-gray-600">Ownership</span>
                      <span className="font-medium text-gray-900">{apiProperty.ownership}</span>
                    </div>
                  )}
                  {apiProperty?.builtUpArea !== undefined && (
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-gray-600">Built-up Area</span>
                      <span className="font-medium text-gray-900">{formatAreaValue(apiProperty.builtUpArea)}</span>
                    </div>
                  )}
                  {apiProperty?.usage && (
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-gray-600">Usage</span>
                      <span className="font-medium text-gray-900">{apiProperty.usage}</span>
                    </div>
                  )}
                  {apiProperty?.balconySize !== null && apiProperty?.balconySize !== undefined && (
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-gray-600">Balcony Size</span>
                      <span className="font-medium text-gray-900">{formatAreaValue(apiProperty.balconySize)}</span>
                    </div>
                  )}
                  {apiProperty?.parkingAvailability !== undefined && (
                    <div className="flex justify-between py-2">
                      <span className="text-gray-600">Parking Availability</span>
                      <span className="font-medium text-gray-900">{apiProperty.parkingAvailability ? "Yes" : "No"}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Building Information */}
              {(apiProperty?.buildingName || apiProperty?.totalFloors !== null || apiProperty?.swimmingPools !== null || 
                apiProperty?.totalParkingSpaces !== null || apiProperty?.totalBuildingArea || apiProperty?.elevators !== null) && (
                <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
                  <div className="flex items-center gap-2 mb-4">
                    <CheckCircle2 className="h-5 w-5 text-[#00A862]" />
                    <h2 className="text-xl font-bold text-gray-900">Building Information</h2>
                  </div>
                  <div className="space-y-3">
                    {apiProperty?.buildingName && (
                      <div className="flex justify-between py-2 border-b border-gray-100">
                        <span className="text-gray-600">Building Name</span>
                        <span className="font-medium text-gray-900">{apiProperty.buildingName}</span>
                      </div>
                    )}
                    {apiProperty?.totalFloors !== null && apiProperty?.totalFloors !== undefined && (
                      <div className="flex justify-between py-2 border-b border-gray-100">
                        <span className="text-gray-600">Total Floors</span>
                        <span className="font-medium text-gray-900">{apiProperty.totalFloors}</span>
                      </div>
                    )}
                    {apiProperty?.swimmingPools !== null && apiProperty?.swimmingPools !== undefined && (
                      <div className="flex justify-between py-2 border-b border-gray-100">
                        <span className="text-gray-600">Swimming Pools</span>
                        <span className="font-medium text-gray-900">{apiProperty.swimmingPools}</span>
                      </div>
                    )}
                    {apiProperty?.totalParkingSpaces !== null && apiProperty?.totalParkingSpaces !== undefined && (
                      <div className="flex justify-between py-2 border-b border-gray-100">
                        <span className="text-gray-600">Total Parking Spaces</span>
                        <span className="font-medium text-gray-900">{apiProperty.totalParkingSpaces}</span>
                      </div>
                    )}
                    {apiProperty?.totalBuildingArea && (
                      <div className="flex justify-between py-2 border-b border-gray-100">
                        <span className="text-gray-600">Total Building Area</span>
                        <span className="font-medium text-gray-900">{formatAreaValue(parseFloat(apiProperty.totalBuildingArea))}</span>
                      </div>
                    )}
                    {apiProperty?.elevators !== null && apiProperty?.elevators !== undefined && (
                      <div className="flex justify-between py-2">
                        <span className="text-gray-600">Elevators</span>
                        <span className="font-medium text-gray-900">{apiProperty.elevators}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Right Sidebar */}
            <aside className="w-full lg:w-96 flex-shrink-0 space-y-6">
              {/* Agent Card */}
              <div className="bg-white border border-gray-200 rounded-lg p-6 sticky top-20">
                {property.isTruBroker && (
                  <div className="flex justify-end mb-3">
                    <span className="bg-[#00A862] text-white text-xs font-semibold px-3 py-1 rounded">
                      TruBroker™
                    </span>
                  </div>
                )}
                {property.brokerLogo && property.brokerName && (
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-16 h-16 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
                      <Image
                        src={property.brokerLogo}
                        alt={property.brokerName}
                        width={64}
                        height={64}
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">{property.brokerName}</div>
                      <div className="flex gap-2 mt-1">
                        <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded">
                          Quality Lister
                        </span>
                        <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded">
                          Responsive Broker
                        </span>
                      </div>
                    </div>
                  </div>
                )}
                <div className="space-y-3 mb-4">
                  <Button className="w-full bg-[#00A862] hover:bg-[#008a52] text-white">
                    <Mail className="h-4 w-4 mr-2" />
                    Email
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full border-[#00A862] text-[#00A862] hover:bg-[#00A862]/10"
                  >
                    <Phone className="h-4 w-4 mr-2" />
                    Call
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full border-[#00A862] text-[#00A862] hover:bg-[#00A862]/10"
                  >
                    <svg className="h-4 w-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                    </svg>
                    WhatsApp
                  </Button>
                </div>
                {property.brokerName && (
                  <div className="pt-4 border-t border-gray-200">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 bg-gray-200 rounded"></div>
                      <span className="text-sm text-gray-700">{property.brokerName}</span>
                    </div>
                    <Link href="#" className="text-sm text-[#00A862] hover:underline">
                      View all properties &gt;
                    </Link>
                  </div>
                )}
              </div>

              {/* Community Information */}
              <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                <div className="relative h-32 bg-gray-200">
                  <Image
                    src={property.image}
                    alt={community}
                    fill
                    className="object-cover"
                    sizes="384px"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-1">{community}</h3>
                  <p className="text-sm text-gray-600">See the community attractions and lifestyle.</p>
                </div>
              </div>

              {/* Useful Links */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Useful Links</h3>
                <div className="space-y-2">
                  <Link href="/search" className="block text-sm text-[#00A862] hover:underline">
                    Properties for sale in {city}
                  </Link>
                  {area && (
                    <Link href="/search" className="block text-sm text-[#00A862] hover:underline">
                      Properties for sale in {area.trim()}
                    </Link>
                  )}
                  <Link href="/search" className="block text-sm text-[#00A862] hover:underline">
                    Properties for sale in {community}
                  </Link>
                  {property.bedrooms !== undefined && (
                    <>
                      <Link href="/search" className="block text-sm text-[#00A862] hover:underline">
                        {property.bedrooms} Bedroom {property.type.charAt(0).toUpperCase() + property.type.slice(1)}s for sale in {city}
                      </Link>
                      {area && (
                        <Link href="/search" className="block text-sm text-[#00A862] hover:underline">
                          {property.bedrooms} Bedroom {property.type.charAt(0).toUpperCase() + property.type.slice(1)}s for sale in {area.trim()}
                        </Link>
                      )}
                      <Link href="/search" className="block text-sm text-[#00A862] hover:underline">
                        {property.bedrooms} Bedroom {property.type.charAt(0).toUpperCase() + property.type.slice(1)}s for sale in {community}
                      </Link>
                    </>
                  )}
                </div>
              </div>

              {/* Near This Property */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Near {community}</h3>
                <div className="space-y-2">
                  {mockProperties
                    .filter((p) => p.id !== propertyId && p.type === property.type)
                    .slice(0, 4)
                    .map((nearby) => (
                      <Link
                        key={nearby.id}
                        href={`/property/${nearby.id}`}
                        className="block text-sm text-[#00A862] hover:underline"
                      >
                        {nearby.title}
                      </Link>
                    ))}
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

