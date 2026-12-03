import React from 'react';
import {
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  Tag,
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  Gem,
} from 'lucide-react';
import { useShop } from '../context/ShopContext';

const COLLECTIONS = [
  { name: 'Chains', category: 'necklaces' },
  { name: 'Earrings', category: 'earrings' },
  { name: 'Rings', category: 'rings' },
  { name: 'Bracelets', category: 'bracelets' },
  { name: 'Hair Chains', category: 'collections' },
  { name: 'Hand Cuffs', category: 'bangles' },
  { name: 'Anklets', category: 'collections' },
  { name: 'Hand Chains', category: 'bracelets' },
];

export default function AboutView() {
  const { setCurrentView, setActiveCategory } = useShop();

  return (
    <div className="min-h-screen bg-ivory text-stone-charcoal pb-16">
      {/* Top Back Bar */}
      <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-6 sm:pt-8">
        <button
          type="button"
          onClick={() => {
            setCurrentView('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-rustic hover:text-burgundy transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>
      </div>

      {/* Editorial Hero */}
      <section className="max-w-5xl mx-auto px-4 sm:px-8 pt-8 pb-10 sm:py-14 text-center space-y-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-burgundy/10 text-burgundy text-[10px] sm:text-xs font-semibold uppercase tracking-[0.2em]">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Our Story</span>
        </span>

        <h1 className="font-serif text-3xl sm:text-5xl font-normal text-stone-charcoal tracking-tight leading-tight">
          About <span className="italic text-burgundy">SMOL</span>
        </h1>

        <p className="max-w-2xl mx-auto text-sm sm:text-base text-stone-charcoal/80 leading-relaxed">
          SMOL is a contemporary direct-to-consumer anti-tarnish fashion jewellery brand
          offering stylish, affordable, and versatile jewellery for everyday wear and special
          occasions.
        </p>
      </section>

      {/* Main Story & Mission Card */}
      <section className="max-w-6xl mx-auto px-4 sm:px-8 space-y-8 sm:space-y-12">
        <div className="bg-white rounded-3xl border border-warm-cream p-6 sm:p-10 shadow-soft grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-7 space-y-4">
            <span className="text-[10px] uppercase tracking-[0.22em] font-semibold text-burgundy block">
              Beauty Beyond Trends
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-stone-charcoal leading-snug">
              Minimal, trendy &amp; made for your everyday moments.
            </h2>
            <p className="text-sm text-stone-charcoal/80 leading-relaxed">
              Founded by <strong className="font-semibold text-stone-charcoal">Bhargavi Bejagam</strong> in
              Hyderabad, SMOL is crafted for modern women — young adults and working professionals
              who love minimal, stylish, and expressive jewellery without the luxury markup.
            </p>
            <p className="text-sm text-stone-charcoal/80 leading-relaxed">
              We focus on trendy designs, durable anti-tarnish finishes, and accessible pricing —
              with most of our curated pieces priced below <strong>₹1,000</strong> — so you can
              elevate your daily look effortlessly.
            </p>
          </div>

          <div className="md:col-span-5 grid grid-cols-1 gap-3.5">
            <div className="p-4 rounded-2xl bg-ivory border border-warm-cream flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-burgundy shrink-0 mt-0.5" />
              <div>
                <h3 className="font-serif text-base text-stone-charcoal">Anti-Tarnish Finish</h3>
                <p className="text-xs text-rustic mt-0.5">
                  Quality finishes built for everyday wear, workdays, and celebrations.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-ivory border border-warm-cream flex items-start gap-3">
              <Tag className="w-5 h-5 text-burgundy shrink-0 mt-0.5" />
              <div>
                <h3 className="font-serif text-base text-stone-charcoal">Mostly Under ₹1,000</h3>
                <p className="text-xs text-rustic mt-0.5">
                  Transparent fixed pricing with seasonal offers and promotional discounts.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-ivory border border-warm-cream flex items-start gap-3">
              <Gem className="w-5 h-5 text-burgundy shrink-0 mt-0.5" />
              <div>
                <h3 className="font-serif text-base text-stone-charcoal">D2C Online Studio</h3>
                <p className="text-xs text-rustic mt-0.5">
                  Direct-to-consumer retail with curated designs in multiple colours and sizes.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* What We Craft */}
        <div className="bg-white rounded-3xl border border-warm-cream p-6 sm:p-10 shadow-soft space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <span className="text-[10px] uppercase tracking-[0.22em] font-semibold text-burgundy block mb-1">
                Our Assortment
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-normal text-stone-charcoal">
                Jewellery for Every Mood
              </h2>
            </div>
            <p className="text-xs text-rustic">
              Available in varied designs, colours, and sizes
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {COLLECTIONS.map((item) => (
              <button
                key={item.name}
                type="button"
                onClick={() => setActiveCategory(item.category)}
                className="p-4 rounded-2xl bg-ivory hover:bg-burgundy hover:text-white border border-warm-cream text-left transition group"
              >
                <span className="font-serif text-base sm:text-lg block">{item.name}</span>
                <span className="text-[10px] uppercase tracking-widest text-rustic group-hover:text-white/80 mt-1 block">
                  Explore →
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Contact & Business Details */}
        <div className="bg-burgundy text-butter rounded-3xl p-6 sm:p-10 shadow-card grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-3">
            <span className="text-[10px] uppercase tracking-[0.24em] font-semibold text-golden block">
              Get in Touch
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-white">
              We’d love to help you style your next look.
            </h2>
            <p className="text-xs sm:text-sm text-soft-cream/85 leading-relaxed">
              Reach out to us on WhatsApp, phone, or email for order assistance, styling queries,
              or jewellery care tips.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-5 space-y-3.5 border border-white/15 text-xs sm:text-sm">
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-golden shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] uppercase tracking-wider text-soft-cream/70 block">
                  Call / WhatsApp (Bhargavi Bejagam)
                </span>
                <div className="flex flex-wrap items-center gap-3 mt-0.5">
                  <a href="tel:+919603563863" className="font-semibold text-white hover:underline">
                    +91 96035 63863
                  </a>
                  <a
                    href="https://wa.me/919603563863"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white text-burgundy text-[11px] font-semibold hover:bg-butter transition"
                  >
                    <MessageCircle className="w-3 h-3" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-golden shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] uppercase tracking-wider text-soft-cream/70 block">
                  Email Address
                </span>
                <a
                  href="mailto:bhargavishetty2406@gmail.com"
                  className="font-medium text-white hover:underline break-all"
                >
                  bhargavishetty2406@gmail.com
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-golden shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] uppercase tracking-wider text-soft-cream/70 block">
                  Business Address
                </span>
                <p className="text-soft-cream/95 leading-relaxed">
                  Shathavahana Nagar, Road No. 4, Plot No. 76, H.No. 3-2-103, LB Nagar, Hyderabad,
                  Telangana – 500074
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
