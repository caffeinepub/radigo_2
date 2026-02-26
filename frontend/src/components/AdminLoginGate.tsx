import React, { useState } from 'react';
import { Shield, Eye, EyeOff, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const ADMIN_PASSWORD = 'rohit@123';

interface AdminLoginGateProps {
    onLoginSuccess: () => void;
}

export default function AdminLoginGate({ onLoginSuccess }: AdminLoginGateProps) {
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        // Simulate a brief delay for UX
        setTimeout(() => {
            if (password === ADMIN_PASSWORD) {
                onLoginSuccess();
            } else {
                setError('Incorrect password. Please try again.');
                setPassword('');
            }
            setIsLoading(false);
        }, 400);
    };

    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                {/* Logo / Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
                        <Shield className="w-8 h-8 text-primary" />
                    </div>
                    <h1 className="text-2xl font-bold text-foreground">Radigo Admin</h1>
                    <p className="text-muted-foreground mt-1 text-sm">
                        Captain KYC Verification Panel
                    </p>
                </div>

                {/* Login Card */}
                <div className="radigo-card p-8">
                    <div className="flex items-center gap-2 mb-6">
                        <Lock className="w-4 h-4 text-primary" />
                        <span className="text-sm font-medium text-foreground">Admin Access Required</span>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-2">
                            <Label htmlFor="admin-password" className="text-foreground font-medium">
                                Admin Password
                            </Label>
                            <div className="relative">
                                <Input
                                    id="admin-password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        setError('');
                                    }}
                                    placeholder="Enter admin password"
                                    className="radigo-input pr-10"
                                    autoComplete="current-password"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                    tabIndex={-1}
                                >
                                    {showPassword ? (
                                        <EyeOff className="w-4 h-4" />
                                    ) : (
                                        <Eye className="w-4 h-4" />
                                    )}
                                </button>
                            </div>
                            {error && (
                                <p className="text-destructive text-sm flex items-center gap-1">
                                    <span>⚠</span> {error}
                                </p>
                            )}
                        </div>

                        <Button
                            type="submit"
                            disabled={isLoading || !password}
                            className="radigo-btn-primary w-full"
                        >
                            {isLoading ? (
                                <span className="flex items-center gap-2">
                                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Verifying...
                                </span>
                            ) : (
                                'Access Admin Panel'
                            )}
                        </Button>
                    </form>
                </div>

                <p className="text-center text-xs text-muted-foreground mt-6">
                    This panel is restricted to authorized Radigo administrators only.
                </p>
            </div>
        </div>
    );
}
