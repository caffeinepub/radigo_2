import React, { useState, useRef } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useRegisterCaptain, useSaveCallerUserProfile } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useActor } from '../hooks/useActor';
import { ExternalBlob, Gender } from '../backend';
import { Shield, CreditCard, Camera, CheckCircle, Loader2, LogIn, AlertCircle } from 'lucide-react';

type Step = 'personal' | 'documents' | 'photos' | 'confirm';

interface FormData {
    fullName: string;
    mobileNumber: string;
    aadhaarNumber: string;
    panNumber: string;
    aadhaarPhoto: File | null;
    panPhoto: File | null;
    selfiePhoto: File | null;
    gender: Gender;
}

function PhotoUpload({
    label,
    file,
    onCapture,
    hint,
}: {
    label: string;
    file: File | null;
    onCapture: (file: File) => void;
    hint?: string;
}) {
    const inputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files?.[0];
        if (f) onCapture(f);
    };

    return (
        <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">{label}</label>
            <div
                onClick={() => inputRef.current?.click()}
                className={`relative border-2 border-dashed rounded-xl p-4 cursor-pointer transition-all hover:border-primary/60 ${
                    file ? 'border-primary/40 bg-primary/5' : 'border-border hover:bg-muted/50'
                }`}
            >
                <input
                    ref={inputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleFileChange}
                    className="hidden"
                />
                {file ? (
                    <div className="flex items-center gap-3">
                        <img
                            src={URL.createObjectURL(file)}
                            alt={label}
                            className="w-16 h-16 rounded-lg object-cover border border-border"
                        />
                        <div className="flex-1">
                            <p className="text-sm font-medium text-foreground truncate">{file.name}</p>
                            <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                        </div>
                        <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                    </div>
                ) : (
                    <div className="flex flex-col items-center gap-2 py-2">
                        <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center">
                            <Camera className="w-5 h-5 text-muted-foreground" />
                        </div>
                        <p className="text-sm font-medium text-foreground">Tap to capture / upload</p>
                        {hint && <p className="text-xs text-muted-foreground text-center">{hint}</p>}
                    </div>
                )}
            </div>
        </div>
    );
}

