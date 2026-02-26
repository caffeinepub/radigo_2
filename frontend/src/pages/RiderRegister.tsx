import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useActor } from '../hooks/useActor';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Gender } from '../backend';
import { User, Phone, Users, Loader2, ArrowLeft } from 'lucide-react';

export default function RiderRegister() {
  const navigate = useNavigate();
  const { actor } = useActor();
  const queryClient = useQueryClient();

  const [name, setName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [gender, setGender] = useState<Gender>(Gender.female);
  const [error, setError] = useState('');

  const registerMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Not connected');
      if (!name.trim()) throw new Error('Please enter your name');
      if (!mobileNumber.trim()) throw new Error('Please enter your mobile number');

      const mobile = mobileNumber.startsWith('+91') ? mobileNumber : `+91${mobileNumber}`;

      return actor.registerRider({
        name: name.trim(),
        mobileNumber: mobile,
        gender,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['riderProfile'] });
      navigate({ to: '/rider/dashboard' });
    },
    onError: (err: Error) => {
      setError(err.message || 'Registration failed. Please try again.');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    registerMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 py-4 flex items-center gap-3">
        <button
          onClick={() => navigate({ to: '/' })}
          className="p-2 rounded-full hover:bg-muted transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-foreground">Rider Registration</h1>
          <p className="text-sm text-muted-foreground">Create your rider profile</p>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Logo / Branding */}
          <div className="text-center mb-8">
            <img src="/assets/generated/radigo-logo.dim_400x200.png" alt="Radigo" className="h-16 mx-auto mb-3 object-contain" />
            <p className="text-muted-foreground text-sm">Join Radigo and ride safely across the city</p>
          </div>

          <form onSubmit={handleSubmit} className="radigo-card space-y-5">
            <h2 className="text-lg font-bold text-foreground">Your Details</h2>

            {/* Name */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <User className="w-4 h-4 text-primary" />
                Full Name
              </label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="radigo-input"
                required
              />
            </div>

            {/* Mobile */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <Phone className="w-4 h-4 text-primary" />
                Mobile Number
              </label>
              <div className="flex gap-2">
                <span className="radigo-input w-16 text-center text-muted-foreground bg-muted flex items-center justify-center text-sm font-medium">
                  +91
                </span>
                <input
                  type="tel"
                  placeholder="10-digit mobile number"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  className="radigo-input flex-1"
                  required
                />
              </div>
            </div>

            {/* Gender */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <Users className="w-4 h-4 text-primary" />
                Gender
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: Gender.male, label: 'Male' },
                  { value: Gender.female, label: 'Female' },
                  { value: Gender.other, label: 'Other' },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setGender(option.value)}
                    className={`py-2.5 px-3 rounded-xl border-2 text-sm font-medium transition-all ${
                      gender === option.value
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border bg-card text-muted-foreground hover:border-primary/50'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              {gender === Gender.female && (
                <p className="text-xs text-muted-foreground bg-primary/5 rounded-lg px-3 py-2">
                  🛡️ As a woman rider, you can choose to be matched with women captains only for added safety.
                </p>
              )}
            </div>

            {/* Error */}
            {error && (
              <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={registerMutation.isPending}
              className="radigo-btn-primary w-full py-3 font-bold flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {registerMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Registering...
                </>
              ) : (
                'Create Rider Profile'
              )}
            </button>
          </form>

          <p className="text-center text-xs text-muted-foreground mt-4">
            By registering, you agree to Radigo's terms of service and privacy policy.
          </p>
        </div>
      </div>
    </div>
  );
}
