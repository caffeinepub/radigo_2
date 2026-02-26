import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Shield, User } from 'lucide-react';
import { useSaveCallerUserProfile } from '../hooks/useQueries';
import { Loader2 } from 'lucide-react';

interface ProfileSetupModalProps {
    open: boolean;
    onComplete: () => void;
}

export default function ProfileSetupModal({ open, onComplete }: ProfileSetupModalProps) {
    const [name, setName] = useState('');
    const [role, setRole] = useState<'rider' | 'captain'>('rider');
    const saveProfile = useSaveCallerUserProfile();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;
        try {
            await saveProfile.mutateAsync({ name: name.trim(), role });
            onComplete();
        } catch (err) {
            console.error('Failed to save profile:', err);
        }
    };

    return (
        <Dialog open={open}>
            <DialogContent className="sm:max-w-md rounded-2xl" onInteractOutside={(e) => e.preventDefault()}>
                <DialogHeader>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
                            <Shield className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                            <DialogTitle className="font-display text-xl">Welcome to Radigo!</DialogTitle>
                            <DialogDescription>Tell us a bit about yourself to get started.</DialogDescription>
                        </div>
                    </div>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 mt-2">
                    <div>
                        <label className="block text-sm font-medium text-foreground mb-1.5">Your Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter your full name"
                            className="radigo-input"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-foreground mb-2">I want to</label>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => setRole('rider')}
                                className={`p-4 rounded-xl border-2 text-center transition-all ${
                                    role === 'rider'
                                        ? 'border-primary bg-primary/5 text-primary'
                                        : 'border-border text-muted-foreground hover:border-primary/50'
                                }`}
                            >
                                <User className="w-6 h-6 mx-auto mb-1" />
                                <span className="text-sm font-semibold">Ride</span>
                                <p className="text-xs mt-0.5 opacity-70">Book rides</p>
                            </button>
                            <button
                                type="button"
                                onClick={() => setRole('captain')}
                                className={`p-4 rounded-xl border-2 text-center transition-all ${
                                    role === 'captain'
                                        ? 'border-secondary bg-secondary/5 text-secondary'
                                        : 'border-border text-muted-foreground hover:border-secondary/50'
                                }`}
                            >
                                <Shield className="w-6 h-6 mx-auto mb-1" />
                                <span className="text-sm font-semibold">Drive</span>
                                <p className="text-xs mt-0.5 opacity-70">Earn money</p>
                            </button>
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={!name.trim() || saveProfile.isPending}
                        className="radigo-btn-primary w-full flex items-center justify-center gap-2"
                    >
                        {saveProfile.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                        Get Started
                    </button>
                    {saveProfile.isError && (
                        <p className="text-sm text-destructive text-center">
                            Failed to save profile. Please try again.
                        </p>
                    )}
                </form>
            </DialogContent>
        </Dialog>
    );
}
