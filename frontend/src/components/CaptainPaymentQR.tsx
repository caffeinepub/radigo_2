import React, { useEffect, useRef, useState } from 'react';
import { Download, QrCode } from 'lucide-react';

interface CaptainPaymentQRProps {
    upiId: string;
    captainName: string;
}

// NOTE: QRious global type is declared in CaptainDashboard.tsx via index.html CDN script.
// We reference window.QRious directly without re-declaring the global type here.

export default function CaptainPaymentQR({ upiId, captainName }: CaptainPaymentQRProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [qrReady, setQrReady] = useState(false);
    const [upiInput, setUpiInput] = useState(upiId || '');

    const upiString = `upi://pay?pa=${encodeURIComponent(upiInput)}&pn=${encodeURIComponent(captainName)}&cu=INR`;

    useEffect(() => {
        if (!upiInput || !canvasRef.current) return;

        const generateQR = () => {
            if ((window as any).QRious && canvasRef.current) {
                try {
                    new (window as any).QRious({
                        element: canvasRef.current,
                        value: upiString,
                        size: 220,
                        background: '#ffffff',
                        foreground: '#006D77',
                        level: 'H',
                        padding: 12,
                    });
                    setQrReady(true);
                } catch (e) {
                    console.error('QR generation failed:', e);
                }
            }
        };

        if ((window as any).QRious) {
            generateQR();
        } else {
            const interval = setInterval(() => {
                if ((window as any).QRious) {
                    clearInterval(interval);
                    generateQR();
                }
            }, 200);
            return () => clearInterval(interval);
        }
    }, [upiInput, upiString]);

    const handleDownload = () => {
        if (!canvasRef.current) return;
        const link = document.createElement('a');
        link.download = `radigo-payment-qr-${captainName}.png`;
        link.href = canvasRef.current.toDataURL('image/png');
        link.click();
    };

    return (
        <div className="flex flex-col items-center gap-4">
            {/* UPI ID input */}
            <div className="w-full">
                <label className="block text-sm font-medium text-foreground mb-1.5">Your UPI ID</label>
                <input
                    type="text"
                    value={upiInput}
                    onChange={(e) => setUpiInput(e.target.value)}
                    placeholder="yourname@upi"
                    className="radigo-input text-center"
                />
                <p className="text-xs text-muted-foreground mt-1 text-center">
                    Enter your UPI ID to generate payment QR
                </p>
            </div>

            {upiInput && (
                <div className="relative">
                    {/* QR Card */}
                    <div
                        className="relative rounded-2xl overflow-hidden p-5 flex flex-col items-center gap-3"
                        style={{
                            background: 'linear-gradient(135deg, oklch(0.95 0.06 55) 0%, oklch(0.88 0.06 195) 100%)',
                            border: '3px solid oklch(0.72 0.18 55)',
                            boxShadow: '0 8px 32px oklch(0.72 0.18 55 / 0.25)',
                        }}
                    >
                        {/* Header */}
                        <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
                                <QrCode className="w-4 h-4 text-primary-foreground" />
                            </div>
                            <span className="font-display font-bold text-lg text-foreground">Radigo Pay</span>
                        </div>

                        {/* QR Canvas */}
                        <div className="bg-white rounded-xl p-2 shadow-card">
                            <canvas ref={canvasRef} />
                        </div>

                        {/* Captain info */}
                        <div className="text-center">
                            <p className="font-semibold text-foreground text-sm">{captainName}</p>
                            <p className="text-xs text-muted-foreground font-mono">{upiInput}</p>
                        </div>

                        {/* Scan instruction */}
                        <div className="bg-white/70 rounded-xl px-4 py-2 text-center">
                            <p className="text-xs font-medium text-foreground">Scan to pay via any UPI app</p>
                            <p className="text-xs text-muted-foreground">PhonePe • GPay • Paytm • BHIM</p>
                        </div>
                    </div>
                </div>
            )}

            {qrReady && upiInput && (
                <button
                    onClick={handleDownload}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-secondary border border-secondary rounded-xl hover:bg-secondary/10 transition-colors"
                >
                    <Download className="w-4 h-4" />
                    Download QR Code
                </button>
            )}

            {!upiInput && (
                <div className="flex flex-col items-center gap-2 py-8 text-muted-foreground">
                    <QrCode className="w-12 h-12 opacity-20" />
                    <p className="text-sm">Enter your UPI ID above to generate QR</p>
                </div>
            )}
        </div>
    );
}
