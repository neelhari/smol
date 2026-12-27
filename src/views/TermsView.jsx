import React from 'react';
import { ArrowLeft, Mail, Phone, MapPin } from 'lucide-react';
import { useShop } from '../context/ShopContext';

const CLAUSES = [
  {
    num: '01',
    title: 'Acceptance of Terms',
    paragraphs: [
      'By accessing, browsing, or placing an order on SMOL (smolshop.in), you agree to be bound by these Terms & Conditions, our Privacy Policy, and any other store guidelines published on this website.',
      'If you do not agree with any part of these terms, please refrain from using the website or completing a purchase.',
    ],
  },
  {
    num: '02',
    title: 'Products & Anti-Tarnish Jewellery Care',
    paragraphs: [
      'SMOL offers contemporary anti-tarnish fashion jewellery thoughtfully selected for everyday wear. Every effort is made to display product colours, sizes, and finishes accurately; however, minor variations may appear due to lighting and screen settings.',
      'To preserve the shine and longevity of your pieces, avoid direct contact with harsh perfumes, bleach, chlorinated pools, or abrasive surfaces. Gently wipe with a soft dry cloth after wear and store pieces in the pouch or box provided.',
    ],
  },
  {
    num: '03',
    title: 'Pricing & Payments',
    paragraphs: [
      'All prices are listed in Indian Rupees (INR) and are inclusive of applicable taxes unless explicitly stated otherwise. Shipping charges, if any, are calculated transparently at checkout before you confirm payment.',
      'Online prepaid orders (UPI, credit/debit cards, net banking) are processed securely through Razorpay. Cash on Delivery (COD) is available on eligible orders and pincodes. We reserve the right to update product pricing or promotional coupons at any time without prior notice.',
    ],
  },
  {
    num: '04',
    title: 'Stock Availability & Order Confirmation',
    paragraphs: [
      'All orders are subject to live stock availability. Stock counts are automatically updated when an order is placed. Items that are out of stock cannot be ordered until restocked.',
      'In the rare event of a stock discrepancy or technical error after payment, we will contact you promptly via email or phone to offer a suitable replacement or issue a full refund to your original payment method.',
    ],
  },
  {
    num: '05',
    title: 'Shipping & Delivery',
    paragraphs: [
      'Website orders are dispatched through our logistics partner, Shiprocket, from our Hyderabad studio. Estimated delivery timelines are typically 3–5 business days across most serviceable Indian pincodes, though remote areas or unforeseen carrier delays may take slightly longer.',
      'WhatsApp orders are self-coordinated directly with our support team. Please ensure your delivery address, phone number, and pincode are accurate; SMOL cannot be held responsible for delays caused by incorrect shipping details.',
    ],
  },
  {
    num: '06',
    title: 'Returns, Replacements & Exchanges',
    paragraphs: [
      'We offer a 7-day easy return or exchange window from the date of delivery for damaged, defective, or incorrect items. For hygiene and quality reasons, items must be unused, unworn, and returned in their original packaging with tags intact.',
      'To raise a return or exchange request for a damaged shipment, please share a clear unboxing video and photos with our support team via WhatsApp or email within 48 hours of delivery.',
    ],
  },
  {
    num: '07',
    title: 'User Accounts & Customer Reviews',
    paragraphs: [
      'To place an order or publish a review, you must sign in with a valid email address and maintain the confidentiality of your account password. You are responsible for all activity under your account.',
      'Customer reviews submitted on SMOL are published in real time to help fellow shoppers. By posting a review, you confirm it reflects your genuine experience and contains no offensive, misleading, or promotional spam content. SMOL reserves the right to hide or remove reviews that violate these standards.',
    ],
  },
  {
    num: '08',
    title: 'Intellectual Property',
    paragraphs: [
      'All brand logos, photography, product descriptions, graphics, and editorial content on this website belong to SMOL and may not be copied, reproduced, redistributed, or used commercially without prior written permission.',
    ],
  },
  {
    num: '09',
    title: 'Limitation of Liability',
    paragraphs: [
      'To the fullest extent permitted by applicable law, SMOL shall not be liable for any indirect, incidental, or consequential damages arising from the use of our website, carrier delays, or improper product care. Our total liability for any claim relating to an order shall not exceed the amount actually paid for that order.',
    ],
  },
  {
    num: '10',
    title: 'Governing Law & Jurisdiction',
    paragraphs: [
      'These Terms & Conditions are governed by and construed in accordance with the laws of India. Any disputes arising in connection with these terms or your purchase shall be subject to the exclusive jurisdiction of the courts in Hyderabad, Telangana.',
    ],
  },
];

export default function TermsView() {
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
        <p className="text-[10px] sm:text-xs uppercase tracking-[0.3em] text-[#78182E] font-semibold mb-3">
          {storeName} Policies
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-normal text-[#1D1B1A] tracking-tight leading-[1.05]">
          Terms &amp; <span className="italic text-[#78182E]">Conditions</span>
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-xs sm:text-sm text-[#6E6A66] leading-relaxed">
          Clear, fair guidelines covering orders, payments, anti-tarnish jewellery care, shipping,
          returns, and customer accounts on SMOL.
        </p>
      </header>

      {/* Clauses */}
      <article className="max-w-4xl mx-auto px-4 sm:px-8 pt-8 sm:pt-12 divide-y divide-[#EDE8E0]">
        {CLAUSES.map((clause) => (
          <section key={clause.num} className="py-6 sm:py-8 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6">
            <div className="sm:col-span-4">
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#78182E] block mb-1">
                Clause {clause.num}
              </span>
              <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1D1B1A] leading-snug">
                {clause.title}
              </h2>
            </div>
            <div className="sm:col-span-8 space-y-3 text-xs sm:text-sm text-[#1D1B1A]/80 leading-relaxed">
              {clause.paragraphs.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}
            </div>
          </section>
        ))}

        {/* Contact Clause */}
        <section className="py-8 sm:py-10 grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6">
          <div className="sm:col-span-4">
            <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#78182E] block mb-1">
              Clause 11
            </span>
            <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1D1B1A] leading-snug">
              Contact Us
            </h2>
          </div>
          <div className="sm:col-span-8 bg-[#FAF5EE] border border-[#EADFCF] rounded-2xl p-5 sm:p-6 space-y-3 text-xs sm:text-sm text-[#1D1B1A]/85">
            <p className="font-semibold text-[#1D1B1A]">SMOL — Bhargavi Bejagam</p>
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
          onClick={() => setCurrentView('privacy')}
          className="text-xs font-semibold uppercase tracking-[0.18em] text-[#78182E] hover:underline"
        >
          Read Privacy Policy →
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
