import React from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import ProtectedRoute from '../components/ProtectedRoute';
import { useGetRiderProfile, useGetCurrentTrip, useGetTripHistory } from '../hooks/useQueries';
import { useGetCallerUserProfile } from '../hooks/useQueries';
import { MapPin, Bike, Car, Clock, IndianRupee, Navigation, Shield, ChevronRight, Loader2 } from 'lucide-react';
import { T, T__1 } from '../backend';

function RiderDashboardContent() {
    const navigate = useNavigate();
    const { data: userProfile } = useGetCallerUserProfile();
    const { data: riderProfile, isLoading: riderLoading } = useGetRiderProfile();
    const { data: currentTrip } = useGetCurrentTrip();
    const { data: tripHistory, isLoading: historyLoading } = useGetTripHistory();

    const completedTrips = tripHistory?.filter((t) => t.status === T.completed) ?? [];
    const totalSpent = completedTrips.reduce((sum, t) => sum + Number(t.fare), 0);

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="font-display text-2xl font-bold text-foreground">
                        Hello, {userProfile?.name || riderProfile?.name || 'Rider'} 👋
                    </h1>
                    <p className="text-muted-foreground text-sm mt-0.5">Welcome to Radigo – Kanpur's safest ride</p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
                    <Shield className="w-6 h-6 text-primary" />
                </div>
            </div>

            {/* Active ride banner */}
            {currentTrip && (
                <div
                    className="mb-6 p-4 rounded-2xl border-2 border-primary/30 cursor-pointer hover:shadow-card transition-all animate-fade-in"
                    style={{ background: 'linear-gradient(135deg, oklch(0.95 0.06 55) 0%, oklch(0.92 0.04 195) 100%)' }}
                    onClick={() => navigate({ to: '/rider/active-ride' })}
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                                <Navigation className="w-5 h-5 text-primary-foreground" />
                            </div>
                            <div>
                                <p className="font-semibold text-foreground text-sm">Active Ride</p>
                                <p className="text-xs text-muted-foreground">
                                    {currentTrip.status === T.searching ? 'Searching for captain...' : 'Ride in progress'}
                                </p>
                            </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-muted-foreground" />
                    </div>
                </div>
            )}

            {/* Quick actions */}
            <div className="grid grid-cols-2 gap-4 mb-8">
                <Link
                    to="/rider/book"
                    className="radigo-card hover:shadow-card-hover transition-all group cursor-pointer text-center"
                >
                    <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                        <Bike className="w-7 h-7 text-primary" />
                    </div>
                    <h3 className="font-display font-semibold text-foreground">Book Bike</h3>
                    <p className="text-xs text-muted-foreground mt-1">From ₹20</p>
                </Link>
                <Link
                    to="/rider/book"
                    className="radigo-card hover:shadow-card-hover transition-all group cursor-pointer text-center"
                >
                    <div className="w-14 h-14 rounded-2xl bg-secondary/10 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                        <Car className="w-7 h-7 text-secondary" />
                    </div>
                    <h3 className="font-display font-semibold text-foreground">Book Auto</h3>
                    <p className="text-xs text-muted-foreground mt-1">From ₹30</p>
                </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-8">
                {[
                    { label: 'Total Rides', value: completedTrips.length.toString(), icon: Navigation },
                    { label: 'Total Spent', value: `₹${totalSpent}`, icon: IndianRupee },
                    { label: 'City', value: 'Kanpur', icon: MapPin },
                ].map(({ label, value, icon: Icon }) => (
                    <div key={label} className="radigo-card text-center p-4">
                        <Icon className="w-5 h-5 text-primary mx-auto mb-2" />
                        <p className="font-bold text-foreground text-lg">{value}</p>
                        <p className="text-xs text-muted-foreground">{label}</p>
                    </div>
                ))}
            </div>

            {/* Trip History */}
            <div className="radigo-card">
                <h2 className="font-display font-semibold text-lg text-foreground mb-4">Recent Rides</h2>
                {historyLoading ? (
                    <div className="flex items-center justify-center py-8">
                        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                    </div>
                ) : completedTrips.length === 0 ? (
                    <div className="text-center py-8">
                        <Bike className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                        <p className="text-muted-foreground text-sm">No rides yet. Book your first ride!</p>
                        <Link to="/rider/book" className="inline-block mt-3 text-sm text-primary font-medium hover:underline">
                            Book a ride →
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {completedTrips.slice(0, 5).map((trip) => (
                            <div key={trip.tripId} className="flex items-center gap-3 p-3 bg-muted/50 rounded-xl">
                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${trip.vehicleType === T__1.bike ? 'bg-primary/10' : 'bg-secondary/10'}`}>
                                    {trip.vehicleType === T__1.bike
                                        ? <Bike className="w-4 h-4 text-primary" />
                                        : <Car className="w-4 h-4 text-secondary" />
                                    }
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-foreground truncate">{trip.pickupText} → {trip.dropText}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {new Date(Number(trip.startTime) / 1_000_000).toLocaleDateString('en-IN')}
                                    </p>
                                </div>
                                <span className="font-bold text-foreground text-sm flex-shrink-0">₹{trip.fare.toString()}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default function RiderDashboard() {
    return (
        <ProtectedRoute>
            <RiderDashboardContent />
        </ProtectedRoute>
    );
}
