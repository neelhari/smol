import React from 'react';
import { ArrowLeft, Mail, Phone, MapPin, ShieldCheck } from 'lucide-react';
import { useShop } from '../context/ShopContext';

const SECTIONS = [
  {
    num: '01',
    title: 'Information We Collect',
    paragraphs: [
      'When you create an account, place an order, or submit a review on SMOL, we collect the information you voluntarily provide — such as your name, email address, optional mobile number, shipping address, pincode, and order details.',
      'We also collect basic technical information needed to keep the website functioning smoothly, such as your saved shopping bag, wishlist items, and session status.',
    ],
  },
  {
    num: '02',
    title: 'How We Use Your Information',
    paragraphs: [
      'Your information is used strictly to process and deliver your jewellery orders, provide customer support, send password-reset codes or order updates via email, display your submitted reviews, and improve the shopping experience on SMOL.',
      'We never sell, rent, or trade your personal information to third-party advertisers or data brokers.',
    ],
  },
  {
    num: '03',
    title: 'Payment & Shipping Partners',
    paragraphs: [
      'Online payments are handled securely by Razorpay. SMOL never sees, collects, or stores your full card numbers, CVV codes, UPI PINs, or net-banking passwords on our servers.',
      'To deliver website orders, we share only the necessary shipping details (your name, delivery address, phone number, and package details) with our logistics partner, Shiprocket, and assigned courier services.',
    ],
  },
  {
    num: '04',
    title: 'Cookies & Local Storage',
    paragraphs: [
      'We use secure, HTTP-only session cookies to keep you safely signed in to your account and protect your session from unauthorized access.',
      'We also use your browser’s local storage to remember your shopping bag and wishlist between visits so you do not lose items when refreshing the page.',
    ],
  },
  {
    num: '05',
    title: 'Data Security',
    paragraphs: [
      'Account passwords are stored using one-way cryptographic hashing and are never stored as plain text. Our APIs validate inputs and protect sensitive endpoints against unauthorized access.',
      'While we take reasonable technical measures to safeguard your data, no online service can guarantee 100% absolute security. We encourage you to choose a strong password and keep your login credentials confidential.',
    ],
  },
  {
    num: '06',
    title: 'Your Rights & Choices',
    paragraphs: [
      'You may update your profile details anytime from your Account page. You may also request access to, correction of, or deletion of your account information or published reviews by contacting our support email below.',
    ],
  },
  {
    num: '07',
    title: 'Children’s Privacy',
    paragraphs: [
      'Our store is intended for adults and shoppers capable of making lawful online purchases. We do not knowingly collect personal information from children under the age of 13. If you believe such data has been shared with us, please contact us so we can remove it promptly.',
    ],
  },
  {
    num: '08',
    title: 'Policy Updates',
    paragraphs: [
      'We may update this Privacy Policy from time to time to reflect store improvements, new features, or legal requirements. Changes will be posted directly on this page with an updated revision date.',
    ],
  },
];

