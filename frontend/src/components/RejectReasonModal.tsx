import React, { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

interface RejectReasonModalProps {
    captainName: string;
    onConfirm: (reason: string) => void;
    onCancel: () => void;
    isLoading?: boolean;
}

export default function RejectReasonModal({
    captainName,
    onConfirm,
    onCancel,
    isLoading = false,
}: RejectReasonModalProps) {
    const [reason, setReason] = useState('');

    const handleConfirm = () => {
        if (reason.trim()) {
            onConfirm(reason.trim());
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onCancel} />

            {/* Modal */}
            <div className="relative z-10 bg-card rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-border">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-destructive/10 flex items-center justify-center">
                            <AlertTriangle className="w-4 h-4 text-destructive" />
                        </div>
                        <span className="font-semibold text-foreground">Reject Application</span>
                    </div>
                    <button
                        onClick={onCancel}
                        disabled={isLoading}
                        className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-muted transition-colors text-muted-foreground hover:text-foreground disabled:opacity-50"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Body */}
                <div className="px-6 py-5 space-y-4">
                    <p className="text-sm text-muted-foreground">
                        You are about to reject the KYC application for{' '}
                        <span className="font-semibold text-foreground">{captainName}</span>.
                        Please provide a reason so the captain can resubmit with correct documents.
                    </p>

                    <div className="space-y-2">
                        <Label htmlFor="rejection-reason" className="text-foreground font-medium">
                            Rejection Reason <span className="text-destructive">*</span>
                        </Label>
                        <Textarea
                            id="rejection-reason"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="e.g., Aadhaar photo is blurry, PAN card details don't match, selfie is unclear..."
                            className="radigo-input min-h-[100px] resize-none"
                            disabled={isLoading}
                        />
                        <p className="text-xs text-muted-foreground">
                            {reason.trim().length}/500 characters
                        </p>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex gap-3 px-6 py-4 border-t border-border bg-muted/20">
                    <Button
                        variant="outline"
                        onClick={onCancel}
                        disabled={isLoading}
                        className="flex-1"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleConfirm}
                        disabled={!reason.trim() || isLoading || reason.trim().length > 500}
                        className="flex-1 bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                    >
                        {isLoading ? (
                            <span className="flex items-center gap-2">
                                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Rejecting...
                            </span>
                        ) : (
                            'Confirm Reject'
                        )}
                    </Button>
                </div>
            </div>
        </div>
    );
}
