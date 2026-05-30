export type Category = 'country' | 'landmark' | 'unesco';

export interface Country {
  id: string;
  name: string;
  code: string;
  continent: string;
}

export interface UnescoSite {
  id: string;
  name: string;
  country: string;
  year: number;
  category: 'Cultural' | 'Natural' | 'Mixed';
  lat: number;
  lng: number;
}

export interface Landmark {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  isCustom: boolean;
}

export interface VisitedState {
  countries: Set<string>;
  unescoSites: Set<string>;
  landmarks: Set<string>;
  customLandmarks: Landmark[];
}

export interface AppState {
  visited: {
    countries: string[];
    unescoSites: string[];
    landmarks: string[];
  };
  customLandmarks: Landmark[];
}

export type TabType = 'map' | 'countries' | 'unesco' | 'landmarks' | 'stats';
