import apiClient from './axios';

// API Response Types
export interface PropertyAPIResponse {
  id: number;
  title: string;
  location: string;
  price: string;
  bedrooms: number;
  bathrooms: number;
  size: number;
  description: string;
  community: string;
  balcony: boolean;
  type: string;
  purpose: string;
  referenceNo: string;
  completion: string;
  furnishing: string;
  addedOn: string;
  handoverDate: string | null;
  developer: string | null;
  ownership: string | null;
  builtUpArea: number;
  usage: string;
  balconySize: number | null;
  parkingAvailability: boolean;
  buildingName: string;
  totalFloors: number | null;
  swimmingPools: number | null;
  totalParkingSpaces: number | null;
  totalBuildingArea: string | null;
  elevators: number | null;
  images: string[];
  createdAt: string;
  updatedAt: string;
}

export interface PropertiesResponse {
  data?: PropertyAPIResponse[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export interface PropertiesQueryParams {
  type?: string;
  purpose?: string; // "Buy" | "Rent" | "For Sale" | "For Rent"
  bedrooms?: number;
  bathrooms?: number;
  location?: string;
  completion?: string; // "All" | "Ready" | "Off-Plan"
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
}

// Properties API functions
export const propertiesAPI = {
  // Get properties with filters (POST request)
  getProperties: async (params: PropertiesQueryParams = {}): Promise<PropertiesResponse | PropertyAPIResponse[]> => {
    // Map purpose from "Buy"/"Rent" to API format if needed
    const apiParams: PropertiesQueryParams = {
      ...params,
      page: params.page || 1,
      limit: params.limit || 10,
    };

    // If purpose is "Buy" or "Rent", keep it as is (API expects these values)
    // If purpose is "For Sale" or "For Rent", keep as is
    
    const response = await apiClient.post<PropertiesResponse | PropertyAPIResponse[]>('/properties', apiParams);
    return response.data;
  },

  // Get single property by ID
  getPropertyById: async (id: string | number): Promise<PropertyAPIResponse> => {
    const response = await apiClient.get<PropertyAPIResponse>(`/properties/${id}`);
    return response.data;
  },
};

