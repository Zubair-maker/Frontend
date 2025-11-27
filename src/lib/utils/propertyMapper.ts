import { Property } from '@/types';
import { PropertyAPIResponse } from '@/lib/api/properties';

/**
 * Map API property response to Property type used in components
 */
export function mapPropertyFromAPI(apiProperty: PropertyAPIResponse): Property {
  // Map property type from API to Property type
  const mapPropertyType = (type: string): 'apartment' | 'villa' | 'townhouse' | 'land' => {
    const lowerType = type.toLowerCase();
    if (lowerType.includes('villa')) return 'villa';
    if (lowerType.includes('townhouse')) return 'townhouse';
    if (lowerType.includes('land')) return 'land';
    if (lowerType.includes('studio') || lowerType.includes('apartment')) return 'apartment';
    return 'apartment'; // Default to apartment
  };

  // Format price with commas
  const formatPrice = (price: string): string => {
    const numPrice = parseFloat(price);
    if (isNaN(numPrice)) return price;
    return numPrice.toLocaleString('en-US', { maximumFractionDigits: 0 });
  };

  // Format area with sqft
  const formatArea = (size: number): string => {
    return `${size.toLocaleString('en-US')} sqft`;
  };

  // Determine if it's off-plan based on completion
  const isOffPlan = apiProperty.completion === 'Off-Plan';

  // Get first image as main image, or use placeholder
  const mainImage = apiProperty.images && apiProperty.images.length > 0 
    ? apiProperty.images[0] 
    : '/images/propertyImage.webp';

  return {
    id: String(apiProperty.id),
    title: apiProperty.title,
    price: formatPrice(apiProperty.price),
    location: apiProperty.location,
    image: mainImage,
    images: apiProperty.images && apiProperty.images.length > 0 ? apiProperty.images : [mainImage],
    bedrooms: apiProperty.bedrooms,
    bathrooms: apiProperty.bathrooms,
    area: formatArea(apiProperty.size),
    type: mapPropertyType(apiProperty.type),
    handover: apiProperty.handoverDate || undefined,
    description: apiProperty.description,
    isOffPlan: isOffPlan,
    // Note: isTruCheck and isTruBroker are not in API response, 
    // you may need to add them based on your business logic
    isTruCheck: false,
    isTruBroker: false,
    brokerName: apiProperty.developer || undefined,
  };
}

