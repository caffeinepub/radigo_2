import React from 'react';
import { Link, useRouter } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { Shield, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';

interface AppLayoutProps {
    children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
    const { identity, clear, isInitializing } = useInternetIdentity();
    const queryClient = useQueryClient();
    const [menuOpen, setMenuOpen] = useState(false);
    const isAuthenticated = !!identity;

    const handleLogout = async () => {
        await clear();
        queryClient.clear();
        setMenuOpen(false);
    };

    return (
        <div className="min-h-screen flex flex-col bg-background">
            {/* Header */}
            <header className="sticky top-0 z-50 bg-card/95 backdrop-blur border-b border-border/60 shadow-xs">
                <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2 group">
                        <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-saffron">
                            <Shield className="w-5 h-5 text-primary-foreground" />
                        </div>
                        <span className="font-display font-bold text-xl text-foreground tracking-tight">
                            Radi<span className="text-primary">go</span>
                        </span>
                    </Link>

                    {/* Desktop Nav */}
                    <nav className="hidden md:flex items-center gap-2">
                        {!isAuthenticated && !isInitializing && (
                            <>
                                <Link
                                    to="/login"
                                    className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                                >
                                    Login
                                </Link>
                                <Link
                                    to="/rider/register"
                                    className="px-4 py-2 text-sm font-semibold bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-all"
                                >
                                    Ride Now
                                </Link>
                                <Link
                                    to="/captain/register"
                                    className="px-4 py-2 text-sm font-semibold bg-secondary text-secondary-foreground rounded-xl hover:opacity-90 transition-all"
                                >
                                    Become Captain
                                </Link>
                            </>
                        )}
                        {isAuthenticated && (
                            <>
                                <Link
                                    to="/rider/dashboard"
                                    className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                                >
                                    Rider
                                </Link>
                                <Link
                                    to="/captain/dashboard"
                                    className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                                >
                                    Captain
                                </Link>
                                <button
                                    onClick={handleLogout}
                                    className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-destructive hover:bg-destructive/10 rounded-xl transition-colors"
                                >
                                    <LogOut className="w-4 h-4" />
                                    Logout
                                </button>
                            </>
                        )}
                    </nav>

                    {/* Mobile menu button */}
                    <button
                        className="md:hidden p-2 rounded-xl hover:bg-muted transition-colors"
                        onClick={() => setMenuOpen(!menuOpen)}
                    >
                        {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </button>
                </div>

                {/* Mobile menu */}
                {menuOpen && (
                    <div className="md:hidden border-t border-border/60 bg-card px-4 py-3 flex flex-col gap-2 animate-fade-in">
                        {!isAuthenticated && !isInitializing && (
                            <>
                                <Link to="/login" onClick={() => setMenuOpen(false)} className="py-2 text-sm font-medium text-muted-foreground">Login</Link>
                                <Link to="/rider/register" onClick={() => setMenuOpen(false)} className="py-2 text-sm font-semibold text-primary">Ride Now</Link>
                                <Link to="/captain/register" onClick={() => setMenuOpen(false)} className="py-2 text-sm font-semibold text-secondary">Become Captain</Link>
                            </>
                        )}
                        {isAuthenticated && (
                            <>
                                <Link to="/rider/dashboard" onClick={() => setMenuOpen(false)} className="py-2 text-sm font-medium text-muted-foreground">Rider Dashboard</Link>
                                <Link to="/captain/dashboard" onClick={() => setMenuOpen(false)} className="py-2 text-sm font-medium text-muted-foreground">Captain Dashboard</Link>
                                <button onClick={handleLogout} className="py-2 text-sm font-medium text-destructive text-left">Logout</button>
                            </>
                        )}
                    </div>
                )}
            </header>

            {/* Main content */}
            <main className="flex-1">
                {children}
            </main>

            {/* Footer */}
            <footer className="bg-card border-t border-border/60 py-8 mt-auto">
                <div className="max-w-6xl mx-auto px-4">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
                                <Shield className="w-4 h-4 text-primary-foreground" />
                            </div>
                            <span className="font-display font-bold text-foreground">Radigo</span>
                            <span className="text-muted-foreground text-sm">— Safe Rides in Kanpur</span>
                        </div>
                        <div className="flex flex-col items-center md:items-end gap-1">
                            <p className="text-xs text-muted-foreground">
                                © {new Date().getFullYear()} Radigo. All rights reserved.
                            </p>
                            <p className="text-xs text-muted-foreground">
                                Built with{' '}
                                <span className="text-primary">♥</span>{' '}
                                using{' '}
                                <a
                                    href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname || 'radigo-app')}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-secondary hover:underline font-medium"
                                >
                                    caffeine.ai
                                </a>
                            </p>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
