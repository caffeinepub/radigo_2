import { useState, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useActor } from '../hooks/useActor';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Gender, T__1 } from '../backend';
import { MapPin, Navigation, Car, Bike, Shield, Loader2, ArrowLeft } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

// Haversine formula to calculate distance between two coordinates in km
function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Simple geocode approximation for Indian cities (for demo purposes)
// Returns lat/lon based on text input keywords
function approximateCoords(text: string): { latitude: number; longitude: number } | null {
  const lower = text.toLowerCase();
  // Kanpur area defaults with slight variation based on text hash
  const baseLatitude = 26.4499;
  const baseLongitude = 80.3319;
  if (!text.trim()) return null;
  // Generate a small offset based on string length to differentiate pickup/drop
  const offset = (text.length % 10) * 0.005;
  return {
    latitude: baseLatitude + offset,
    longitude: baseLongitude + offset * 0.8,
  };
}

export default function RiderBooking() {
  const navigate = useNavigate();
  const { actor, isFetching: actorFetching } = useActor();
  const queryClient = useQueryClient();

  const [pickupText, setPickupText] = useState('');
  const [dropText, setDropText] = useState('');
  const [vehicleType, setVehicleType] = useState<T__1>(T__1.bike);
  const [preferWomenCaptain, setPreferWomenCaptain] = useState(false);
  const [fareEstimate, setFareEstimate] = useState<{
    totalFare: bigint;
    baseFare: bigint;
    distanceFare: bigint;
    distance: number;
  } | null>(null);
  const [computedDistance, setComputedDistance] = useState<number | null>(null);
  const [bookingError, setBookingError] = useState('');

  // Fetch rider profile to check gender
  const { data: riderProfile } = useQuery({
    queryKey: ['riderProfile'],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getRiderProfile();
    },
    enabled: !!actor && !actorFetching,
  });

  const isFemaleRider = riderProfile?.gender === Gender.female;

  // Auto-calculate distance when both locations are entered
  useEffect(() => {
    if (pickupText.trim() && dropText.trim()) {
      const pickupCoords = approximateCoords(pickupText);
      const dropCoords = approximateCoords(dropText);
      if (pickupCoords && dropCoords) {
        const dist = haversineDistance(
          pickupCoords.latitude,
          pickupCoords.longitude,
          dropCoords.latitude,
          dropCoords.longitude
        );
        // Ensure minimum distance of 0.5 km
        const finalDist = Math.max(dist, 0.5);
        setComputedDistance(finalDist);
      }
    } else {
      setComputedDistance(null);
      setFareEstimate(null);
    }
  }, [pickupText, dropText]);

  // Auto-calculate fare when distance or vehicle type changes
  useEffect(() => {
    if (computedDistance !== null && actor) {
      actor
        .calculateFare({ vehicleType, distance: computedDistance })
        .then((result) => {
          setFareEstimate({
            totalFare: result.totalFare,
            baseFare: result.baseFare,
            distanceFare: result.distanceFare,
            distance: result.distance,
          });
        })
        .catch(() => {
          setFareEstimate(null);
        });
    }
  }, [computedDistance, vehicleType, actor]);

  const bookRideMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Not connected');
      if (!pickupText.trim() || !dropText.trim()) throw new Error('Please enter pickup and drop locations');
      if (!fareEstimate || computedDistance === null) throw new Error('Please wait for fare calculation');

      const pickupCoords = approximateCoords(pickupText) ?? { latitude: 26.4499, longitude: 80.3319 };
      const dropCoords = approximateCoords(dropText) ?? { latitude: 26.455, longitude: 80.337 };

      return actor.bookRide({
        pickupLocation: pickupCoords,
        dropLocation: dropCoords,
        distance: computedDistance,
        fare: fareEstimate.totalFare,
        vehicleType,
        pickupText,
        dropText,
        preferWomenCaptain: isFemaleRider ? preferWomenCaptain : false,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeTrips'] });
      navigate({ to: '/rider/active-ride' });
    },
    onError: (error: Error) => {
      setBookingError(error.message || 'Booking failed. Please try again.');
    },
  });

  const handleBook = () => {
    setBookingError('');
    bookRideMutation.mutate();
  };

  const canBook =
    pickupText.trim() &&
    dropText.trim() &&
    fareEstimate !== null &&
    computedDistance !== null &&
    !bookRideMutation.isPending;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 py-4 flex items-center gap-3">
        <button
          onClick={() => navigate({ to: '/rider/dashboard' })}
          className="p-2 rounded-full hover:bg-muted transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-foreground">Book a Ride</h1>
          <p className="text-sm text-muted-foreground">Enter your route details</p>
        </div>
      </header>

      <div className="max-w-2xl mx-auto p-4 space-y-6">
        {/* Map Preview */}
        <div className="rounded-2xl overflow-hidden border border-border shadow-sm">
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d114688.52!2d80.2319!3d26.4499!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x399c4770b127c46f%3A0x1778302a9fbe7b41!2sKanpur%2C%20Uttar%20Pradesh!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
            width="100%"
            height="220"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Map"
          />
        </div>

        {/* Location Inputs */}
        <div className="radigo-card space-y-4">
          <h2 className="font-semibold text-foreground text-lg">Route Details</h2>

          <div className="space-y-3">
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2">
                <div className="w-3 h-3 rounded-full bg-success border-2 border-background shadow" />
              </div>
              <input
                type="text"
                placeholder="Pickup location (e.g. Civil Lines, Kanpur)"
                value={pickupText}
                onChange={(e) => setPickupText(e.target.value)}
                className="radigo-input pl-9"
              />
            </div>

            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2">
                <MapPin className="w-4 h-4 text-destructive" />
              </div>
              <input
                type="text"
                placeholder="Drop location (e.g. Kidwai Nagar, Kanpur)"
                value={dropText}
                onChange={(e) => setDropText(e.target.value)}
                className="radigo-input pl-9"
              />
            </div>
          </div>

          {/* Auto-computed distance display */}
          {computedDistance !== null && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 rounded-lg px-3 py-2">
              <Navigation className="w-4 h-4 text-primary" />
              <span>
                Estimated distance: <strong className="text-foreground">{computedDistance.toFixed(1)} km</strong>
              </span>
            </div>
          )}
        </div>

        {/* Vehicle Type Selection */}
        <div className="radigo-card space-y-4">
          <h2 className="font-semibold text-foreground text-lg">Choose Vehicle</h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setVehicleType(T__1.bike)}
              className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                vehicleType === T__1.bike
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border bg-card text-muted-foreground hover:border-primary/50'
              }`}
            >
              <Bike className="w-8 h-8" />
              <div className="text-center">
                <div className="font-semibold text-sm">Bike</div>
                <div className="text-xs opacity-75">₹20 base + ₹9/km</div>
              </div>
            </button>

            <button
              onClick={() => setVehicleType(T__1.auto)}
              className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                vehicleType === T__1.auto
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border bg-card text-muted-foreground hover:border-primary/50'
              }`}
            >
              <Car className="w-8 h-8" />
              <div className="text-center">
                <div className="font-semibold text-sm">Auto</div>
                <div className="text-xs opacity-75">₹30 base + ₹13/km</div>
              </div>
            </button>
          </div>
        </div>

        {/* Women Captain Preference - Only for female riders */}
        {isFemaleRider && (
          <div className="radigo-card">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <Label htmlFor="women-captain-toggle" className="font-semibold text-foreground cursor-pointer">
                    Prefer women captain only
                  </Label>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Your ride will be assigned to a verified woman captain for added safety.
                  </p>
                </div>
              </div>
              <Switch
                id="women-captain-toggle"
                checked={preferWomenCaptain}
                onCheckedChange={setPreferWomenCaptain}
              />
            </div>
          </div>
        )}

        {/* Fare Estimate */}
        {fareEstimate && (
          <div className="radigo-card bg-primary/5 border-primary/20">
            <h2 className="font-semibold text-foreground text-lg mb-3">Fare Estimate</h2>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Base fare</span>
                <span className="text-foreground">₹{fareEstimate.baseFare.toString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Distance fare</span>
                <span className="text-foreground">₹{fareEstimate.distanceFare.toString()}</span>
              </div>
              <div className="border-t border-border/50 pt-2 flex justify-between font-bold">
                <span className="text-foreground">Total</span>
                <span className="text-primary text-xl">₹{fareEstimate.totalFare.toString()}</span>
              </div>
            </div>
          </div>
        )}

        {/* Loading fare indicator */}
        {pickupText.trim() && dropText.trim() && !fareEstimate && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground justify-center py-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Calculating fare...</span>
          </div>
        )}

        {/* Error */}
        {bookingError && (
          <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-3 text-sm text-destructive">
            {bookingError}
          </div>
        )}

        {/* Book Button */}
        <button
          onClick={handleBook}
          disabled={!canBook}
          className="radigo-btn-primary w-full py-4 text-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {bookRideMutation.isPending ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Booking...
            </>
          ) : (
            'Book Ride'
          )}
        </button>

        <p className="text-center text-xs text-muted-foreground pb-4">
          Payment is collected by the captain after the ride via UPI QR code.
        </p>
      </div>
    </div>
  );
}
