import { useNavigate } from '@tanstack/react-router';
import { Shield, Star, MapPin, Zap, Users, Heart } from 'lucide-react';

export default function Landing() {
  const navigate = useNavigate();
  const year = new Date().getFullYear();
  const appId = encodeURIComponent(window.location.hostname || 'radigo-app');

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-card/80 backdrop-blur-sm border-b border-border sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img
              src="/assets/generated/radigo-logo.dim_400x200.png"
              alt="Radigo"
              className="h-10 object-contain"
            />
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate({ to: '/captain/register' })}
              className="radigo-btn-secondary text-sm px-4 py-2"
            >
              Become a Captain
            </button>
            <button
              onClick={() => navigate({ to: '/rider/register' })}
              className="radigo-btn-primary text-sm px-4 py-2"
            >
              Ride Now
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0">
            <img
              src="/assets/generated/radigo-hero.dim_1200x600.png"
              alt="Radigo Hero"
              className="w-full h-full object-cover opacity-20"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-background via-background/95 to-background/80" />
          </div>

          <div className="relative max-w-6xl mx-auto px-4 py-20 md:py-32">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-sm font-medium mb-6">
                <Shield className="w-4 h-4" />
                Safe rides for everyone
              </div>

              <h1 className="text-4xl md:text-6xl font-extrabold text-foreground leading-tight mb-6">
                Your City,
                <br />
                <span className="text-primary">Your Ride.</span>
              </h1>

              <p className="text-lg md:text-xl text-muted-foreground mb-4 leading-relaxed">
                Radigo welcomes <strong className="text-foreground">all riders</strong> — men, women, and everyone in between.
                Book affordable bike and auto rides across the city with verified captains.
              </p>

              <p className="text-base text-muted-foreground mb-8 leading-relaxed">
                All captains are <strong className="text-foreground">KYC-verified professionals</strong>.
                Female riders get the added option to request a <strong className="text-foreground">female captain exclusively</strong> for extra peace of mind.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => navigate({ to: '/rider/register' })}
                  className="radigo-btn-primary px-8 py-4 text-lg font-bold"
                >
                  Book a Ride
                </button>
                <button
                  onClick={() => navigate({ to: '/captain/register' })}
                  className="radigo-btn-secondary px-8 py-4 text-lg font-bold"
                >
                  Drive with Radigo
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-16 bg-card/30">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-foreground mb-3">Why Choose Radigo?</h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                A smarter, safer way to get around — for everyone.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="radigo-card text-center space-y-3">
                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-bold text-foreground text-lg">Open to All</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Men, women, and everyone are welcome to ride and drive with Radigo. Safe, affordable transport for the whole city.
                </p>
              </div>

              <div className="radigo-card text-center space-y-3">
                <div className="w-12 h-12 bg-secondary/10 rounded-2xl flex items-center justify-center mx-auto">
                  <Shield className="w-6 h-6 text-secondary" />
                </div>
                <h3 className="font-bold text-foreground text-lg">Women's Safety Feature</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Female riders can choose to be matched exclusively with a female captain for added comfort and safety.
                </p>
              </div>

              <div className="radigo-card text-center space-y-3">
                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto">
                  <Zap className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-bold text-foreground text-lg">Earn 100%</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Captains keep 100% of their fare. No hidden commissions. Just honest earnings for honest work.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-16">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-foreground mb-3">How It Works</h2>
              <p className="text-muted-foreground">Simple, fast, and transparent.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {/* For Riders */}
              <div>
                <h3 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary" />
                  For Riders
                </h3>
                <div className="space-y-4">
                  {[
                    { step: '1', title: 'Register & Login', desc: 'Create your rider account with your name, mobile, and gender.' },
                    { step: '2', title: 'Book a Ride', desc: 'Enter your pickup and drop location. Choose bike or auto.' },
                    { step: '3', title: 'Get Matched', desc: 'A verified captain is assigned to your ride instantly.' },
                    { step: '4', title: 'Pay After Ride', desc: 'Pay the captain directly via UPI QR code after your trip.' },
                  ].map(({ step, title, desc }) => (
                    <div key={step} className="flex gap-4">
                      <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold flex-shrink-0">
                        {step}
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{title}</p>
                        <p className="text-sm text-muted-foreground">{desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* For Captains */}
              <div>
                <h3 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
                  <Star className="w-5 h-5 text-secondary" />
                  For Captains
                </h3>
                <div className="space-y-4">
                  {[
                    { step: '1', title: 'Register & Submit KYC', desc: 'Sign up and upload your Aadhaar, PAN, and selfie for verification.' },
                    { step: '2', title: 'Get Verified', desc: 'Our team reviews your documents within 24 hours.' },
                    { step: '3', title: 'Recharge ₹50', desc: 'Activate your account with a one-time ₹50 recharge to start accepting rides.' },
                    { step: '4', title: 'Start Earning', desc: 'Accept rides, complete trips, and collect 100% of the fare.' },
                  ].map(({ step, title, desc }) => (
                    <div key={step} className="flex gap-4">
                      <div className="w-8 h-8 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center text-sm font-bold flex-shrink-0">
                        {step}
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{title}</p>
                        <p className="text-sm text-muted-foreground">{desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Safety Section */}
        <section className="py-16 bg-secondary/5">
          <div className="max-w-6xl mx-auto px-4 text-center">
            <div className="w-16 h-16 bg-secondary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Shield className="w-8 h-8 text-secondary" />
            </div>
            <h2 className="text-3xl font-bold text-foreground mb-4">Safety First</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto mb-8 leading-relaxed">
              Every captain on Radigo is KYC-verified with Aadhaar and PAN. Female riders have the exclusive option to
              request a female captain for added comfort. All rides include an SOS emergency button connected to emergency services.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl mx-auto">
              <div className="p-4 bg-card rounded-2xl border border-border">
                <p className="font-bold text-foreground">KYC Verified</p>
                <p className="text-sm text-muted-foreground mt-1">All captains verified with government ID</p>
              </div>
              <div className="p-4 bg-card rounded-2xl border border-border">
                <p className="font-bold text-foreground">Female Captain Option</p>
                <p className="text-sm text-muted-foreground mt-1">Available exclusively for female riders</p>
              </div>
              <div className="p-4 bg-card rounded-2xl border border-border">
                <p className="font-bold text-foreground">SOS Button</p>
                <p className="text-sm text-muted-foreground mt-1">One-tap emergency alert during rides</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20">
          <div className="max-w-6xl mx-auto px-4 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Ready to get started?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
              Join thousands of riders and captains already using Radigo in Kanpur.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate({ to: '/rider/register' })}
                className="radigo-btn-primary px-8 py-4 text-lg font-bold"
              >
                Book Your First Ride
              </button>
              <button
                onClick={() => navigate({ to: '/captain/register' })}
                className="radigo-btn-secondary px-8 py-4 text-lg font-bold"
              >
                Become a Captain
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-10">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <img
                src="/assets/generated/radigo-logo.dim_400x200.png"
                alt="Radigo"
                className="h-8 object-contain"
              />
              <span className="text-muted-foreground text-sm">— Safe Rides in Kanpur</span>
            </div>
            <div className="flex flex-col items-center md:items-end gap-1">
              <p className="text-xs text-muted-foreground">
                © {year} Radigo. All rights reserved.
              </p>
              <p className="text-xs text-muted-foreground">
                Built with <Heart className="w-3 h-3 inline text-primary" /> using{' '}
                <a
                  href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${appId}`}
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
