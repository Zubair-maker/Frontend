"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, Bed, Bath, Square, Heart, ChevronLeft, ChevronRight, Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Property } from "@/types";
import { cn } from "@/lib/utils";

interface PropertyListingCardProps {
  property: Property;
  className?: string;
}

export default function PropertyListingCard({ property, className }: PropertyListingCardProps) {
  const router = useRouter();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  // Use images array if available, otherwise use single image
  const images = property.images && property.images.length > 0 
    ? property.images 
    : [property.image];
  
  const hasMultipleImages = images.length > 1;
  const showCarousel = isHovered && hasMultipleImages;

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const goToImage = (index: number) => {
    setCurrentImageIndex(index);
  };

  // Show up to 5 images in carousel on hover
  const carouselImages = images.slice(0, 5);

  const handleCardClick = () => {
    router.push(`/property/${property.id}`);
  };

  return (
    <div
      className={cn(
        "bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer",
        className
      )}
      onClick={handleCardClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex flex-col sm:flex-row">
        {/* Image Carousel Section */}
        <div className="relative w-full sm:w-80 lg:w-96 h-64 sm:h-auto bg-gray-200 flex-shrink-0">
          <Image
            src={images[currentImageIndex] || property.image}
            alt={property.title}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, 320px"
          />

          {/* Badges Overlay */}
          <div className="absolute top-3 left-3 flex flex-col gap-2 z-10">
            {property.isTruCheck && (
              <div className="bg-white px-2 py-1 rounded flex items-center gap-1 text-xs font-semibold">
                <span className="text-[#00A862]">✓</span>
                <span>TruCheck™</span>
              </div>
            )}
            {property.isOffPlan && (
              <div className="bg-white px-2 py-1 rounded text-xs font-semibold">
                Off-Plan
              </div>
            )}
          </div>

          {/* TruBroker Badge */}
          {property.isTruBroker && property.brokerLogo && (
            <div className="absolute bottom-3 left-3 bg-white px-2 py-1 rounded flex items-center gap-2 z-10">
              <div className="w-6 h-6 rounded-full bg-gray-300 overflow-hidden">
                <Image
                  src={property.brokerLogo}
                  alt={property.brokerName || "Broker"}
                  width={24}
                  height={24}
                  className="object-cover"
                />
              </div>
              <span className="text-xs font-semibold">TruBroker™</span>
            </div>
          )}

          {/* Favorite Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsFavorite(!isFavorite);
            }}
            className="absolute bottom-3 right-3 bg-white rounded-full p-2 hover:bg-gray-100 transition-colors z-10 cursor-pointer"
            aria-label="Save property"
          >
            <Heart
              className={cn(
                "h-5 w-5",
                isFavorite ? "fill-red-500 text-red-500" : "text-gray-600"
              )}
            />
          </button>

          {/* Navigation Arrows - Only show if multiple images */}
          {hasMultipleImages && (
            <>
              <button
                onClick={prevImage}
                className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-1.5 shadow-md transition-all z-10 cursor-pointer"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-4 w-4 text-gray-700" />
              </button>
              <button
                onClick={nextImage}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-1.5 shadow-md transition-all z-10 cursor-pointer"
                aria-label="Next image"
              >
                <ChevronRight className="h-4 w-4 text-gray-700" />
              </button>
            </>
          )}

          {/* Image Carousel on Hover - Shows 5 images */}
          {/* Pagination Dots - Circular indicators (always visible) */}
          {hasMultipleImages && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10">
              {images.slice(0, 5).map((_, index) => (
                <button
                  key={index}
                  onClick={(e) => {
                    e.stopPropagation();
                    goToImage(index);
                  }}
                  className={cn(
                    "rounded-full transition-all duration-300 cursor-pointer",
                    currentImageIndex === index
                      ? "w-2.5 h-2.5 bg-white shadow-lg"
                      : "w-2 h-2 bg-white/60 hover:bg-white/80"
                  )}
                  aria-label={`Go to image ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Content Section */}
        <div className="flex-1 p-4 sm:p-6 flex flex-col">
          {/* Price and Type */}
          <div className="mb-3">
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-2xl sm:text-3xl font-bold text-gray-900">
                {property.price ? `AED ${property.price}` : "Price on request"}
              </span>
            </div>
            <span className="text-sm text-gray-600 capitalize">{property.type}</span>
          </div>

          {/* Features */}
          <div className="flex items-center gap-4 sm:gap-6 mb-3 text-sm text-gray-600">
            {property.bedrooms !== undefined && (
              <div className="flex items-center gap-1">
                <Bed className="h-4 w-4" />
                <span>{property.bedrooms}</span>
              </div>
            )}
            {property.bathrooms !== undefined && (
              <div className="flex items-center gap-1">
                <Bath className="h-4 w-4" />
                <span>{property.bathrooms}</span>
              </div>
            )}
            {property.area && (
              <div className="flex items-center gap-1">
                <Square className="h-4 w-4" />
                <span>Area: {property.area}</span>
              </div>
            )}
          </div>

          {/* Description */}
          {property.description && (
            <p className="text-sm text-gray-700 mb-3 line-clamp-2">
              {property.description}
            </p>
          )}

          {/* Location */}
          <div className="flex items-start gap-1 mb-3 text-sm text-gray-600">
            <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <span className="line-clamp-2">{property.location}</span>
          </div>

          {/* Authenticity Badge */}
          {property.authenticityDate && (
            <div className="mb-3">
              <span className="text-xs text-blue-600">
                + Property authenticity was validated on {property.authenticityDate}
              </span>
            </div>
          )}

          {/* Handover & Payment Plan */}
          <div className="flex flex-wrap gap-3 mb-4">
            {property.handover && (
              <div className="bg-gray-100 px-3 py-1.5 rounded text-sm">
                <span className="font-semibold">HANDOVER </span>
                <span>{property.handover}</span>
              </div>
            )}
            {property.paymentPlan && (
              <div className="bg-gray-100 px-3 py-1.5 rounded text-sm flex items-center gap-1">
                <span className="font-semibold">PAYMENT PLAN </span>
                <span>{property.paymentPlan}</span>
                <button className="text-gray-500 hover:text-gray-700">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.829V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            )}
          </div>

          {/* Contact Buttons */}
          <div className="flex flex-wrap gap-2 mt-auto" onClick={(e) => e.stopPropagation()}>
            <Button
              variant="outline"
              size="sm"
              className="flex-1 sm:flex-initial bg-[#00A862] text-white hover:bg-[#008a52] border-[#00A862] cursor-pointer"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
            >
              <Mail className="h-4 w-4 mr-1" />
              <span className="hidden sm:inline">Email</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex-1 sm:flex-initial bg-[#00A862] text-white hover:bg-[#008a52] border-[#00A862] cursor-pointer"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
            >
              <Phone className="h-4 w-4 mr-1" />
              <span className="hidden sm:inline">Call</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex-1 sm:flex-initial bg-[#00A862] text-white hover:bg-[#008a52] border-[#00A862] cursor-pointer"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
            >
              <svg className="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
              </svg>
              <span className="hidden sm:inline">WhatsApp</span>
            </Button>
          </div>

          {/* Broker Logo */}
          {property.brokerName && (
            <div className="mt-3 pt-3 border-t border-gray-200">
              <div className="flex items-center gap-2">
                {property.brokerLogo && (
                  <Image
                    src={property.brokerLogo}
                    alt={property.brokerName}
                    width={24}
                    height={24}
                    className="object-contain"
                  />
                )}
                <span className="text-xs text-gray-600">{property.brokerName}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

