export type LocationVerifyStatus =
  | 'idle'
  | 'checking'
  | 'verified'
  | 'too_far'
  | 'permission_denied'
  | 'unavailable';

export interface LocationVerifyResult {
  status: Exclude<LocationVerifyStatus, 'idle' | 'checking'>;
  distanceMeters?: number;
  coords?: { lat: number; lng: number; accuracy: number };
  errorMessage?: string;
}

export const VISIT_VERIFY_RADIUS_METERS = 3000; // 3 km radius around attraction/district

export function haversineMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function formatDistanceLabel(meters: number, lang: 'uz' | 'en' | 'ru'): string {
  if (meters < 1000) {
    return `${meters} m`;
  }
  const km = (meters / 1000).toFixed(1);
  return lang === 'ru' ? `${km} км` : `${km} km`;
}

export function verifyPlaceVisitByGeolocation(
  targetCoords: [number, number],
  maxRadiusMeters = VISIT_VERIFY_RADIUS_METERS
): Promise<LocationVerifyResult> {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      resolve({
        status: 'unavailable',
        errorMessage: 'Geolocation API is not available in this browser.',
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        const accuracy = Math.round(position.coords.accuracy || 0);
        const distanceMeters = haversineMeters(lat, lng, targetCoords[0], targetCoords[1]);
        const effectiveRadius = maxRadiusMeters + Math.min(accuracy, 1500);

        if (distanceMeters <= effectiveRadius) {
          resolve({
            status: 'verified',
            distanceMeters,
            coords: { lat, lng, accuracy },
          });
        } else {
          resolve({
            status: 'too_far',
            distanceMeters,
            coords: { lat, lng, accuracy },
          });
        }
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          resolve({
            status: 'permission_denied',
            errorMessage: err.message || 'Location permission denied.',
          });
        } else {
          resolve({
            status: 'unavailable',
            errorMessage: err.message || 'Unable to determine GPS location.',
          });
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 60000,
      }
    );
  });
}
