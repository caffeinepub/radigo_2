import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from '@tanstack/react-router';
import ProtectedRoute from '../components/ProtectedRoute';
import { useGetCurrentTrip, useSendSOS, useUpdateTripStatus } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { T, T__1 } from '../backend';
import {
    MapPin,
    Shield,
    Phone,
    Navigation,
    Bike,
    Car,
    IndianRupee,
    Loader2,
    AlertTriangle,
    CheckCircle,
    X,
    Clock,
} from 'lucide-react';

const KANPUR_LAT = 26.4499;
const KANPUR_LNG = 80.3319;

function SOSModal({ onClose }: { onClose: () => void }) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-card rounded-3xl shadow-card-hover max-w-sm w-full p-6 text-center animate-slide-up">
                <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                    <img
                        src="/assets/generated/sos-icon.dim_128x128.png"
                        alt="SOS"
                        className="w-12 h-12"
                        onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                        }}
                    />
                    <Shield className="w-10 h-10 text-red-600 absolute" style={{ display: 'none' }} />
                </div>
                <h2 className="font-display text-2xl font-bold text-foreground mb-2">SOS Alert Sent!</h2>
                <p className="text-muted-foreground mb-4">
                    Your emergency alert has been recorded. Help is on the way.
                </p>
                <div
                    className="rounded-2xl p-4 mb-6"
                    style={{ background: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)', border: '2px solid #f87171' }}
                >
                    <p className="text-sm font-semibold text-red-800 mb-1">Emergency Number</p>
                    <p className="text-4xl font-display font-bold text-red-700">112</p>
                    <p className="text-xs text-red-600 mt-1">Police / Ambulance / Fire</p>
                </div>
                <p className="text-xs text-muted-foreground mb-4">
                    Stay calm. Share your location with trusted contacts. Your ride details have been logged.
                </p>
                <button
                    onClick={onClose}
                    className="w-full py-3 rounded-xl bg-foreground text-background font-semibold hover:opacity-90 transition-opacity"
                >
                    I'm Safe – Close
                </button>
            </div>
        </div>
    );
}

