import React from 'react';
import { X, Ruler, CheckCircle2 } from 'lucide-react';

export default function SizeGuideModal({ isOpen, onClose, selectedSize, onSelectSize }) {
  if (!isOpen) return null;

  const sizes = [
    { size: 6, innerDiameter: '16.5 mm', circumference: '51.9 mm' },
    { size: 7, innerDiameter: '17.3 mm', circumference: '54.4 mm' },
    { size: 8, innerDiameter: '18.1 mm', circumference: '57.0 mm', recommended: true },
    { size: 9, innerDiameter: '18.9 mm', circumference: '59.5 mm' },
    { size: 10, innerDiameter: '19.8 mm', circumference: '62.1 mm' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-porcelain rounded-3xl shadow-2xl border border-warm-cream overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-butter/60 border-b border-warm-cream flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Ruler className="w-5 h-5 text-burgundy" />
            <h3 className="font-serif text-lg font-bold text-stone-charcoal">Ring Size Guide</h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-rustic hover:bg-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          <p className="text-xs text-rustic leading-relaxed">
            All sizes follow Indian & Asian standard ring sizing. If you are between sizes, we recommend ordering one size larger.
          </p>

          {/* Size Chart Table */}
          <div className="overflow-hidden rounded-2xl border border-warm-cream/80 bg-white">
            <table className="w-full text-xs text-left">
              <thead className="bg-butter/50 text-rustic font-semibold border-b border-warm-cream">
                <tr>
                  <th className="py-2.5 px-3">Size (IN)</th>
                  <th className="py-2.5 px-3">Diameter</th>
                  <th className="py-2.5 px-3">Circumference</th>
                  <th className="py-2.5 px-2 text-center">Select</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-warm-cream/40">
                {sizes.map((row) => {
                  const isSelected = selectedSize === row.size;
                  return (
                    <tr
                      key={row.size}
                      onClick={() => onSelectSize(row.size)}
                      className={`cursor-pointer transition hover:bg-butter/30 ${
                        isSelected ? 'bg-burgundy/5 font-semibold text-burgundy' : 'text-stone-charcoal'
                      }`}
                    >
                      <td className="py-2.5 px-3 flex items-center gap-1.5 font-bold">
                        <span>{row.size}</span>
                        {row.recommended && (
                          <span className="text-[9px] bg-golden/20 text-stone-charcoal px-1.5 py-0.2 rounded font-normal">
                            Avg
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3">{row.innerDiameter}</td>
                      <td className="py-2.5 px-3">{row.circumference}</td>
                      <td className="py-2.5 px-2 text-center">
                        <button
                          type="button"
                          className={`w-6 h-6 rounded-full inline-flex items-center justify-center text-xs ${
                            isSelected ? 'bg-burgundy text-white' : 'border border-warm-cream text-rustic'
                          }`}
                        >
                          {isSelected ? '✓' : ''}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Quick Measurement Tip */}
          <div className="p-3.5 bg-butter/40 rounded-2xl border border-warm-cream/60 text-xs space-y-1.5">
            <span className="font-semibold text-stone-charcoal flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-burgundy" /> How to measure at home
            </span>
            <p className="text-[11px] text-rustic leading-normal">
              Wrap a strip of paper around your ring finger, mark where it overlaps, and measure the length in millimeters to find your circumference.
            </p>
          </div>

          <button
            onClick={onClose}
            className="w-full py-3 rounded-full bg-burgundy text-white font-semibold text-sm hover:bg-burgundy-hover transition shadow-md"
          >
            Confirm Size ({selectedSize})
          </button>
        </div>
      </div>
    </div>
  );
}
