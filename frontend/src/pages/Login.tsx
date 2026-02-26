import React, { useEffect } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useNavigate, Link } from '@tanstack/react-router';
import { Shield, Loader2, LogIn, ChevronRight, Lock } from 'lucide-react';
import { useGetCallerUserProfile } from '../hooks/useQueries';
import ProfileSetupModal from '../components/ProfileSetupModal';
import { useQueryClient } from '@tanstack/react-query';

export default function Login() {
    const { login, clear, loginStatus, identity, isInitializing } = useInternetIdentity();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const isAuthenticated = !!identity;
    const isLoggingIn = loginStatus === 'logging-in';

    const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();

    const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

    useEffect(() => {
        if (isAuthenticated && userProfile && isFetched) {
            if (userProfile.role === 'captain') {
                navigate({ to: '/captain/dashboard' });
            } else {
                navigate({ to: '/rider/dashboard' });
            }
        }
    }, [isAuthenticated, userProfile, isFetched, navigate]);

    const handleLogin = async () => {
        if (isAuthenticated) {
            await clear();
            queryClient.clear();
        } else {
            try {
                await login();
            } catch (error: unknown) {
                if (error instanceof Error && error.message === 'User is already authenticated') {
                    await clear();
                    setTimeout(() => login(), 300);
                }
            }
        }
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-md animate-slide-up">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center mx-auto mb-4 shadow-saffron">
                        <Shield className="w-10 h-10 text-primary" />
                    </div>
                    <h1 className="font-display text-3xl font-bold text-foreground">Welcome to Radigo</h1>
                    <p className="text-muted-foreground mt-2">Kanpur's women-first ride platform</p>
                </div>

                {/* Login Card */}
                <div className="radigo-card">
                    <div className="flex items-center gap-3 mb-6 p-4 bg-primary/5 rounded-xl border border-primary/20">
                        <Lock className="w-5 h-5 text-primary flex-shrink-0" />
                        <div>
                            <p className="text-sm font-semibold text-foreground">Secure Login</p>
                            <p className="text-xs text-muted-foreground">Your identity is protected with Internet Identity</p>
                        </div>
                    </div>

                    <button
                        onClick={handleLogin}
                        disabled={isLoggingIn || isInitializing}
                        className="radigo-btn-primary w-full flex items-center justify-center gap-2 text-base mb-4"
                    >
                        {isLoggingIn || isInitializing ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <LogIn className="w-5 h-5" />
                        )}
                        {isAuthenticated ? 'Logout' : isLoggingIn ? 'Connecting...' : 'Login with Internet Identity'}
                    </button>

                    {loginStatus === 'loginError' && (
                        <p className="text-sm text-destructive text-center mb-4">
                            Login failed. Please try again.
                        </p>
                    )}

                    <div className="relative my-4">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-border" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-card px-2 text-muted-foreground">New to Radigo?</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <Link
                            to="/rider/register"
                            className="flex items-center justify-center gap-1.5 px-4 py-3 text-sm font-semibold border-2 border-primary text-primary rounded-xl hover:bg-primary/5 transition-colors"
                        >
                            Rider Sign Up
                            <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                        <Link
                            to="/captain/register"
                            className="flex items-center justify-center gap-1.5 px-4 py-3 text-sm font-semibold border-2 border-secondary text-secondary rounded-xl hover:bg-secondary/5 transition-colors"
                        >
                            Captain Sign Up
                            <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>
                </div>

                <p className="text-center text-xs text-muted-foreground mt-6">
                    By continuing, you agree to Radigo's terms of service and privacy policy.
                </p>
            </div>

            {/* Profile setup modal */}
            <ProfileSetupModal
                open={showProfileSetup}
                onComplete={() => {
                    queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
                }}
            />
        </div>
    );
}
