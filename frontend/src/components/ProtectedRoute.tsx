import React from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Navigate } from '@tanstack/react-router';
import { Loader2, Shield } from 'lucide-react';

interface ProtectedRouteProps {
    children: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
    const { identity, isInitializing } = useInternetIdentity();

    if (isInitializing) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                        <Shield className="w-8 h-8 text-primary animate-pulse" />
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-sm font-medium">Loading...</span>
                    </div>
                </div>
            </div>
        );
    }

    if (!identity) {
        return <Navigate to="/login" />;
    }

    return <>{children}</>;
}