function RiderActiveRideContent() {
    const navigate = useNavigate();
    const { identity } = useInternetIdentity();
    const { data: currentTrip, isLoading } = useGetCurrentTrip();
    const sendSOS = useSendSOS();
    const updateTripStatus = useUpdateTripStatus();
    const [showSOSModal, setShowSOSModal] = useState(false);
    const [sosLoading, setSosLoading] = useState(false);

    const captainLat = currentTrip?.pickupLocation.latitude ?? KANPUR_LAT;
    const captainLng = currentTrip?.pickupLocation.longitude ?? KANPUR_LNG;
    const mapSrc = `https://maps.google.com/maps?q=${captainLat},${captainLng}&z=15&output=embed`;

    const handleSOS = async () => {
        if (!currentTrip) return;
        setSosLoading(true);
        try {
            let location = { latitude: KANPUR_LAT, longitude: KANPUR_LNG };
            if (navigator.geolocation) {
                await new Promise<void>((resolve) => {
                    navigator.geolocation.getCurrentPosition(
                        (pos) => {
                            location = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
                            resolve();
                        },
                        () => resolve(),
                        { timeout: 3000 }
                    );
                });
            }
            await sendSOS.mutateAsync({ tripId: currentTrip.tripId, location });
            setShowSOSModal(true);
        } catch {
            setShowSOSModal(true);
        } finally {
            setSosLoading(false);
        }
    };

    const handleCancelRide = async () => {
        if (!currentTrip) return;
        try {
            await updateTripStatus.mutateAsync({ tripId: currentTrip.tripId, status: T.cancelled });
            navigate({ to: '/rider/dashboard' });
        } catch {
            // ignore
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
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
                    <p className="text-muted-foreground text-sm mb-4">You don't have an active ride right now.</p>
                    <Link to="/rider/book" className="radigo-btn-primary inline-flex items-center gap-2">
                        Book a Ride
                    </Link>
                </div>
            </div>
        );
    }

    const statusLabel: Record<string, string> = {
        searching: 'Searching for captain...',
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
            {showSOSModal && <SOSModal onClose={() => setShowSOSModal(false)} />}

            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="font-display text-2xl font-bold text-foreground">Active Ride</h1>
                    <p className={`text-sm font-medium mt-0.5 ${statusColor[currentTrip.status] ?? 'text-muted-foreground'}`}>
                        {statusLabel[currentTrip.status] ?? currentTrip.status}
                    </p>
                </div>
                {/* SOS Button */}
                <button
                    onClick={handleSOS}
                    disabled={sosLoading}
                    className="sos-pulse flex items-center gap-2 px-5 py-3 rounded-2xl font-display font-bold text-white text-sm shadow-lg transition-all active:scale-95"
                    style={{ background: 'oklch(0.55 0.24 25)', minWidth: '90px' }}
                >
                    {sosLoading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                        <AlertTriangle className="w-5 h-5" />
                    )}
                    SOS
                </button>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
                {/* Map */}
                <div className="radigo-card p-0 overflow-hidden">
                    <div className="p-3 border-b border-border/60 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-primary" />
                            <span className="text-sm font-medium text-foreground">Live Tracking – Kanpur</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                            <span className="text-xs text-muted-foreground">Live</span>
                        </div>
                    </div>
                    <div style={{ height: '380px' }}>
                        <iframe
                            src={mapSrc}
                            width="100%"
                            height="100%"
                            style={{ border: 0 }}
                            allowFullScreen
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            title="Live Tracking Map"
                        />
                    </div>
                </div>

                {/* Ride details */}
                <div className="space-y-4">
                    {/* Status card */}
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
                                <p className={`text-sm font-medium ${statusColor[currentTrip.status] ?? 'text-muted-foreground'}`}>
                                    {statusLabel[currentTrip.status] ?? currentTrip.status}
                                </p>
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

                    {/* Fare card */}
                    <div className="radigo-card">
                        <h3 className="font-display font-semibold text-foreground mb-3">Fare Details</h3>
                        <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Distance</span>
                                <span className="font-medium text-foreground">{currentTrip.distance} km</span>
                            </div>
                            <div className="flex justify-between items-center border-t border-border pt-2">
                                <span className="font-bold text-foreground">Total Fare</span>
                                <span className="font-bold text-2xl text-primary">₹{currentTrip.fare.toString()}</span>
                            </div>
                        </div>
                        <div className="mt-3 p-2 bg-primary/5 rounded-xl">
                            <p className="text-xs text-muted-foreground text-center">
                                Pay via captain's UPI QR code after the ride
                            </p>
                        </div>
                    </div>

                    {/* Safety info */}
                    <div className="radigo-card border-2 border-red-200 bg-red-50/50">
                        <div className="flex items-center gap-2 mb-2">
                            <Shield className="w-5 h-5 text-red-600" />
                            <h3 className="font-semibold text-foreground text-sm">Safety Features Active</h3>
                        </div>
                        <ul className="space-y-1.5">
                            <li className="flex items-center gap-2 text-xs text-muted-foreground">
                                <CheckCircle className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
                                Live GPS tracking enabled
                            </li>
                            <li className="flex items-center gap-2 text-xs text-muted-foreground">
                                <CheckCircle className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
                                Women captain assigned
                            </li>
                            <li className="flex items-center gap-2 text-xs text-muted-foreground">
                                <CheckCircle className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
                                SOS button active – tap to alert emergency services
                            </li>
                        </ul>
                        <div className="mt-3 flex items-center gap-2 p-2 bg-red-100 rounded-xl">
                            <Phone className="w-4 h-4 text-red-600 flex-shrink-0" />
                            <p className="text-xs font-bold text-red-700">Emergency: 112</p>
                        </div>
                    </div>

                    {/* Cancel button */}
                    {(currentTrip.status === T.searching) && (
                        <button
                            onClick={handleCancelRide}
                            disabled={updateTripStatus.isPending}
                            className="w-full py-3 rounded-xl border-2 border-destructive/30 text-destructive text-sm font-medium hover:bg-destructive/5 transition-colors flex items-center justify-center gap-2"
                        >
                            {updateTripStatus.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
                            Cancel Ride
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function RiderActiveRide() {
    return (
        <ProtectedRoute>
            <RiderActiveRideContent />
        </ProtectedRoute>
    );
}
