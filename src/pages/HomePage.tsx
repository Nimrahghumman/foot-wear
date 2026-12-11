import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Instagram, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { IMAGES } from '../lib/storage';
import { ProductCard } from '../components/products/ProductCard';
import { ProductImage } from '../components/products/ProductImage';

const HERO_SLIDES = [
  {
    id: 'slide-1',
    kicker: 'Signature Footwear Edit',
    title: 'Precision-Lasted Sneakers & Performance Runners',
    subtitle:
      'Full-grain calfskin court sneakers, engineered knit runners, and Goodyear-welted leather footwear crafted for daily comfort.',
    image: IMAGES.heroBanner,
    ctaLabel: 'Shop Sneakers',
    category: 'Sneakers',
  },
  {
    id: 'slide-2',
    kicker: 'Bespoke Last Series',
    title: 'Hand-Burnished Leather Oxfords & Loafers',
    subtitle:
      'Timeless chestnut brogues and espresso suede loafers built on resoleable Goodyear-welted soles.',
    image: IMAGES.leatherFormal,
    ctaLabel: 'Explore Formal Shoes',
    category: 'Formal & Loafers',
  },
  {
    id: 'slide-3',
    kicker: 'Winter & Street Capsule',
    title: 'Cognac Chelsea Boots & Matte High-Tops',
    subtitle:
      'Full-grain pebbled leather boots and padded high-top court silhouettes built for every terrain.',
    image: IMAGES.bootsHighTop,
    ctaLabel: 'Shop Boots & High-Tops',
    category: 'Boots',
  },
];

const TESTIMONIALS = [
  {
    name: 'Bilal Ahmed',
    city: 'Lahore · White Classic Sneakers',
    quote:
      'The calfskin leather feels substantial and needed zero break-in time. Still looks immaculate after months of daily wear.',
  },
  {
    name: 'Hamza Tariq',
    city: 'Karachi · Black Running Shoes',
    quote:
      'Lightweight knit upper and genuine heel stability for 5km road runs. Arrived in Karachi within 48 hours via Cash on Delivery.',
  },
  {
    name: 'Ayesha Khan',
    city: "Islamabad · Women's Pink Sneakers",
    quote:
      'Blush suede finish is super clean and the memory foam insole makes walking effortless. True to EU sizing.',
  },
];

