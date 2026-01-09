export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Mosque {
  id: string;
  name: string;
  distance: number; // in meters
  coordinates?: Coordinates;
  address?: string;
  googleMapsUri?: string;
  isCustom?: boolean;
}

export enum AppMode {
  AUTO = 'AUTO', // Automatically toggle silent
  NOTIFY = 'NOTIFY', // Just send a notification
  MANUAL = 'MANUAL', // User must toggle manually
}

export interface AppSettings {
  mode: AppMode;
  radius: number; // Geofence radius in meters (50-150)
  notificationsEnabled: boolean;
  restoreSound: boolean;
}

export interface LocationState {
  coords: Coordinates | null;
  error: string | null;
  loading: boolean;
}
