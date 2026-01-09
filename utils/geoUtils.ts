import { Coordinates } from '../types';

export const calculateNewCoordinates = (
  start: Coordinates,
  dxMeters: number,
  dyMeters: number
): Coordinates => {
  const earthRadius = 6378137; // Earth's radius in meters

  const dLat = (dyMeters / earthRadius) * (180 / Math.PI);
  const dLon =
    (dxMeters / (earthRadius * Math.cos((start.latitude * Math.PI) / 180))) *
    (180 / Math.PI);

  return {
    latitude: start.latitude + dLat,
    longitude: start.longitude + dLon,
  };
};
