import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import ProtectedRoute from '../components/ProtectedRoute';
import {
    useGetCaptainInfo,
    useRechargeCaptain,
    useGetTripHistory,
    useGetCurrentTrip,
    useGetCallerUserProfile,
} from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import CaptainPaymentQR from '../components/CaptainPaymentQR';
import CaptainWithdrawalForm from '../components/CaptainWithdrawalForm';
import { T, T__1, T__2 } from '../backend';
import {
    Shield,
    Zap,
    IndianRupee,
    Navigation,
    Bike,
    Car,
    CheckCircle,
    Clock,
    Loader2,
    QrCode,
    Wallet,
    ChevronRight,
    Star,
    MapPin,
    ScanLine,
    XCircle,
    RefreshCw,
    LogOut,
} from 'lucide-react';

const RADIGO_UPI_ID = 'saxenabipul1@oksbi';
const ACTIVATION_UPI_DEEP_LINK = `upi://pay?pa=${RADIGO_UPI_ID}&pn=Radigo&am=50&cu=INR`;

// Component that renders the activation QR code using QRious (loaded via CDN in index.html)
function ActivationQRCode() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [qrReady, setQrReady] = useState(false);

    useEffect(() => {
        const tryRender = () => {
            if (canvasRef.current && (window as any).QRious) {
                new (window as any).QRious({
                    element: canvasRef.current,
                    value: ACTIVATION_UPI_DEEP_LINK,
                    size: 256,
                    background: '#ffffff',
                    foreground: '#1a1a1a',
                    level: 'H',
                });
                setQrReady(true);
            } else {
                setTimeout(tryRender, 200);
            }
        };
        tryRender();
    }, []);

    return (
        <div className="flex flex-col items-center">
            {/* Branded gradient border wrapper */}
            <div
                style={{
                    background: 'linear-gradient(135deg, oklch(0.65 0.18 55) 0%, oklch(0.55 0.14 195) 100%)',
                    padding: '3px',
                    borderRadius: '16px',
                }}
            >
                <div className="bg-white rounded-xl p-3">
                    {!qrReady && (
                        <div
                            style={{ width: 256, height: 256 }}
                            className="flex items-center justify-center"
                        >
                            <Loader2 className="w-8 h-8 animate-spin text-primary" />
                        </div>
                    )}
                    <canvas
                        ref={canvasRef}
                        width={256}
                        height={256}
                        className="block"
                        style={{ width: 256, height: 256, display: qrReady ? 'block' : 'none' }}
                    />
                </div>
            </div>
        </div>
    );
}

type Tab = 'overview' | 'trips' | 'qr' | 'withdraw';

