import React, { useState } from 'react';
import {
    Shield,
    CheckCircle,
    XCircle,
    Clock,
    RefreshCw,
    LogOut,
    Eye,
    ChevronDown,
    ChevronUp,
    FileText,
    CreditCard,
    Camera,
    Phone,
    Hash,
    LogIn,
    AlertTriangle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import AdminLoginGate from '../components/AdminLoginGate';
import CaptainDocumentModal from '../components/CaptainDocumentModal';
import RejectReasonModal from '../components/RejectReasonModal';
import {
    useAdminCaptainList,
    useAdminApproveCaptain,
    useAdminRejectCaptain,
} from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import type { CaptainProfile, ExternalBlob } from '../backend';
import { T__2 } from '../backend';

type FilterTab = 'all' | 'pending' | 'verified' | 'rejected';

interface DocumentPreviewProps {
    blob: ExternalBlob;
    label: string;
    icon: React.ReactNode;
}

function DocumentThumbnail({ blob, label, icon }: DocumentPreviewProps) {
    const [modalOpen, setModalOpen] = useState(false);
    const imageUrl = blob.getDirectURL();

    return (
        <>
            <button
                onClick={() => setModalOpen(true)}
                className="group relative flex flex-col items-center gap-1.5 p-2 rounded-xl border border-border hover:border-primary/50 hover:bg-primary/5 transition-all"
                title={`View ${label}`}
            >
                <div className="relative w-16 h-12 rounded-lg overflow-hidden bg-muted">
                    <img
                        src={imageUrl}
                        alt={label}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                        }}
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                        <Eye className="w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                </div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    {icon}
                    <span>{label}</span>
                </div>
            </button>

            {modalOpen && (
                <CaptainDocumentModal
                    blob={blob}
                    label={label}
                    onClose={() => setModalOpen(false)}
                />
            )}
        </>
    );
}

interface CaptainCardProps {
    captain: CaptainProfile;
    onApprove: (captain: CaptainProfile) => void;
    onReject: (captain: CaptainProfile) => void;
    approvingId: string | null;
    rejectingId: string | null;
    isIdentityReady: boolean;
}