export default function PrivacyView() {
  const { setCurrentView, storeSettings } = useShop();

  const storeName = storeSettings?.store_name || 'SMOL';
  const supportPhone = storeSettings?.support_phone || '+91 96035 63863';
  const rawPhoneDigits = String(supportPhone).replace(/\D/g, '');
  const supportWaDigits = rawPhoneDigits.length === 10 ? `91${rawPhoneDigits}` : rawPhoneDigits || '919603563863';
  const supportEmail = storeSettings?.support_email || 'bhargavishetty2406@gmail.com';
  const storeAddress =
    storeSettings?.store_address ||
    'Shathavahana Nagar, Road No. 4, Plot No. 76, H.No. 3-2-103, LB Nagar, Hyderabad, Telangana – 500074';

  return (
    <div className="min-h-screen bg-white text-[#1D1B1A] pb-24">
      {/* Top Strip */}
      <div className="border-b border-[#E2DFDA] bg-[#F5F4F2]">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 py-3 flex items-center justify-between text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#6E6A66]">
          <button
            type="button"
            onClick={() => setCurrentView('home')}
            className="inline-flex items-center gap-1.5 text-[#1D1B1A] hover:text-[#78182E] font-medium transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>
          <span className="hidden sm:inline">Legal &amp; Store Policies</span>
          <span className="text-[#78182E] font-semibold">Updated Dec 2026</span>
        </div>
      </div>

      {/* Masthead */}
      <header className="max-w-4xl mx-auto px-4 sm:px-8 pt-10 pb-8 sm:pt-14 sm:pb-10 text-center border-b border-[#E2DFDA]">
        <div className="w-11 h-11 rounded-full bg-[#FAF5EE] border border-[#E5D6C3] text-[#78182E] flex items-center justify-center mx-auto mb-3">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <p className="text-[10px] sm:text-xs uppercase tracking-[0.3em] text-[#78182E] font-semibold mb-2">
          {storeName} Policies
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-normal text-[#1D1B1A] tracking-tight leading-[1.05]">
          Privacy <span className="italic text-[#78182E]">Policy</span>
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-xs sm:text-sm text-[#6E6A66] leading-relaxed">
          Your trust matters to us. Here is a plain-English summary of what information SMOL
          collects, how we protect it, and how it is used to fulfil your orders.
        </p>
      </header>

      {/* Sections */}
      <article className="max-w-4xl mx-auto px-4 sm:px-8 pt-8 sm:pt-12 divide-y divide-[#EDE8E0]">
        {SECTIONS.map((sec) => (
          <section key={sec.num} className="py-6 sm:py-8 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6">
            <div className="sm:col-span-4">
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#78182E] block mb-1">
                Section {sec.num}
              </span>
              <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1D1B1A] leading-snug">
                {sec.title}
              </h2>
            </div>
            <div className="sm:col-span-8 space-y-3 text-xs sm:text-sm text-[#1D1B1A]/80 leading-relaxed">
              {sec.paragraphs.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}
            </div>
          </section>
        ))}

        {/* Grievance Officer / Contact */}
        <section className="py-8 sm:py-10 grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6">
          <div className="sm:col-span-4">
            <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#78182E] block mb-1">
              Section 09
            </span>
            <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1D1B1A] leading-snug">
              Grievance Officer &amp; Contact
            </h2>
          </div>
          <div className="sm:col-span-8 bg-[#FAF5EE] border border-[#EADFCF] rounded-2xl p-5 sm:p-6 space-y-3 text-xs sm:text-sm text-[#1D1B1A]/85">
            <p className="text-xs text-[#5C514B]">
              For any privacy questions, data deletion requests, or order-related concerns, please
              reach out directly to:
            </p>
            <p className="font-semibold text-[#1D1B1A]">Bhargavi Bejagam — SMOL</p>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#78182E] shrink-0" />
              <a href={`tel:+${supportWaDigits}`} className="hover:text-[#78182E] transition">
                {supportPhone}
              </a>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#78182E] shrink-0" />
              <a href={`mailto:${supportEmail}`} className="hover:text-[#78182E] transition break-all">
                {supportEmail}
              </a>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#78182E] shrink-0 mt-0.5" />
              <span className="leading-relaxed text-[#5C514B]">{storeAddress}</span>
            </div>
          </div>
        </section>
      </article>

      {/* Cross-Link Footer CTA */}
      <div className="max-w-4xl mx-auto px-4 sm:px-8 pt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2DFDA]">
        <button
          type="button"
          onClick={() => setCurrentView('terms')}
          className="text-xs font-semibold uppercase tracking-[0.18em] text-[#78182E] hover:underline"
        >
          Read Terms &amp; Conditions →
        </button>
        <button
          type="button"
          onClick={() => setCurrentView('home')}
          className="px-5 py-2.5 rounded-full bg-[#78182E] hover:bg-[#5E0F1A] text-white text-[11px] font-semibold uppercase tracking-[0.18em] transition"
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
}