function CaptainDashboardContent() {
    const navigate = useNavigate();
    const { clear } = useInternetIdentity();
    const [activeTab, setActiveTab] = useState<Tab>('overview');

    const { data: userProfile } = useGetCallerUserProfile();
    const { data: captainInfo, isLoading: captainLoading, refetch: refetchCaptain } = useGetCaptainInfo();
    const { data: currentTrip } = useGetCurrentTrip();
    const { data: tripHistory, isLoading: historyLoading } = useGetTripHistory();
    const rechargeCaptain = useRechargeCaptain();

    const completedTrips = tripHistory?.filter((t) => t.status === T.completed) ?? [];

    const handleRecharge = async () => {
        try {
            // Backend expects amount in paise: 5000 = ₹50
            await rechargeCaptain.mutateAsync(BigInt(5000));
        } catch {
            // error shown below
        }
    };

    // ── Loading state ─────────────────────────────────────────────────────────
    if (captainLoading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <Loader2 className="w-8 h-8 animate-spin text-secondary" />
                    <p className="text-muted-foreground text-sm">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    // ── Not registered as captain yet ─────────────────────────────────────────
    if (!captainInfo) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center px-4">
                <div className="text-center max-w-sm animate-slide-up">
                    <div className="w-16 h-16 rounded-2xl bg-secondary/10 flex items-center justify-center mx-auto mb-4">
                        <Shield className="w-8 h-8 text-secondary" />
                    </div>
                    <h2 className="font-display text-xl font-bold text-foreground mb-2">Not Registered as Captain</h2>
                    <p className="text-muted-foreground text-sm mb-6">
                        You haven't registered as a captain yet. Complete your KYC to start earning.
                    </p>
                    <Link to="/captain/register" className="radigo-btn-secondary inline-flex items-center gap-2">
                        Register as Captain
                        <ChevronRight className="w-4 h-4" />
                    </Link>
                </div>
            </div>
        );
    }

    // ── KYC Pending ───────────────────────────────────────────────────────────
    if (captainInfo.kycStatus === T__2.pending) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center px-4">
                <div className="text-center max-w-sm animate-slide-up space-y-4">
                    <div className="w-20 h-20 rounded-full bg-warning/10 flex items-center justify-center mx-auto">
                        <Clock className="w-10 h-10 text-warning" />
                    </div>
                    <h2 className="font-display text-2xl font-bold text-foreground">Under Review</h2>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                        Your account is under review. You will be notified once approved by the admin.
                    </p>
                    <div className="bg-warning/5 border border-warning/20 rounded-xl p-4 text-left space-y-2">
                        <p className="text-xs font-semibold text-warning uppercase tracking-wide">What happens next?</p>
                        <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
                            <li>Admin reviews your KYC documents</li>
                            <li>You'll be approved or notified of any issues</li>
                            <li>Once approved, pay ₹50 to activate your account</li>
                        </ul>
                    </div>
                    <button
                        onClick={() => refetchCaptain()}
                        className="flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors mx-auto"
                    >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Check Status
                    </button>
                    <button
                        onClick={async () => { await clear(); navigate({ to: '/' }); }}
                        className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors mx-auto"
                    >
                        <LogOut className="w-3 h-3" />
                        Logout
                    </button>
                </div>
            </div>
        );
    }

    // ── KYC Rejected ─────────────────────────────────────────────────────────
    if (captainInfo.kycStatus === T__2.rejected) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center px-4">
                <div className="text-center max-w-sm animate-slide-up space-y-4">
                    <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center mx-auto">
                        <XCircle className="w-10 h-10 text-destructive" />
                    </div>
                    <h2 className="font-display text-2xl font-bold text-foreground">Application Rejected</h2>
                    <p className="text-muted-foreground text-sm">
                        Your captain application was not approved.
                    </p>
                    {captainInfo.rejectionReason && (
                        <div className="bg-destructive/5 border border-destructive/20 rounded-xl p-4 text-left">
                            <p className="text-xs font-semibold text-destructive uppercase tracking-wide mb-1">
                                Rejection Reason
                            </p>
                            <p className="text-sm text-muted-foreground">{captainInfo.rejectionReason}</p>
                        </div>
                    )}
                    <div className="bg-muted/50 rounded-xl p-4 text-left">
                        <p className="text-xs font-semibold text-foreground uppercase tracking-wide mb-1">Need Help?</p>
                        <p className="text-sm text-muted-foreground">
                            Please contact support at{' '}
                            <a href="mailto:support@radigo.in" className="text-secondary underline">
                                support@radigo.in
                            </a>{' '}
                            or call us for assistance.
                        </p>
                    </div>
                    <button
                        onClick={async () => { await clear(); navigate({ to: '/' }); }}
                        className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors mx-auto"
                    >
                        <LogOut className="w-3 h-3" />
                        Logout
                    </button>
                </div>
            </div>
        );
    }

    // ── Verified but not recharged → show ₹50 activation QR ─────────────────
    if (captainInfo.kycStatus === T__2.verified && !captainInfo.rechargeActive) {
        return (
            <div className="max-w-lg mx-auto px-4 py-8">
                <div className="text-center mb-6">
                    <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                        <Zap className="w-8 h-8 text-primary" />
                    </div>
                    <h1 className="font-display text-2xl font-bold text-foreground">Activate Your Account</h1>
                    <p className="text-muted-foreground text-sm mt-1">
                        Your KYC is verified! Pay ₹50 to start receiving ride requests.
                    </p>
                </div>

                <div className="rounded-2xl border-2 border-primary/30 bg-primary/5 overflow-hidden">
                    {/* Header strip */}
                    <div className="flex items-center gap-3 px-4 pt-4 pb-3 border-b border-primary/20">
                        <div className="w-9 h-9 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
                            <Zap className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <p className="font-semibold text-foreground text-sm">Activate Your Captain ID</p>
                            <p className="text-xs text-muted-foreground">One-time ₹50 activation fee</p>
                        </div>
                    </div>

                    {/* QR + instructions */}
                    <div className="px-4 py-5 flex flex-col items-center gap-4">
                        {/* Instruction */}
                        <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                            <ScanLine className="w-4 h-4" />
                            Scan &amp; Pay ₹50 to Activate Your Captain ID
                        </div>

                        {/* QR Code */}
                        <ActivationQRCode />

                        {/* UPI ID label */}
                        <div className="text-center">
                            <p className="text-xs text-muted-foreground mb-0.5">UPI ID</p>
                            <p className="font-mono font-semibold text-sm text-foreground tracking-wide">
                                {RADIGO_UPI_ID}
                            </p>
                        </div>

                        {/* Steps */}
                        <ol className="text-xs text-muted-foreground space-y-1 text-left w-full max-w-xs list-decimal list-inside">
                            <li>Open any UPI app (GPay, PhonePe, Paytm, etc.)</li>
                            <li>Scan the QR code above</li>
                            <li>Pay exactly <strong className="text-foreground">₹50</strong> to Radigo</li>
                            <li>Tap <strong className="text-foreground">"I have paid ₹50"</strong> below</li>
                        </ol>

                        {/* Confirm button */}
                        <button
                            onClick={handleRecharge}
                            disabled={rechargeCaptain.isPending}
                            className="radigo-btn-primary w-full max-w-xs flex items-center justify-center gap-2 py-3"
                        >
                            {rechargeCaptain.isPending ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <CheckCircle className="w-4 h-4" />
                            )}
                            {rechargeCaptain.isPending ? 'Activating...' : 'I have paid ₹50'}
                        </button>

                        {rechargeCaptain.isError && (
                            <p className="text-xs text-destructive text-center">
                                {rechargeCaptain.error instanceof Error
                                    ? rechargeCaptain.error.message
                                    : 'Activation failed. Please try again.'}
                            </p>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // ── Full Dashboard (verified + recharge active) ───────────────────────────

    const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
        { id: 'overview', label: 'Overview', icon: Shield },
        { id: 'trips', label: 'Trips', icon: Navigation },
        { id: 'qr', label: 'Payment QR', icon: QrCode },
        { id: 'withdraw', label: 'Withdraw', icon: Wallet },
    ];

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="font-display text-2xl font-bold text-foreground">
                        Hello, {userProfile?.name || captainInfo.fullName} 👋
                    </h1>
                    <div className="flex items-center gap-2 mt-1">
                        <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">Kanpur</span>
                        <span className="flex items-center gap-1 text-xs font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded-full border border-green-200">
                            <CheckCircle className="w-3 h-3" /> Verified
                        </span>
                    </div>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-secondary/10 flex items-center justify-center">
                    <Shield className="w-6 h-6 text-secondary" />
                </div>
            </div>

            {/* Active ride banner */}
            {currentTrip && (
                <div
                    className="mb-6 p-4 rounded-2xl border-2 border-secondary/30 cursor-pointer hover:shadow-card transition-all animate-fade-in"
                    style={{ background: 'linear-gradient(135deg, oklch(0.92 0.04 195) 0%, oklch(0.95 0.06 55) 100%)' }}
                    onClick={() => navigate({ to: '/captain/active-ride' })}
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
                                <Navigation className="w-5 h-5 text-secondary-foreground" />
                            </div>
                            <div>
                                <p className="font-semibold text-foreground text-sm">Active Ride</p>
                                <p className="text-xs text-muted-foreground">{currentTrip.pickupText} → {currentTrip.dropText}</p>
                            </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-muted-foreground" />
                    </div>
                </div>
            )}

            {/* Active status badge */}
            <div className="mb-6 flex items-center gap-2 p-3 bg-green-50 rounded-xl border border-green-200">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <p className="text-sm font-medium text-green-700">Account Active – You can accept rides</p>
                <span className="ml-auto text-xs text-green-600 font-medium">0% Commission</span>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                {[
                    {
                        label: 'Total Earnings',
                        value: `₹${captainInfo.totalEarnings.toString()}`,
                        icon: IndianRupee,
                        color: 'text-primary',
                        bg: 'bg-primary/10',
                    },
                    {
                        label: 'Total Trips',
                        value: captainInfo.totalTrips.toString(),
                        icon: Navigation,
                        color: 'text-secondary',
                        bg: 'bg-secondary/10',
                    },
                    {
                        label: 'Commission',
                        value: '0%',
                        icon: Star,
                        color: 'text-green-600',
                        bg: 'bg-green-50',
                    },
                    {
                        label: 'Status',
                        value: 'Active',
                        icon: Zap,
                        color: 'text-green-600',
                        bg: 'bg-green-50',
                    },
                ].map(({ label, value, icon: Icon, color, bg }) => (
                    <div key={label} className="radigo-card text-center p-4">
                        <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center mx-auto mb-2`}>
                            <Icon className={`w-5 h-5 ${color}`} />
                        </div>
                        <p className={`font-bold text-lg ${color}`}>{value}</p>
                        <p className="text-xs text-muted-foreground">{label}</p>
                    </div>
                ))}
            </div>

            {/* Tabs */}
            <div className="flex gap-1 p-1 bg-muted rounded-xl mb-6 overflow-x-auto">
                {tabs.map(({ id, label, icon: Icon }) => (
                    <button
                        key={id}
                        onClick={() => setActiveTab(id)}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap flex-1 justify-center ${
                            activeTab === id
                                ? 'bg-card text-foreground shadow-xs'
                                : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        <Icon className="w-4 h-4" />
                        {label}
                    </button>
                ))}
            </div>

            {/* Tab content */}
            {activeTab === 'overview' && (
                <div className="radigo-card animate-fade-in">
                    <h2 className="font-display font-semibold text-lg text-foreground mb-4">Captain Profile</h2>
                    <div className="space-y-3">
                        {[
                            { label: 'Full Name', value: captainInfo.fullName },
                            { label: 'Mobile', value: captainInfo.mobileNumber },
                            { label: 'Aadhaar', value: `****${captainInfo.aadhaarNumber.slice(-4)}` },
                            { label: 'PAN', value: captainInfo.panNumber },
                            { label: 'Verification', value: 'Verified ✓' },
                            { label: 'Recharge Status', value: 'Active ✓' },
                        ].map(({ label, value }) => (
                            <div key={label} className="flex justify-between items-center py-2 border-b border-border last:border-0">
                                <span className="text-sm text-muted-foreground">{label}</span>
                                <span className="text-sm font-medium text-foreground">{value}</span>
                            </div>
                        ))}
                    </div>
                    <div className="mt-4 p-3 bg-secondary/5 rounded-xl border border-secondary/20">
                        <p className="text-xs text-muted-foreground text-center">
                            <strong className="text-foreground">Radigo Promise:</strong> You keep 100% of every fare. No commission, ever.
                        </p>
                    </div>
                </div>
            )}

            {activeTab === 'trips' && (
                <div className="radigo-card animate-fade-in">
                    <h2 className="font-display font-semibold text-lg text-foreground mb-4">Trip History</h2>
                    {historyLoading ? (
                        <div className="flex items-center justify-center py-8">
                            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                        </div>
                    ) : completedTrips.length === 0 ? (
                        <div className="text-center py-8">
                            <Navigation className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                            <p className="text-muted-foreground text-sm">No completed trips yet.</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {completedTrips.map((trip) => (
                                <div key={trip.tripId} className="flex items-center gap-3 p-3 bg-muted/50 rounded-xl">
                                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${trip.vehicleType === T__1.bike ? 'bg-primary/10' : 'bg-secondary/10'}`}>
                                        {trip.vehicleType === T__1.bike
                                            ? <Bike className="w-4 h-4 text-primary" />
                                            : <Car className="w-4 h-4 text-secondary" />
                                        }
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-foreground truncate">{trip.pickupText} → {trip.dropText}</p>
                                        <p className="text-xs text-muted-foreground">{trip.distance.toFixed(1)} km</p>
                                    </div>
                                    <span className="font-bold text-foreground text-sm flex-shrink-0">₹{trip.fare.toString()}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'qr' && (
                <div className="radigo-card animate-fade-in">
                    <h2 className="font-display font-semibold text-lg text-foreground mb-4">Payment QR Code</h2>
                    <CaptainPaymentQR
                        upiId=""
                        captainName={captainInfo.fullName}
                    />
                </div>
            )}

            {activeTab === 'withdraw' && (
                <div className="radigo-card animate-fade-in">
                    <h2 className="font-display font-semibold text-lg text-foreground mb-4">Withdraw Earnings</h2>
                    <CaptainWithdrawalForm totalEarnings={captainInfo.totalEarnings} />
                </div>
            )}
        </div>
    );
}

export default function CaptainDashboard() {
    return (
        <ProtectedRoute>
            <CaptainDashboardContent />
        </ProtectedRoute>
    );
}