function CaptainCard({
    captain,
    onApprove,
    onReject,
    approvingId,
    rejectingId,
    isIdentityReady,
}: CaptainCardProps) {
    const [expanded, setExpanded] = useState(false);

    const statusConfig = {
        [T__2.pending]: {
            label: 'Pending Review',
            icon: <Clock className="w-3 h-3" />,
            className: 'bg-amber-100 text-amber-700 border-amber-200',
        },
        [T__2.verified]: {
            label: 'Verified',
            icon: <CheckCircle className="w-3 h-3" />,
            className: 'bg-green-100 text-green-700 border-green-200',
        },
        [T__2.rejected]: {
            label: 'Rejected',
            icon: <XCircle className="w-3 h-3" />,
            className: 'bg-red-100 text-red-700 border-red-200',
        },
    };

    const status = statusConfig[captain.kycStatus];
    const isPending = captain.kycStatus === T__2.pending;
    const isThisApproving = approvingId === captain.id;
    const isThisRejecting = rejectingId === captain.id;
    const isThisLoading = isThisApproving || isThisRejecting;

    return (
        <div className="bg-card rounded-2xl shadow-sm border border-border overflow-hidden">
            {/* Card Header */}
            <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                    {/* Captain Info */}
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <span className="text-primary font-bold text-sm">
                                {captain.fullName.charAt(0).toUpperCase()}
                            </span>
                        </div>
                        <div className="min-w-0">
                            <h3 className="font-semibold text-foreground truncate">{captain.fullName}</h3>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                                <Phone className="w-3 h-3" />
                                <span>{captain.mobileNumber}</span>
                            </div>
                        </div>
                    </div>

                    {/* Status Badge */}
                    <div
                        className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border flex-shrink-0 ${status.className}`}
                    >
                        {status.icon}
                        {status.label}
                    </div>
                </div>

                {/* Document Numbers */}
                <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="bg-muted/40 rounded-lg px-3 py-2">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mb-0.5">
                            <Hash className="w-3 h-3" />
                            <span>Aadhaar</span>
                        </div>
                        <p className="text-sm font-mono font-medium text-foreground truncate">
                            {captain.aadhaarNumber}
                        </p>
                    </div>
                    <div className="bg-muted/40 rounded-lg px-3 py-2">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mb-0.5">
                            <CreditCard className="w-3 h-3" />
                            <span>PAN</span>
                        </div>
                        <p className="text-sm font-mono font-medium text-foreground truncate">
                            {captain.panNumber}
                        </p>
                    </div>
                </div>

                {/* Rejection Reason (if rejected) */}
                {captain.kycStatus === T__2.rejected && captain.rejectionReason && (
                    <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-xs font-medium text-red-700 mb-1">Rejection Reason:</p>
                        <p className="text-xs text-red-600">{captain.rejectionReason}</p>
                    </div>
                )}

                {/* Expand/Collapse Documents */}
                <button
                    onClick={() => setExpanded(!expanded)}
                    className="mt-4 w-full flex items-center justify-center gap-1.5 text-xs text-primary hover:text-primary/80 transition-colors py-1"
                >
                    {expanded ? (
                        <>
                            <ChevronUp className="w-3.5 h-3.5" />
                            Hide Documents
                        </>
                    ) : (
                        <>
                            <ChevronDown className="w-3.5 h-3.5" />
                            View Documents
                        </>
                    )}
                </button>
            </div>

            {/* Documents Section */}
            {expanded && (
                <div className="px-5 pb-4 border-t border-border pt-4">
                    <p className="text-xs font-medium text-muted-foreground mb-3">
                        Uploaded Documents
                    </p>
                    <div className="flex gap-3 flex-wrap">
                        <DocumentThumbnail
                            blob={captain.aadhaarPhoto}
                            label="Aadhaar"
                            icon={<FileText className="w-3 h-3" />}
                        />
                        <DocumentThumbnail
                            blob={captain.panPhoto}
                            label="PAN Card"
                            icon={<CreditCard className="w-3 h-3" />}
                        />
                        <DocumentThumbnail
                            blob={captain.selfiePhoto}
                            label="Selfie"
                            icon={<Camera className="w-3 h-3" />}
                        />
                    </div>
                </div>
            )}

            {/* Action Buttons — only for pending captains */}
            {isPending && (
                <div className="px-5 pb-5 pt-2 flex gap-3">
                    {isIdentityReady ? (
                        <>
                            {/* GREEN Approve Button */}
                            <button
                                onClick={() => onApprove(captain)}
                                disabled={isThisLoading}
                                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 active:bg-green-800 text-white font-semibold text-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                                {isThisApproving ? (
                                    <>
                                        <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                        Approving...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle className="w-4 h-4" />
                                        Approve
                                    </>
                                )}
                            </button>

                            {/* RED Reject Button */}
                            <button
                                onClick={() => onReject(captain)}
                                disabled={isThisLoading}
                                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-semibold text-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                                {isThisRejecting ? (
                                    <>
                                        <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                        Rejecting...
                                    </>
                                ) : (
                                    <>
                                        <XCircle className="w-4 h-4" />
                                        Reject
                                    </>
                                )}
                            </button>
                        </>
                    ) : (
                        /* Disabled state when not logged in — show greyed out buttons with tooltip */
                        <div className="flex-1 flex gap-3">
                            <button
                                disabled
                                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-green-200 text-green-500 font-semibold text-sm cursor-not-allowed opacity-60"
                            >
                                <CheckCircle className="w-4 h-4" />
                                Approve
                            </button>
                            <button
                                disabled
                                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-200 text-red-500 font-semibold text-sm cursor-not-allowed opacity-60"
                            >
                                <XCircle className="w-4 h-4" />
                                Reject
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

// ── Main Admin Panel ──────────────────────────────────────────────────────────

export default function AdminPanel() {
    const [isPasswordAuthenticated, setIsPasswordAuthenticated] = useState(false);
    const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
    const [rejectTarget, setRejectTarget] = useState<CaptainProfile | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const { identity, login, clear: clearIdentity, isInitializing, isLoggingIn } = useInternetIdentity();
    const queryClient = useQueryClient();

    const { data: captains, isLoading, error, refetch, isFetching } = useAdminCaptainList(isPasswordAuthenticated);
    const approveMutation = useAdminApproveCaptain();
    const rejectMutation = useAdminRejectCaptain();

    const [approvingId, setApprovingId] = useState<string | null>(null);
    const [rejectingId, setRejectingId] = useState<string | null>(null);

    // Step 1: Password gate
    if (!isPasswordAuthenticated) {
        return <AdminLoginGate onLoginSuccess={() => setIsPasswordAuthenticated(true)} />;
    }

    const showMessage = (msg: string, isError = false) => {
        if (isError) {
            setErrorMessage(msg);
            setSuccessMessage(null);
            setTimeout(() => setErrorMessage(null), 4000);
        } else {
            setSuccessMessage(msg);
            setErrorMessage(null);
            setTimeout(() => setSuccessMessage(null), 4000);
        }
    };

    const handleLogout = async () => {
        await clearIdentity();
        queryClient.clear();
        setIsPasswordAuthenticated(false);
    };

    const handleIdentityLogin = async () => {
        try {
            await login();
        } catch (err: unknown) {
            const e = err as Error;
            if (e?.message === 'User is already authenticated') {
                await clearIdentity();
                setTimeout(() => login(), 300);
            }
        }
    };

    const allCaptains = captains ?? [];

    const filteredCaptains = allCaptains.filter((c) => {
        if (activeFilter === 'all') return true;
        if (activeFilter === 'pending') return c.kycStatus === T__2.pending;
        if (activeFilter === 'verified') return c.kycStatus === T__2.verified;
        if (activeFilter === 'rejected') return c.kycStatus === T__2.rejected;
        return true;
    });

    const counts = {
        all: allCaptains.length,
        pending: allCaptains.filter((c) => c.kycStatus === T__2.pending).length,
        verified: allCaptains.filter((c) => c.kycStatus === T__2.verified).length,
        rejected: allCaptains.filter((c) => c.kycStatus === T__2.rejected).length,
    };

    const handleApprove = async (captain: CaptainProfile) => {
        if (!identity) return;
        setApprovingId(captain.id);
        try {
            await approveMutation.mutateAsync(captain.principal);
            showMessage(`✅ ${captain.fullName} has been approved successfully!`);
        } catch (err: unknown) {
            const e = err as Error;
            showMessage(e?.message || 'Failed to approve captain. Please try again.', true);
        } finally {
            setApprovingId(null);
        }
    };

    const handleReject = (captain: CaptainProfile) => {
        if (!identity) return;
        setRejectTarget(captain);
    };

    const handleConfirmReject = async (reason: string) => {
        if (!rejectTarget) return;
        setRejectingId(rejectTarget.id);
        try {
            await rejectMutation.mutateAsync({ captainId: rejectTarget.principal, reason });
            showMessage(`❌ ${rejectTarget.fullName}'s application has been rejected.`);
            setRejectTarget(null);
        } catch (err: unknown) {
            const e = err as Error;
            showMessage(e?.message || 'Failed to reject captain. Please try again.', true);
        } finally {
            setRejectingId(null);
        }
    };

    const filterTabs: { id: FilterTab; label: string; color: string }[] = [
        { id: 'all', label: `All (${counts.all})`, color: 'text-foreground' },
        { id: 'pending', label: `Pending (${counts.pending})`, color: 'text-amber-600' },
        { id: 'verified', label: `Verified (${counts.verified})`, color: 'text-green-600' },
        { id: 'rejected', label: `Rejected (${counts.rejected})`, color: 'text-red-600' },
    ];

    const isIdentityReady = !!identity && !isInitializing;

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <header className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border">
                <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Shield className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                            <h1 className="text-base font-bold text-foreground leading-tight">Admin Panel</h1>
                            <p className="text-xs text-muted-foreground leading-tight">Captain KYC Verification</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {/* Identity login/logout */}
                        {!identity ? (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleIdentityLogin}
                                disabled={isLoggingIn || isInitializing}
                                className="text-xs gap-1.5 border-green-300 text-green-700 hover:bg-green-50"
                            >
                                {isLoggingIn ? (
                                    <>
                                        <span className="w-3 h-3 border-2 border-green-400/40 border-t-green-600 rounded-full animate-spin" />
                                        Logging in...
                                    </>
                                ) : (
                                    <>
                                        <LogIn className="w-3.5 h-3.5" />
                                        Login to Act
                                    </>
                                )}
                            </Button>
                        ) : (
                            <div className="flex items-center gap-2">
                                <span className="text-xs text-green-600 font-medium hidden sm:block">
                                    ● Logged in
                                </span>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleLogout}
                                    className="text-xs gap-1.5 text-muted-foreground hover:text-foreground"
                                >
                                    <LogOut className="w-3.5 h-3.5" />
                                    Logout
                                </Button>
                            </div>
                        )}

                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => refetch()}
                            disabled={isFetching}
                            className="text-xs gap-1.5"
                        >
                            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
                            <span className="hidden sm:inline">Refresh</span>
                        </Button>
                    </div>
                </div>
            </header>

            <main className="max-w-4xl mx-auto px-4 py-6 space-y-5">
                {/* Identity Login Banner — shown when not logged in */}
                {!isIdentityReady && !isInitializing && (
                    <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                        <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-amber-800">Login Required to Approve / Reject</p>
                            <p className="text-xs text-amber-700 mt-0.5">
                                You must log in with Internet Identity before you can approve or reject captain applications.
                            </p>
                        </div>
                        <Button
                            size="sm"
                            onClick={handleIdentityLogin}
                            disabled={isLoggingIn}
                            className="flex-shrink-0 bg-amber-600 hover:bg-amber-700 text-white text-xs gap-1.5"
                        >
                            {isLoggingIn ? (
                                <>
                                    <span className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                    Logging in...
                                </>
                            ) : (
                                <>
                                    <LogIn className="w-3.5 h-3.5" />
                                    Login Now
                                </>
                            )}
                        </Button>
                    </div>
                )}

                {/* Success / Error Messages */}
                {successMessage && (
                    <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-xl text-sm text-green-800 font-medium">
                        <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                        {successMessage}
                    </div>
                )}
                {errorMessage && (
                    <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-800 font-medium">
                        <XCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                        {errorMessage}
                    </div>
                )}

                {/* Stats Row */}
                <div className="grid grid-cols-4 gap-3">
                    <div className="bg-card rounded-xl border border-border p-3 text-center">
                        <p className="text-2xl font-bold text-foreground">{counts.all}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">Total</p>
                    </div>
                    <div className="bg-card rounded-xl border border-amber-200 p-3 text-center">
                        <p className="text-2xl font-bold text-amber-600">{counts.pending}</p>
                        <p className="text-xs text-amber-600 mt-0.5">Pending</p>
                    </div>
                    <div className="bg-card rounded-xl border border-green-200 p-3 text-center">
                        <p className="text-2xl font-bold text-green-600">{counts.verified}</p>
                        <p className="text-xs text-green-600 mt-0.5">Verified</p>
                    </div>
                    <div className="bg-card rounded-xl border border-red-200 p-3 text-center">
                        <p className="text-2xl font-bold text-red-600">{counts.rejected}</p>
                        <p className="text-xs text-red-600 mt-0.5">Rejected</p>
                    </div>
                </div>

                {/* Filter Tabs */}
                <div className="flex gap-1 bg-muted/50 rounded-xl p-1">
                    {filterTabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveFilter(tab.id)}
                            className={`flex-1 py-2 px-2 rounded-lg text-xs font-medium transition-all ${
                                activeFilter === tab.id
                                    ? 'bg-card shadow-sm text-foreground'
                                    : 'text-muted-foreground hover:text-foreground'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Captain List */}
                {isLoading ? (
                    <div className="space-y-4">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="bg-card rounded-2xl border border-border p-5 space-y-3">
                                <div className="flex items-center gap-3">
                                    <Skeleton className="w-10 h-10 rounded-full" />
                                    <div className="space-y-1.5 flex-1">
                                        <Skeleton className="h-4 w-32" />
                                        <Skeleton className="h-3 w-24" />
                                    </div>
                                    <Skeleton className="h-6 w-20 rounded-full" />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <Skeleton className="h-12 rounded-lg" />
                                    <Skeleton className="h-12 rounded-lg" />
                                </div>
                                <div className="flex gap-3">
                                    <Skeleton className="h-10 flex-1 rounded-xl" />
                                    <Skeleton className="h-10 flex-1 rounded-xl" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : error ? (
                    <div className="text-center py-12">
                        <XCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
                        <p className="text-foreground font-medium">Failed to load captains</p>
                        <p className="text-sm text-muted-foreground mt-1">
                            {(error as Error)?.message || 'Unknown error'}
                        </p>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => refetch()}
                            className="mt-4"
                        >
                            <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
                            Try Again
                        </Button>
                    </div>
                ) : filteredCaptains.length === 0 ? (
                    <div className="text-center py-12">
                        <Shield className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
                        <p className="text-foreground font-medium">No captains found</p>
                        <p className="text-sm text-muted-foreground mt-1">
                            {activeFilter === 'all'
                                ? 'No captain registrations yet.'
                                : `No ${activeFilter} captains at this time.`}
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filteredCaptains.map((captain) => (
                            <CaptainCard
                                key={captain.id}
                                captain={captain}
                                onApprove={handleApprove}
                                onReject={handleReject}
                                approvingId={approvingId}
                                rejectingId={rejectingId}
                                isIdentityReady={isIdentityReady}
                            />
                        ))}
                    </div>
                )}
            </main>

            {/* Reject Reason Modal */}
            {rejectTarget && (
                <RejectReasonModal
                    captainName={rejectTarget.fullName}
                    onConfirm={handleConfirmReject}
                    onCancel={() => setRejectTarget(null)}
                    isLoading={rejectingId === rejectTarget.id}
                />
            )}
        </div>
    );
}