export function HomePage() {
  const { products, categories, navigate, storeSettings, showToast } = useStore();
  const [slideIndex, setSlideIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<'all' | 'featured' | 'new' | 'bestsellers'>('all');
  const [newsletterEmail, setNewsletterEmail] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const currentSlide = HERO_SLIDES[slideIndex];

  const showcasedProducts = products
    .filter((p) => {
      if (p.status === 'Draft') return false;
      if (activeTab === 'featured') return p.featured;
      if (activeTab === 'new') return p.newArrival;
      if (activeTab === 'bestsellers') return p.bestSeller;
      return true;
    })
    .slice(0, activeTab === 'all' ? 12 : 6);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    setNewsletterEmail('');
    showToast('Subscribed to Stride & Sole footwear drops.');
  };

  return (
    <main>
      {/* 1. Hero Slider */}
      <section className="relative h-[520px] sm:h-[600px] lg:h-[650px] overflow-hidden bg-[#141413]">
        {HERO_SLIDES.map((slide, idx) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-700 ${
              idx === slideIndex ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            <img
              src={slide.image}
              alt={slide.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#141413]/85 via-[#141413]/40 to-[#141413]/20" />
          </div>
        ))}

        <div className="relative z-20 max-w-[1320px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-12 sm:pb-16">
          <div className="max-w-2xl text-[#FAF7F2]">
            <p className="text-xs uppercase tracking-[0.22em] text-[#E3C58D] mb-3">
              {storeSettings.brandName} · {currentSlide.kicker}
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.06] text-balance">
              {currentSlide.title}
            </h1>
            <p className="mt-4 text-sm sm:text-base text-[#E6DEC8] leading-relaxed max-w-xl">
              {currentSlide.subtitle}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigate('shop', { category: currentSlide.category })}
                className="px-7 py-3.5 bg-[#FAF7F2] hover:bg-[#E3C58D] text-[#141413] text-xs font-semibold uppercase tracking-[0.14em] transition-colors inline-flex items-center gap-2.5"
              >
                <span>{currentSlide.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('shop', { category: 'All' })}
                className="px-6 py-3.5 border border-[#FAF7F2]/60 hover:border-[#FAF7F2] text-[#FAF7F2] text-xs font-medium uppercase tracking-[0.14em] transition-colors"
              >
                Shop All 12 Styles
              </button>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-[#FAF7F2]/20 pt-4">
            <div className="flex items-center gap-2">
              {HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSlideIndex(idx)}
                  aria-label={`View slide ${idx + 1}`}
                  className={`h-1.5 transition-all ${
                    idx === slideIndex ? 'w-10 bg-[#E3C58D]' : 'w-4 bg-[#FAF7F2]/40 hover:bg-[#FAF7F2]/70'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setSlideIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
                }
                aria-label="Previous slide"
                className="w-10 h-10 border border-[#FAF7F2]/30 hover:border-[#FAF7F2] text-[#FAF7F2] flex items-center justify-center transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length)}
                aria-label="Next slide"
                className="w-10 h-10 border border-[#FAF7F2]/30 hover:border-[#FAF7F2] text-[#FAF7F2] flex items-center justify-center transition-colors"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Categories Showcase */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E6DEC8]">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#8F6828]">Curated Footwear</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#141413] mt-1">
              Shop by Silhouette
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('shop', { category: 'All' })}
            className="text-xs font-medium uppercase tracking-[0.14em] text-[#141413] hover:text-[#8F6828] inline-flex items-center gap-2 transition-colors self-start sm:self-auto"
          >
            <span>View Full Catalog</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.slice(0, 6).map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => navigate('shop', { category: cat.name })}
              className="group relative aspect-[4/3] overflow-hidden bg-[#F2ECE1] border border-[#E6DEC8] text-left focus-visible:outline-2 focus-visible:outline-[#A67C37]"
            >
              <ProductImage
                src={cat.image}
                alt={cat.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141413]/85 via-[#141413]/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-[#FAF7F2]">
                <h3 className="font-serif text-2xl font-medium leading-tight">{cat.name}</h3>
                <p className="text-xs text-[#E6DEC8] mt-1 line-clamp-1">{cat.description}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Signature Footwear Grid (All 12 / Featured / New Arrivals / Best Sellers) */}
      <section className="bg-white border-y border-[#E6DEC8] py-16 sm:py-20">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E6DEC8]">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#8F6828]">
                Complete Footwear Lineup
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#141413] mt-1">
                Crafted for Every Step
              </h2>
            </div>

            <div className="inline-flex items-center p-1 bg-[#F2ECE1] border border-[#E6DEC8] self-start overflow-x-auto max-w-full">
              {[
                { id: 'all', label: 'All Shoes' },
                { id: 'featured', label: 'Featured' },
                { id: 'new', label: 'New Arrivals' },
                { id: 'bestsellers', label: 'Best Sellers' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'bg-[#141413] text-[#FAF7F2]'
                      : 'text-[#635E56] hover:text-[#141413]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {showcasedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Craftsmanship & Sole Engineering Banner */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 border border-[#E6DEC8] bg-white items-stretch">
          <div className="aspect-[4/3] lg:aspect-auto lg:min-h-[420px] bg-[#F2ECE1] overflow-hidden">
            <ProductImage
              src={IMAGES.leatherFormal}
              alt="Handcrafted Italian Leather Formal Shoes and Suede Loafers"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-8 sm:p-12 lg:p-14 flex flex-col justify-center">
            <p className="text-xs uppercase tracking-[0.18em] text-[#8F6828]">
              Goodyear-Welted &amp; Ortholite Comfort
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#141413] mt-3 leading-tight text-balance">
              Full-Grain Calfskin, Engineered Knit &amp; Stitched Cupsoles
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#635E56] leading-relaxed">
              Every pair at Stride &amp; Sole is inspected for sole bonding, arch ergonomics, and
              premium upper materials. Pay via Cash on Delivery nationwide, Bank Transfer, Easypaisa,
              JazzCash, or order directly on WhatsApp.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm text-[#141413]">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#A67C37] shrink-0" />
                <span>Complimentary shipping across Pakistan above PKR 12,000</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#A67C37] shrink-0" />
                <span>7-day hassle-free EU size exchange guarantee</span>
              </li>
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('shop', { category: 'Formal & Loafers' })}
                className="px-6 py-3 bg-[#141413] hover:bg-[#2B2926] text-[#FAF7F2] text-xs font-medium uppercase tracking-[0.14em] transition-colors"
              >
                Shop Formal &amp; Loafers
              </button>
              <button
                type="button"
                onClick={() => navigate('checkout')}
                className="px-6 py-3 border border-[#E6DEC8] hover:border-[#141413] text-[#141413] text-xs font-medium uppercase tracking-[0.14em] transition-colors"
              >
                Express Checkout
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Verified Reviews, Studio Gallery & Newsletter */}
      <section className="bg-[#F2ECE1]/70 border-t border-[#E6DEC8] py-16 sm:py-20">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div>
            <div className="text-center max-w-xl mx-auto mb-10">
              <p className="text-xs uppercase tracking-[0.18em] text-[#8F6828]">Verified Wearers</p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#141413] mt-1">
                Built for Daily Miles
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {TESTIMONIALS.map((t) => (
                <blockquote
                  key={t.name}
                  className="bg-white border border-[#E6DEC8] p-6 flex flex-col justify-between"
                >
                  <p className="text-sm text-[#141413] leading-relaxed">“{t.quote}”</p>
                  <footer className="mt-5 pt-4 border-t border-[#F2ECE1]">
                    <p className="font-serif text-lg font-medium text-[#141413]">{t.name}</p>
                    <p className="text-xs text-[#635E56]">{t.city}</p>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>

          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[#8F6828] flex items-center gap-1.5">
                  <Instagram className="w-3.5 h-3.5" />
                  <span>@strideandsole.pk</span>
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#141413] mt-1">
                  Studio Footwear Lookbook
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('shop', { category: 'All' })}
                className="text-xs font-medium uppercase tracking-[0.14em] text-[#141413] hover:text-[#8F6828] self-start sm:self-auto"
              >
                Shop All Pairs
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {[
                { img: IMAGES.whiteSneakers, label: 'White Classic Sneakers', cat: 'Sneakers' },
                { img: IMAGES.blackRunning, label: 'Black Running Shoes', cat: 'Running & Sports' },
                { img: IMAGES.leatherFormal, label: 'Leather Formal Oxfords', cat: 'Formal & Loafers' },
                { img: IMAGES.womenPinkSandal, label: "Women's Pink Sneakers", cat: "Women's Collection" },
                { img: IMAGES.bootsHighTop, label: 'Brown Leather Boots', cat: 'Boots' },
                { img: IMAGES.heroBanner, label: 'Premium White Trainers', cat: 'Sneakers' },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => navigate('shop', { category: item.cat })}
                  className="group relative aspect-[4/3] overflow-hidden bg-[#E6DEC8]"
                >
                  <ProductImage
                    src={item.img}
                    alt={item.label}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-[#141413]/0 group-hover:bg-[#141413]/40 transition-colors flex items-end p-3">
                    <span className="text-[11px] font-medium text-white opacity-0 group-hover:opacity-100 transition-opacity">
                      {item.label}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#E6DEC8] p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-lg">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#8F6828]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Member Releases</span>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#141413] mt-1">
                Join the Stride &amp; Sole Dispatch
              </h3>
              <p className="text-sm text-[#635E56] mt-1.5">
                Get early access to restocks, limited leather editions, and seasonal sales.
              </p>
            </div>
            <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
              <input
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="your.name@email.com"
                aria-label="Newsletter email"
                className="w-full sm:w-72 px-4 py-3 bg-[#FAF7F2] border border-[#E6DEC8] text-sm text-[#141413] focus:outline-none focus:border-[#A67C37]"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-[#141413] hover:bg-[#2B2926] text-[#FAF7F2] text-xs font-medium uppercase tracking-[0.14em] transition-colors whitespace-nowrap"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
