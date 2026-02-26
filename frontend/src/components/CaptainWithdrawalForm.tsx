import React, { useState } from 'react';
import { Clock, IndianRupee, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { useRequestWithdrawal } from '../hooks/useQueries';

interface CaptainWithdrawalFormProps {
    totalEarnings: bigint;
}

function isWithdrawalWindowOpen(): boolean {
    const now = new Date();
    // Convert to IST (UTC+5:30)
    const istOffset = 5.5 * 60 * 60 * 1000;
    const istTime = new Date(now.getTime() + istOffset - now.getTimezoneOffset() * 60 * 1000);
    const hours = istTime.getUTCHours();
    return hours >= 19 && hours < 22;
}

function getNextWindowTime(): string {
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000;
    const istTime = new Date(now.getTime() + istOffset - now.getTimezoneOffset() * 60 * 1000);
    const hours = istTime.getUTCHours();
    if (hours < 19) return 'Today at 7:00 PM IST';
    if (hours >= 22) return 'Tomorrow at 7:00 PM IST';
    return 'Now open!';
}

export default function CaptainWithdrawalForm({ totalEarnings }: CaptainWithdrawalFormProps) {
    const [upiId, setUpiId] = useState('');
    const [amount, setAmount] = useState('');
    const [success, setSuccess] = useState(false);
    const windowOpen = isWithdrawalWindowOpen();
    const requestWithdrawal = useRequestWithdrawal();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!upiId.trim() || !amount) return;
        try {
            await requestWithdrawal.mutateAsync({
                upiId: upiId.trim(),
                amount: BigInt(Math.round(parseFloat(amount))),
            });
            setSuccess(true);
            setUpiId('');
            setAmount('');
        } catch (err: unknown) {
            // error handled below
        }
    };

    if (success) {
        return (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
                <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center">
                    <CheckCircle className="w-7 h-7 text-green-600" />
                </div>
                <h3 className="font-semibold text-foreground">Withdrawal Requested!</h3>
                <p className="text-sm text-muted-foreground">
                    Your withdrawal request has been submitted. It will be processed within 24 hours.
                </p>
                <button
                    onClick={() => setSuccess(false)}
                    className="text-sm text-primary font-medium hover:underline"
                >
                    Submit another request
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Window status */}
            <div className={`flex items-center gap-3 p-3 rounded-xl ${windowOpen ? 'bg-green-50 border border-green-200' : 'bg-muted border border-border'}`}>
                <Clock className={`w-5 h-5 flex-shrink-0 ${windowOpen ? 'text-green-600' : 'text-muted-foreground'}`} />
                <div>
                    {windowOpen ? (
                        <>
                            <p className="text-sm font-semibold text-green-700">Withdrawal window is open!</p>
                            <p className="text-xs text-green-600">Available until 10:00 PM IST</p>
                        </>
                    ) : (
                        <>
                            <p className="text-sm font-semibold text-foreground">Withdrawals: 7PM – 10PM IST only</p>
                            <p className="text-xs text-muted-foreground">Next window: {getNextWindowTime()}</p>
                        </>
                    )}
                </div>
            </div>

            {/* Balance info */}
            <div className="flex items-center gap-2 p-3 bg-primary/5 rounded-xl border border-primary/20">
                <IndianRupee className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-foreground">
                    Available balance: <span className="font-bold text-primary">₹{totalEarnings.toString()}</span>
                </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">UPI ID</label>
                    <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="yourname@upi"
                        className="radigo-input"
                        disabled={!windowOpen}
                        required
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Amount (₹)</label>
                    <input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="Enter amount"
                        min="1"
                        max={totalEarnings.toString()}
                        className="radigo-input"
                        disabled={!windowOpen}
                        required
                    />
                </div>

                {requestWithdrawal.isError && (
                    <div className="flex items-center gap-2 p-3 bg-destructive/10 rounded-xl border border-destructive/20">
                        <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0" />
                        <p className="text-sm text-destructive">
                            {requestWithdrawal.error instanceof Error
                                ? requestWithdrawal.error.message
                                : 'Withdrawal failed. Please try again.'}
                        </p>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={!windowOpen || requestWithdrawal.isPending || !upiId.trim() || !amount}
                    className="radigo-btn-primary w-full flex items-center justify-center gap-2"
                >
                    {requestWithdrawal.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                    {windowOpen ? 'Request Withdrawal' : 'Withdrawals available 7PM–10PM only'}
                </button>
            </form>
        </div>
    );
}