export default function CaptainRegister() {
    const navigate = useNavigate();
    const { identity, login, loginStatus } = useInternetIdentity();
    const { actor, isFetching: actorFetching } = useActor();
    const isAuthenticated = !!identity;
    const isLoggingIn = loginStatus === 'logging-in';

    const [step, setStep] = useState<Step>('personal');
    const [success, setSuccess] = useState(false);
    const [form, setForm] = useState<FormData>({
        fullName: '',
        mobileNumber: '',
        aadhaarNumber: '',
        panNumber: '',
        aadhaarPhoto: null,
        panPhoto: null,
        selfiePhoto: null,
        gender: Gender.male,
    });

    const registerCaptain = useRegisterCaptain();
    const saveProfile = useSaveCallerUserProfile();

    const steps: Step[] = ['personal', 'documents', 'photos', 'confirm'];
    const stepIndex = steps.indexOf(step);

    const isActorReady = !!actor && !actorFetching;

    const handleSubmit = async () => {
        if (!form.aadhaarPhoto || !form.panPhoto || !form.selfiePhoto) return;
        if (!actor) return;

        try {
            const toBlob = async (file: File): Promise<ExternalBlob> => {
                const buffer = await file.arrayBuffer();
                return ExternalBlob.fromBytes(new Uint8Array(buffer));
            };

            const [aadhaarBlob, panBlob, selfieBlob] = await Promise.all([
                toBlob(form.aadhaarPhoto),
                toBlob(form.panPhoto),
                toBlob(form.selfiePhoto),
            ]);

            const mobile = form.mobileNumber.startsWith('+91')
                ? form.mobileNumber
                : `+91${form.mobileNumber}`;

            await registerCaptain.mutateAsync({
                fullName: form.fullName.trim(),
                mobileNumber: mobile,
                aadhaarNumber: form.aadhaarNumber.trim(),
                panNumber: form.panNumber.trim().toUpperCase(),
                aadhaarPhoto: aadhaarBlob,
                panPhoto: panBlob,
                selfiePhoto: selfieBlob,
                gender: form.gender,
            });

            await saveProfile.mutateAsync({ name: form.fullName.trim(), role: 'captain' });
            setSuccess(true);
        } catch (err) {
            // error shown below
        }
    };

    if (success) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center px-4">
                <div className="text-center animate-slide-up max-w-sm">
                    <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                        <CheckCircle className="w-10 h-10 text-green-600" />
                    </div>
                    <h2 className="font-display text-2xl font-bold text-foreground mb-2">Registration Submitted!</h2>
                    <p className="text-muted-foreground mb-4">
                        Your KYC documents are under review. You'll be notified once verified (usually within 24 hours).
                    </p>
                    <div className="p-4 bg-primary/5 rounded-xl border border-primary/20 mb-6">
                        <p className="text-sm font-medium text-foreground">Status: <span className="text-primary">Pending Verification</span></p>
                        <p className="text-xs text-muted-foreground mt-1">After verification, recharge ₹50 to start accepting rides.</p>
                    </div>
                    <button
                        onClick={() => navigate({ to: '/captain/dashboard' })}
                        className="radigo-btn-primary w-full"
                    >
                        Go to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-lg animate-slide-up">
                {/* Header */}
                <div className="text-center mb-6">
                    <div className="w-16 h-16 rounded-2xl bg-secondary/10 flex items-center justify-center mx-auto mb-4">
                        <Shield className="w-8 h-8 text-secondary" />
                    </div>
                    <h1 className="font-display text-2xl font-bold text-foreground">Become a Captain</h1>
                    <p className="text-muted-foreground mt-1 text-sm">Earn 100% · Drive with Radigo · Kanpur</p>
                </div>

                {/* Progress */}
                <div className="flex items-center gap-2 mb-6">
                    {steps.map((s, i) => (
                        <React.Fragment key={s}>
                            <div className={`flex-1 h-1.5 rounded-full transition-all ${i <= stepIndex ? 'bg-secondary' : 'bg-border'}`} />
                        </React.Fragment>
                    ))}
                </div>

                <div className="radigo-card">
                    {!isAuthenticated ? (
                        <div className="text-center py-4">
                            <div className="p-4 bg-secondary/5 rounded-xl border border-secondary/20 mb-4">
                                <Shield className="w-8 h-8 text-secondary mx-auto mb-2" />
                                <p className="text-sm font-medium text-foreground">Login required to register as captain</p>
                                <p className="text-xs text-muted-foreground mt-1">Please login first to create your captain account</p>
                            </div>
                            <button
                                onClick={() => login()}
                                disabled={isLoggingIn}
                                className="radigo-btn-secondary w-full flex items-center justify-center gap-2"
                            >
                                {isLoggingIn ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
                                {isLoggingIn ? 'Connecting...' : 'Login with Internet Identity'}
                            </button>
                        </div>
                    ) : (
                        <>
                            {/* Step: Personal */}
                            {step === 'personal' && (
                                <div className="space-y-4">
                                    <h2 className="font-display font-semibold text-lg text-foreground">Personal Details</h2>

                                    <div className="flex items-start gap-3 p-3 bg-primary/5 rounded-xl border border-primary/20">
                                        <Shield className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                                        <p className="text-xs text-foreground">
                                            <strong>Open to all.</strong> Anyone can register as a Radigo captain — men, women, and everyone are welcome.
                                        </p>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-foreground mb-1.5">Full Name</label>
                                        <input
                                            type="text"
                                            value={form.fullName}
                                            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                                            placeholder="As per Aadhaar card"
                                            className="radigo-input"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-foreground mb-1.5">Mobile Number</label>
                                        <div className="flex gap-2">
                                            <span className="flex items-center px-3 bg-muted rounded-xl border border-input text-sm font-medium text-muted-foreground">+91</span>
                                            <input
                                                type="tel"
                                                value={form.mobileNumber}
                                                onChange={(e) => setForm({ ...form, mobileNumber: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                                                placeholder="10-digit mobile number"
                                                className="radigo-input flex-1"
                                                maxLength={10}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-foreground mb-1.5">Gender</label>
                                        <select
                                            value={form.gender}
                                            onChange={(e) => setForm({ ...form, gender: e.target.value as Gender })}
                                            className="radigo-input"
                                        >
                                            <option value={Gender.male}>Male</option>
                                            <option value={Gender.female}>Female</option>
                                            <option value={Gender.other}>Other</option>
                                        </select>
                                    </div>

                                    <button
                                        onClick={() => setStep('documents')}
                                        disabled={!form.fullName.trim() || form.mobileNumber.length < 10}
                                        className="radigo-btn-secondary w-full"
                                    >
                                        Continue
                                    </button>
                                </div>
                            )}

                            {/* Step: Documents */}
                            {step === 'documents' && (
                                <div className="space-y-4">
                                    <h2 className="font-display font-semibold text-lg text-foreground">Document Numbers</h2>

                                    <div>
                                        <label className="block text-sm font-medium text-foreground mb-1.5">
                                            <CreditCard className="w-4 h-4 inline mr-1.5 text-muted-foreground" />
                                            Aadhaar Card Number
                                        </label>
                                        <input
                                            type="text"
                                            value={form.aadhaarNumber}
                                            onChange={(e) => setForm({ ...form, aadhaarNumber: e.target.value.replace(/\D/g, '').slice(0, 12) })}
                                            placeholder="12-digit Aadhaar number"
                                            className="radigo-input font-mono tracking-widest"
                                            maxLength={12}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-foreground mb-1.5">
                                            <CreditCard className="w-4 h-4 inline mr-1.5 text-muted-foreground" />
                                            PAN Card Number
                                        </label>
                                        <input
                                            type="text"
                                            value={form.panNumber}
                                            onChange={(e) => setForm({ ...form, panNumber: e.target.value.toUpperCase().slice(0, 10) })}
                                            placeholder="ABCDE1234F"
                                            className="radigo-input font-mono tracking-widest uppercase"
                                            maxLength={10}
                                        />
                                    </div>

                                    <div className="flex gap-3">
                                        <button onClick={() => setStep('personal')} className="flex-1 py-3 rounded-xl border-2 border-border text-sm font-medium text-muted-foreground hover:border-foreground/30 transition-colors">
                                            Back
                                        </button>
                                        <button
                                            onClick={() => setStep('photos')}
                                            disabled={form.aadhaarNumber.length < 12 || form.panNumber.length < 10}
                                            className="flex-1 radigo-btn-secondary"
                                        >
                                            Continue
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Step: Photos */}
                            {step === 'photos' && (
                                <div className="space-y-4">
                                    <h2 className="font-display font-semibold text-lg text-foreground">Upload Documents</h2>
                                    <p className="text-xs text-muted-foreground">Take clear photos of your documents. Ensure all text is readable.</p>

                                    <PhotoUpload
                                        label="Aadhaar Card Photo"
                                        file={form.aadhaarPhoto}
                                        onCapture={(f) => setForm({ ...form, aadhaarPhoto: f })}
                                        hint="Front side of your Aadhaar card"
                                    />

                                    <PhotoUpload
                                        label="PAN Card Photo"
                                        file={form.panPhoto}
                                        onCapture={(f) => setForm({ ...form, panPhoto: f })}
                                        hint="Front side of your PAN card"
                                    />

                                    <PhotoUpload
                                        label="Your Selfie"
                                        file={form.selfiePhoto}
                                        onCapture={(f) => setForm({ ...form, selfiePhoto: f })}
                                        hint="Clear selfie with good lighting"
                                    />

                                    <div className="flex gap-3">
                                        <button onClick={() => setStep('documents')} className="flex-1 py-3 rounded-xl border-2 border-border text-sm font-medium text-muted-foreground hover:border-foreground/30 transition-colors">
                                            Back
                                        </button>
                                        <button
                                            onClick={() => setStep('confirm')}
                                            disabled={!form.aadhaarPhoto || !form.panPhoto || !form.selfiePhoto}
                                            className="flex-1 radigo-btn-secondary"
                                        >
                                            Continue
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Step: Confirm */}
                            {step === 'confirm' && (
                                <div className="space-y-4">
                                    <h2 className="font-display font-semibold text-lg text-foreground">Confirm & Submit</h2>

                                    <div className="space-y-2 p-4 bg-muted/40 rounded-xl border border-border">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">Name</span>
                                            <span className="font-medium text-foreground">{form.fullName}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">Mobile</span>
                                            <span className="font-medium text-foreground">+91 {form.mobileNumber}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">Gender</span>
                                            <span className="font-medium text-foreground capitalize">{form.gender}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">Aadhaar</span>
                                            <span className="font-medium text-foreground font-mono">
                                                {'*'.repeat(8)}{form.aadhaarNumber.slice(-4)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">PAN</span>
                                            <span className="font-medium text-foreground font-mono">{form.panNumber}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">Documents</span>
                                            <span className="font-medium text-green-600">3 photos uploaded ✓</span>
                                        </div>
                                    </div>

                                    {/* Actor not ready warning */}
                                    {!isActorReady && (
                                        <div className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-950/30 rounded-xl border border-amber-200 dark:border-amber-800">
                                            <Loader2 className="w-4 h-4 animate-spin text-amber-600 flex-shrink-0" />
                                            <p className="text-xs text-amber-700 dark:text-amber-400">Connecting to network… please wait before submitting.</p>
                                        </div>
                                    )}

                                    {/* Mutation error */}
                                    {registerCaptain.isError && (
                                        <div className="flex items-start gap-2 p-3 bg-destructive/10 rounded-xl border border-destructive/30">
                                            <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />
                                            <p className="text-xs text-destructive">
                                                {registerCaptain.error instanceof Error
                                                    ? registerCaptain.error.message
                                                    : 'Submission failed. Please try again.'}
                                            </p>
                                        </div>
                                    )}

                                    <div className="flex gap-3">
                                        <button
                                            onClick={() => setStep('photos')}
                                            disabled={registerCaptain.isPending}
                                            className="flex-1 py-3 rounded-xl border-2 border-border text-sm font-medium text-muted-foreground hover:border-foreground/30 transition-colors"
                                        >
                                            Back
                                        </button>
                                        <button
                                            onClick={handleSubmit}
                                            disabled={registerCaptain.isPending || saveProfile.isPending || !isActorReady}
                                            className="flex-1 radigo-btn-primary flex items-center justify-center gap-2"
                                        >
                                            {(registerCaptain.isPending || saveProfile.isPending) ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                    Submitting...
                                                </>
                                            ) : !isActorReady ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                    Connecting…
                                                </>
                                            ) : (
                                                'Submit KYC'
                                            )}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
