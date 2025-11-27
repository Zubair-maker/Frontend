export interface Property {
  id: string;
  title: string;
  price?: string;
  location: string;
  image: string;
  images?: string[]; // Array of images for carousel
  bedrooms?: number;
  bathrooms?: number;
  area?: string;
  type: 'apartment' | 'villa' | 'townhouse' | 'land';
  handover?: string;
  paymentPlan?: string;
  description?: string;
  isTruCheck?: boolean;
  isOffPlan?: boolean;
  isTruBroker?: boolean;
  brokerName?: string;
  brokerLogo?: string;
  authenticityDate?: string;
}

export interface Location {
  id: string;
  name: string;
  propertyCount?: number;
  image?: string;
}

export interface Project {
  id: string;
  name: string;
  developer: string;
  location: string;
  image: string;
  startingPrice: string;
  completionDate?: string;
}

