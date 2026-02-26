import React, { useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import ProtectedRoute from '../components/ProtectedRoute';
import { useGetCurrentTrip, useUpdateGPS, useUpdateTripStatus } from '../hooks/useQueries';
import { T, T__1 } from '../backend';
import {
    MapPin,
    Navigation,
    Bike,
    Car,
    IndianRupee,
    Loader2,
    CheckCircle,
    MapPinned,
    QrCode,
    ChevronRight,
    Play,
    Square,
} from 'lucide-react';

const KANPUR_LAT = 26.4499;
const KANPUR_LNG = 80.3319;

function CaptainActiveRideContent() {
    const navigate = useNavigate();
    const { data: currentTrip, isLoading } = useGetCurrentTrip();
    const updateGPS = useUpdateGPS();
    const updateTripStatus = useUpdateTripStatus();
    const [gpsSuccess, setGpsSuccess] = useState(false);
    const [gpsError, setGpsError] = useState('');

    const captainLat = currentTrip?.pickupLocation.latitude ?? KANPUR_LAT;
    const captainLng = currentTrip?.pickupLocation.longitude ?? KANPUR_LNG;
    const mapSrc = `https://maps.google.com/maps?q=${captainLat},${captainLng}&z=15&output=embed`;

    const handleUpdateGPS = async () => {
        if (!currentTrip) return;
        setGpsSuccess(false);
        setGpsError('');

        try {
            let location = { latitude: KANPUR_LAT, longitude: KANPUR_LNG };
            if (navigator.geolocation) {
                await new Promise<void>((resolve) => {
                    navigator.geolocation.getCurrentPosition(
                        (pos) => {
                            location = {
                                latitude: pos.coords.latitude,
                                longitude: pos.coords.longitude,
                            };
                            resolve();
                        },
                        () => resolve(),
                        { timeout: 5000 }
                    );
                });
            }
            await updateGPS.mutateAsync({ tripId: currentTrip.tripId, location });
            setGpsSuccess(true);
            setTimeout(() => setGpsSuccess(false), 3000);
        } catch (err) {
            setGpsError('Failed to update location. Please try again.');
        }
    };

    const handleStartRide = async () => {
        if (!currentTrip) return;
        try {
            await updateTripStatus.mutateAsync({ tripId: currentTrip.tripId, status: T.ongoing });
        } catch {
            // ignore
        }
    };

    const handleCompleteRide = async () => {
        if (!currentTrip) return;
        try {
            await updateTripStatus.mutateAsync({ tripId: currentTrip.tripId, status: T.completed });
            navigate({ to: '/captain/dashboard' });
        } catch {
            // ignore
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <Loader2 className="w-8 h-8 animate-spin text-secondary" />
                    <p className="text-muted-foreground text-sm">Loading ride details...</p>
                </div>
            </div>
        );
    }

    if (!currentTrip) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center px-4">
                <div className="text-center max-w-sm">
                    <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                        <Navigation className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <h2 className="font-display text-xl font-bold text-foreground mb-2">No Active Ride</h2>
                    <p className="text-muted-foreground text-sm mb-4">
                        You don't have an active ride right now. Wait for a booking request.
                    </p>
                    <Link to="/captain/dashboard" className="radigo-btn-secondary inline-flex items-center gap-2">
                        Go to Dashboard
                        <ChevronRight className="w-4 h-4" />
                    </Link>
                </div>
            </div>
        );
    }

    const statusLabel: Record<string, string> = {
        searching: 'New Booking – Waiting to start',
        ongoing: 'Ride in progress',
        completed: 'Ride completed',
        cancelled: 'Ride cancelled',
    };

    const statusColor: Record<string, string> = {
        searching: 'text-primary',
        ongoing: 'text-green-600',
        completed: 'text-secondary',
        cancelled: 'text-destructive',
    };

    return (
        <div className="max-w-5xl mx-auto px-4 py-8">
            <div className="mb-6">
                <h1 className="font-display text-2xl font-bold text-foreground">Active Ride</h1>
                <p className={`text-sm font-medium mt-0.5 ${statusColor[currentTrip.status] ?? 'text-muted-foreground'}`}>
                    {statusLabel[currentTrip.status] ?? currentTrip.status}
                </p>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
                {/* Map */}
                <div className="radigo-card p-0 overflow-hidden">
                    <div className="p-3 border-b border-border/60 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-secondary" />
                            <span className="text-sm font-medium text-foreground">Route Map – Kanpur</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                            <span className="text-xs text-muted-foreground">Live</span>
                        </div>
                    </div>
                    <div style={{ height: '360px' }}>
                        <iframe
                            src={mapSrc}
                            width="100%"
                            height="100%"
                            style={{ border: 0 }}
                            allowFullScreen
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            title="Route Map"
                        />
                    </div>
                    {/* GPS Update button */}
                    <div className="p-3 border-t border-border/60">
                        <button
                            onClick={handleUpdateGPS}
                            disabled={updateGPS.isPending}
                            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-secondary/10 text-secondary text-sm font-semibold hover:bg-secondary/20 transition-colors border border-secondary/20"
                        >
                            {updateGPS.isPending ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <MapPinned className="w-4 h-4" />
                            )}
                            {updateGPS.isPending ? 'Updating...' : 'Update My Location'}
                        </button>
                        {gpsSuccess && (
                            <p className="text-xs text-green-600 text-center mt-1.5 flex items-center justify-center gap-1">
                                <CheckCircle className="w-3.5 h-3.5" /> Location updated successfully
                            </p>
                        )}
                        {gpsError && (
                            <p className="text-xs text-destructive text-center mt-1.5">{gpsError}</p>
                        )}
                    </div>
                </div>

                {/* Ride details */}
                <div className="space-y-4">
                    {/* Route card */}
                    <div className="radigo-card">
                        <div className="flex items-center gap-3 mb-4">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${currentTrip.vehicleType === T__1.bike ? 'bg-primary/10' : 'bg-secondary/10'}`}>
                                {currentTrip.vehicleType === T__1.bike
                                    ? <Bike className="w-5 h-5 text-primary" />
                                    : <Car className="w-5 h-5 text-secondary" />
                                }
                            </div>
                            <div>
                                <p className="font-semibold text-foreground capitalize">{currentTrip.vehicleType} Ride</p>
                                <p className="text-xs text-muted-foreground">{currentTrip.distance} km</p>
                            </div>
                            <div className="ml-auto text-right">
                                <p className="font-bold text-2xl text-primary">₹{currentTrip.fare.toString()}</p>
                                <p className="text-xs text-muted-foreground">Your earning</p>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-start gap-3">
                                <div className="w-3 h-3 rounded-full bg-green-500 mt-1 flex-shrink-0" />
                                <div>
                                    <p className="text-xs text-muted-foreground">Pickup</p>
                                    <p className="text-sm font-medium text-foreground">{currentTrip.pickupText}</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="w-3 h-3 rounded-full bg-primary mt-1 flex-shrink-0" />
                                <div>
                                    <p className="text-xs text-muted-foreground">Drop</p>
                                    <p className="text-sm font-medium text-foreground">{currentTrip.dropText}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Earnings reminder */}
                    <div className="flex items-center gap-3 p-3 bg-green-50 rounded-xl border border-green-200">
                        <IndianRupee className="w-5 h-5 text-green-600 flex-shrink-0" />
                        <div>
                            <p className="text-sm font-semibold text-green-700">You earn ₹{currentTrip.fare.toString()} – 100%</p>
                            <p className="text-xs text-green-600">Collect via your UPI QR code after the ride</p>
                        </div>
                    </div>

                    {/* QR reminder */}
                    <div className="flex items-center gap-3 p-3 bg-secondary/5 rounded-xl border border-secondary/20 cursor-pointer hover:bg-secondary/10 transition-colors"
                        onClick={() => navigate({ to: '/captain/dashboard' })}>
                        <QrCode className="w-5 h-5 text-secondary flex-shrink-0" />
                        <div className="flex-1">
                            <p className="text-sm font-medium text-foreground">Show Payment QR</p>
                            <p className="text-xs text-muted-foreground">Let rider scan your UPI QR to pay</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </div>

                    {/* Action buttons */}
                    <div className="space-y-3">
                        {currentTrip.status === T.searching && (
                            <button
                                onClick={handleStartRide}
                                disabled={updateTripStatus.isPending}
                                className="radigo-btn-secondary w-full flex items-center justify-center gap-2"
                            >
                                {updateTripStatus.isPending ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <Play className="w-4 h-4" />
                                )}
                                Start Ride
                            </button>
                        )}

                        {currentTrip.status === T.ongoing && (
                            <button
                                onClick={handleCompleteRide}
                                disabled={updateTripStatus.isPending}
                                className="radigo-btn-primary w-full flex items-center justify-center gap-2"
                            >
                                {updateTripStatus.isPending ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <CheckCircle className="w-4 h-4" />
                                )}
                                Complete Ride & Collect Payment
                            </button>
                        )}

                        {(currentTrip.status === T.completed || currentTrip.status === T.cancelled) && (
                            <Link
                                to="/captain/dashboard"
                                className="radigo-btn-secondary w-full flex items-center justify-center gap-2"
                            >
                                <ChevronRight className="w-4 h-4" />
                                Back to Dashboard
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function CaptainActiveRide() {
    return (
        <ProtectedRoute>
            <CaptainActiveRideContent />
        </ProtectedRoute>
    );
}
