import React from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Phone,
  Mail,
  MapPin,
  MessageCircle,
} from 'lucide-react';
import { useShop } from '../context/ShopContext';

const COLLECTIONS = [
  { code: '01', name: 'Chains', note: 'Everyday layering links', category: 'necklaces' },
  { code: '02', name: 'Earrings', note: 'Sculptural hoops & drops', category: 'earrings' },
  { code: '03', name: 'Rings', note: 'Stackable & statement bands', category: 'rings' },
  { code: '04', name: 'Bracelets', note: 'Delicate wrist accents', category: 'bracelets' },
  { code: '05', name: 'Hair Chains', note: 'Editorial hair ornaments', category: 'collections' },
  { code: '06', name: 'Hand Cuffs', note: 'Bold modern silhouettes', category: 'bangles' },
  { code: '07', name: 'Anklets', note: 'Minimalist dailywear', category: 'collections' },
  { code: '08', name: 'Hand Chains', note: 'Contemporary haathphool', category: 'bracelets' },
];

export default function AboutView() {
  const { setCurrentView, setActiveCategory, storeSettings } = useShop();

  const supportPhone = storeSettings?.support_phone || '+91 96035 63863';
  const rawPhoneDigits = String(supportPhone).replace(/\D/g, '');
  const supportWaDigits = rawPhoneDigits.length === 10 ? `91${rawPhoneDigits}` : rawPhoneDigits || '919603563863';
  const supportEmail = storeSettings?.support_email || 'bhargavishetty2406@gmail.com';
  const storeAddress =
    storeSettings?.store_address ||
    'Shathavahana Nagar, Road No. 4, Plot No. 76, H.No. 3-2-103, LB Nagar, Hyderabad, Telangana – 500074';

  return (
    <div className="min-h-screen bg-white text-[#1D1B1A] pb-20">
      {/* Top Magazine Issue Strip */}
      <div className="border-b border-[#E2DFDA] bg-[#F5F4F2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-3 flex items-center justify-between text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#6E6A66]">
          <button
            type="button"
            onClick={() => {
              setCurrentView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1.5 text-[#1D1B1A] hover:text-[#78182E] font-medium transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>
          <span className="hidden sm:inline">Issue No. 01 • Beauty Beyond Trends</span>
          <span className="text-[#78182E] font-semibold">Hyderabad, India</span>
        </div>
      </div>

      {/* Magazine Masthead */}
      <header className="max-w-5xl mx-auto px-4 sm:px-8 pt-10 pb-8 sm:pt-16 sm:pb-12 text-center border-b border-[#E2DFDA]">
        <p className="text-[10px] sm:text-xs uppercase tracking-[0.3em] text-[#78182E] font-semibold mb-3">
          The Brand Journal
        </p>
        <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl font-normal text-[#1D1B1A] tracking-tight leading-[1.02]">
          About <span className="italic text-[#78182E]">SMOL</span>
        </h1>
        <p className="mt-4 sm:mt-5 max-w-2xl mx-auto font-serif italic text-base sm:text-xl text-[#6E6A66] leading-relaxed">
          Contemporary anti-tarnish fashion jewellery — thoughtfully designed for everyday wear,
          workdays, and effortless celebrations.
        </p>
      </header>

      {/* Main Magazine Editorial Spread */}
      <article className="max-w-6xl mx-auto px-4 sm:px-8 pt-10 sm:pt-14 space-y-12 sm:space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left 5 Cols: Editorial Photograph */}
          <figure className="lg:col-span-5 space-y-2.5">
            <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-[#EAE8E4] border border-[#E2DFDA]">
              <img
                src="/assets/products/sleek-bangle.jpg"
                alt="SMOL Contemporary Anti-Tarnish Jewellery"
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-[#6E6A66] px-1">
              <span>Fig. 01 — Signature Finish</span>
              <span>D2C Studio Edit</span>
            </figcaption>
          </figure>

          {/* Right 7 Cols: Drop-Cap Magazine Story */}
          <div className="lg:col-span-7 space-y-6 lg:pt-2">
            <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.22em] text-[#6E6A66]">
              <span className="w-8 h-[1px] bg-[#78182E]" />
              <span className="text-[#78182E] font-semibold">Founder’s Note</span>
            </div>

            <h2 className="font-serif text-2xl sm:text-4xl font-normal text-[#1D1B1A] leading-[1.15]">
              Minimal silhouettes crafted to move effortlessly from morning meetings to evening lights.
            </h2>

            <div className="space-y-4 text-sm sm:text-base text-[#1D1B1A]/80 leading-[1.85] font-sans">
              <p>
                <span className="float-left font-serif text-5xl sm:text-6xl leading-[0.82] pr-3 pt-1 text-[#78182E]">
                  S
                </span>
                MOL is a contemporary direct-to-consumer jewellery brand founded by{' '}
                <strong className="font-semibold text-[#1D1B1A]">Bhargavi Bejagam</strong> in
                Hyderabad. Built as an online-first retail studio, SMOL exists for modern women —
                young adults and working professionals — who gravitate toward minimal, trendy, and
                expressive pieces without the traditional luxury markup.
              </p>

              <p>
                Every collection balances trend-forward design with durable anti-tarnish finishes
                and accessible fixed pricing, with most pieces thoughtfully priced below{' '}
                <strong className="font-semibold text-[#78182E]">₹1,000</strong>. Whether it is a
                sleek chain layered for Monday morning or a sculptural hand cuff worn for a weekend
                celebration, SMOL makes personal styling effortless.
              </p>
            </div>

            {/* Clean Magazine Metadata Row */}
            <div className="grid grid-cols-3 gap-4 pt-5 border-t border-[#E2DFDA]">
              <div>
                <span className="text-[10px] uppercase tracking-[0.18em] text-[#6E6A66] block">
                  Founded By
                </span>
                <span className="font-serif text-sm sm:text-base text-[#1D1B1A] mt-0.5 block">
                  Bhargavi Bejagam
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-[0.18em] text-[#6E6A66] block">
                  Focus
                </span>
                <span className="font-serif text-sm sm:text-base text-[#1D1B1A] mt-0.5 block">
                  Anti-Tarnish D2C
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-[0.18em] text-[#6E6A66] block">
                  Price Point
                </span>
                <span className="font-serif text-sm sm:text-base text-[#78182E] mt-0.5 block">
                  Mostly Under ₹1,000
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Posh Editorial Pull-Quote Band */}
        <blockquote className="py-8 sm:py-12 px-4 sm:px-10 border-y border-[#E2DFDA] text-center bg-[#F5F4F2]/60">
          <p className="font-serif italic text-xl sm:text-3xl md:text-4xl font-normal text-[#78182E] max-w-3xl mx-auto leading-snug">
            “Trendy designs, quality anti-tarnish finishes, and accessible pricing — made to help you
            express your personal style every day.”
          </p>
        </blockquote>

        {/* 3-Column Editorial Pillars in Refined Grey */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          <div className="bg-[#F5F4F2] rounded-2xl p-6 sm:p-7 border border-[#E2DFDA] space-y-2.5">
            <span className="text-[10px] font-semibold tracking-[0.22em] text-[#78182E] uppercase">
              01 / Craft &amp; Finish
            </span>
            <h3 className="font-serif text-xl text-[#1D1B1A]">Anti-Tarnish Quality</h3>
            <p className="text-xs sm:text-sm text-[#6E6A66] leading-relaxed">
              Designed for daily wear and special occasions alike, keeping its warm lustre across
              seasons.
            </p>
          </div>

          <div className="bg-[#F5F4F2] rounded-2xl p-6 sm:p-7 border border-[#E2DFDA] space-y-2.5">
            <span className="text-[10px] font-semibold tracking-[0.22em] text-[#78182E] uppercase">
              02 / Accessible Pricing
            </span>
            <h3 className="font-serif text-xl text-[#1D1B1A]">Mostly Below ₹1,000</h3>
            <p className="text-xs sm:text-sm text-[#6E6A66] leading-relaxed">
              Honest fixed pricing paired with curated seasonal offers so fine styling stays
              approachable.
            </p>
          </div>

          <div className="bg-[#F5F4F2] rounded-2xl p-6 sm:p-7 border border-[#E2DFDA] space-y-2.5">
            <span className="text-[10px] font-semibold tracking-[0.22em] text-[#78182E] uppercase">
              03 / Variety
            </span>
            <h3 className="font-serif text-xl text-[#1D1B1A]">Colours, Designs &amp; Sizes</h3>
            <p className="text-xs sm:text-sm text-[#6E6A66] leading-relaxed">
              Curated variations in finishes, silhouettes, and sizing tailored for effortless
              mix-and-match layering.
            </p>
          </div>
        </section>

        {/* Magazine Index: 8 Signature Categories */}
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#E2DFDA] pb-3">
            <div>
              <span className="text-[10px] uppercase tracking-[0.24em] text-[#78182E] font-semibold block">
                The Directory
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#1D1B1A]">
                Curated Assortment
              </h2>
            </div>
            <span className="text-xs text-[#6E6A66]">
              8 core categories • Online D2C Retail
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {COLLECTIONS.map((item) => (
              <button
                key={item.name}
                type="button"
                onClick={() => setActiveCategory(item.category)}
                className="group p-4 rounded-xl bg-white hover:bg-[#78182E] border border-[#E2DFDA] hover:border-[#78182E] text-left transition-all flex items-start justify-between gap-2"
              >
                <div>
                  <span className="text-[10px] font-semibold tracking-[0.2em] text-[#78182E] group-hover:text-white/75 block mb-1">
                    {item.code}
                  </span>
                  <span className="font-serif text-lg text-[#1D1B1A] group-hover:text-white block leading-tight">
                    {item.name}
                  </span>
                  <span className="text-[11px] text-[#6E6A66] group-hover:text-white/80 block mt-1">
                    {item.note}
                  </span>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#6E6A66] group-hover:text-white shrink-0 mt-1 transition" />
              </button>
            ))}
          </div>
        </section>

        {/* Studio Colophon & Direct Contact */}
        <section className="rounded-3xl bg-[#78182E] text-white p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-5 space-y-2.5">
            <span className="text-[10px] uppercase tracking-[0.26em] text-white/75 font-semibold block">
              Studio Colophon
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-white leading-snug">
              Connect with SMOL
            </h2>
            <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
              Direct assistance for orders, styling suggestions, and care guidance from our
              Hyderabad studio.
            </p>
          </div>

          <div className="md:col-span-7 bg-white/10 rounded-2xl p-5 sm:p-6 border border-white/15 space-y-3.5 text-xs sm:text-sm">
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-white/85 shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] uppercase tracking-wider text-white/65 block">
                  Phone / WhatsApp — Bhargavi Bejagam
                </span>
                <div className="flex flex-wrap items-center gap-3 mt-0.5">
                  <a href={`tel:+${supportWaDigits}`} className="font-semibold text-white hover:underline">
                    {supportPhone}
                  </a>
                  <a
                    href={`https://wa.me/${supportWaDigits}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white text-[#78182E] text-[11px] font-semibold hover:bg-[#F5F4F2] transition"
                  >
                    <MessageCircle className="w-3 h-3" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-white/85 shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] uppercase tracking-wider text-white/65 block">
                  Email
                </span>
                <a
                  href={`mailto:${supportEmail}`}
                  className="font-medium text-white hover:underline break-all"
                >
                  {supportEmail}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-white/85 shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] uppercase tracking-wider text-white/65 block">
                  Address
                </span>
                <p className="text-white/90 leading-relaxed">
                  {storeAddress}
                </p>
              </div>
            </div>
          </div>
        </section>
      </article>
    </div>
  );
}
