import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Star, Heart, Shield, RefreshCw } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCart } from '../context/CartContext.jsx';
import axios from 'axios';

// Register ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

// Custom SVGs for fruits to animate
const StrawberrySVG = () => (
  <svg className="w-12 h-12 md:w-20 md:h-20 drop-shadow-xl" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M50 90C75 90 85 55 80 30C75 5 25 5 20 30C15 55 25 90 50 90Z" fill="#FD4F4F" />
    <path d="M50 20C55 20 60 10 75 15C60 20 55 30 50 30C45 30 40 20 25 15C40 10 45 20 50 20Z" fill="#3E9B77" />
    <circle cx="35" cy="40" r="2.5" fill="#FFE3A3" />
    <circle cx="65" cy="40" r="2.5" fill="#FFE3A3" />
    <circle cx="50" cy="50" r="2.5" fill="#FFE3A3" />
    <circle cx="40" cy="65" r="2.5" fill="#FFE3A3" />
    <circle cx="60" cy="65" r="2.5" fill="#FFE3A3" />
    <circle cx="50" cy="75" r="2.5" fill="#FFE3A3" />
  </svg>
);

const LemonSliceSVG = () => (
  <svg className="w-16 h-16 md:w-24 md:h-24 drop-shadow-xl animate-spin-slow" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="50" cy="50" r="45" fill="#FCE865" stroke="#E5BA09" strokeWidth="3" />
    <circle cx="50" cy="50" r="40" fill="#FFFBE3" />
    {/* Wedges */}
    {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
      <path
        key={i}
        d="M50 50 L50 14 A 36 36 0 0 1 75 25 Z"
        fill="#FCE865"
        stroke="#E5BA09"
        strokeWidth="1.5"
        transform={`rotate(${angle} 50 50)`}
      />
    ))}
    <circle cx="50" cy="50" r="10" fill="#FFFBE3" />
  </svg>
);

const MintLeafSVG = () => (
  <svg className="w-10 h-10 md:w-16 md:h-16 drop-shadow-lg" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M10 90C40 90 90 60 90 20C90 20 60 10 30 40C10 60 10 90 10 90Z" fill="#3E9B77" />
    <path d="M10 90C30 70 60 40 90 20" stroke="#256B51" strokeWidth="2.5" />
    <path d="M30 70C40 65 45 55 50 55" stroke="#256B51" strokeWidth="1.5" />
    <path d="M45 55C55 50 60 40 65 40" stroke="#256B51" strokeWidth="1.5" />
  </svg>
);

const PeachSVG = () => (
  <svg className="w-14 h-14 md:w-22 md:h-22 drop-shadow-xl" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="50" cy="55" r="35" fill="#FFA570" />
    <path d="M50 20C55 10 70 5 80 15C75 25 60 30 50 30" fill="#3E9B77" />
    <path d="M42 55C42 45 58 45 58 55C58 70 42 70 42 55Z" fill="#FF8642" opacity="0.3" />
    <path d="M50 20C47 28 47 40 50 90" stroke="#E05B16" strokeWidth="2" strokeDasharray="3 3" />
  </svg>
);

export const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const heroRef = useRef(null);
  const titleRef = useRef(null);
  const descriptionRef = useRef(null);
  const ctaRef = useRef(null);
  const showcaseRef = useRef(null);
  const statsSectionRef = useRef(null);
  const testimonialsRef = useRef(null);

  const fruit1Ref = useRef(null);
  const fruit2Ref = useRef(null);
  const fruit3Ref = useRef(null);
  const fruit4Ref = useRef(null);

  const navigate = useNavigate();

  // Load featured items
  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const { data } = await axios.get('/api/products');
        setFeaturedProducts(data.products.slice(0, 3));
      } catch (err) {
        console.error(err);
      }
    };
    fetchFeatured();
  }, []);

  useEffect(() => {
    // 1. Hero Entrance animations
    const tl = gsap.timeline();
    
    // Split title reveal
    tl.fromTo(titleRef.current.children, 
      { y: 80, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, ease: 'power4.out', stagger: 0.15 }
    )
    .fromTo(descriptionRef.current,
      { y: 30, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' },
      '-=0.6'
    )
    .fromTo(ctaRef.current,
      { scale: 0.9, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(2)' },
      '-=0.4'
    );

    // 2. Parallax Floating Fruits (mouse interaction & scroll)
    const handleMouseMove = (e) => {
      const { clientX, clientY } = e;
      const xPos = (clientX / window.innerWidth - 0.5) * 35;
      const yPos = (clientY / window.innerHeight - 0.5) * 35;

      gsap.to(fruit1Ref.current, { x: xPos * 1.5, y: yPos * 1.5, duration: 1 });
      gsap.to(fruit2Ref.current, { x: -xPos * 1.2, y: -yPos * 1.2, duration: 1 });
      gsap.to(fruit3Ref.current, { x: xPos * 0.8, y: -yPos * 0.8, duration: 1 });
      gsap.to(fruit4Ref.current, { x: -xPos * 0.9, y: yPos * 0.9, duration: 1 });
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Scroll trigger for floating fruits
    gsap.to([fruit1Ref.current, fruit3Ref.current], {
      y: '-=150',
      ease: 'none',
      scrollTrigger: {
        trigger: heroRef.current,
        start: 'top top',
        end: 'bottom top',
        scrub: 1
      }
    });

    gsap.to([fruit2Ref.current, fruit4Ref.current], {
      y: '+=100',
      ease: 'none',
      scrollTrigger: {
        trigger: heroRef.current,
        start: 'top top',
        end: 'bottom top',
        scrub: 1
      }
    });

    // 3. Stats counter reveal
    const statCounters = statsSectionRef.current?.querySelectorAll('.stat-counter');
    if (statCounters) {
      statCounters.forEach((counter) => {
        const targetVal = parseInt(counter.getAttribute('data-target'), 10);
        gsap.fromTo(counter, 
          { textContent: 0 },
          {
            textContent: targetVal,
            duration: 2.5,
            ease: 'power3.out',
            snap: { textContent: 1 },
            scrollTrigger: {
              trigger: statsSectionRef.current,
              start: 'top 85%'
            }
          }
        );
      });
    }

    // 4. Horizontal scroll showcase section
    const panels = showcaseRef.current?.querySelectorAll('.showcase-panel');
    if (showcaseRef.current && panels?.length) {
      gsap.to(panels, {
        xPercent: -100 * (panels.length - 1),
        ease: 'none',
        scrollTrigger: {
          trigger: showcaseRef.current,
          pin: true,
          scrub: 1,
          start: 'top top',
          end: () => `+=${showcaseRef.current.offsetWidth}`
        }
      });
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, [featuredProducts]);

  return (
    <div className="relative">
      {/* Hero Section */}
      <section ref={heroRef} className="relative min-h-[95vh] flex items-center justify-center pt-24 px-6 overflow-hidden">
        {/* Floating Fruit Decor */}
        <div ref={fruit1Ref} className="absolute top-[20%] left-[10%] z-10 pointer-events-none">
          <StrawberrySVG />
        </div>
        <div ref={fruit2Ref} className="absolute bottom-[20%] left-[15%] z-10 pointer-events-none">
          <LemonSliceSVG />
        </div>
        <div ref={fruit3Ref} className="absolute top-[15%] right-[10%] z-10 pointer-events-none">
          <MintLeafSVG />
        </div>
        <div ref={fruit4Ref} className="absolute bottom-[25%] right-[15%] z-10 pointer-events-none">
          <PeachSVG />
        </div>

        {/* Hero Background Grid */}
        <div className="absolute inset-0 bg-[radial-gradient(#EFECE6_1.5px,transparent_1.5px)] [background-size:24px_24px] opacity-60" />

        {/* Center Content */}
        <div className="max-w-4xl text-center z-20">
          <div ref={titleRef} className="overflow-hidden mb-6">
            <h1 className="text-4xl sm:text-6xl md:text-8xl font-black font-heading text-brand-dark leading-none tracking-tighter">
              DRINK NATURE.
            </h1>
            <h1 className="text-4xl sm:text-6xl md:text-8xl font-black font-heading text-brand-peach leading-none tracking-tighter">
              FEEL SPARKLING.
            </h1>
          </div>

          <p ref={descriptionRef} className="text-brand-dark/70 text-base sm:text-xl font-semibold max-w-xl mx-auto mb-10 leading-relaxed">
            Organic botanicals, prebiotic-fortified, and sweetened lightly with pure agave. Elevate your everyday sip.
          </p>

          <div ref={ctaRef} className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/shop"
              className="px-8 py-4.5 bg-brand-dark text-white rounded-full font-bold font-heading text-sm uppercase tracking-widest hover:bg-brand-peach hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
            >
              Shop Flavors <ArrowRight size={16} />
            </Link>
            <a
              href="#story"
              className="px-8 py-4.5 bg-white border border-brand-clay-dark text-brand-dark rounded-full font-bold font-heading text-sm uppercase tracking-widest hover:bg-brand-clay-bg transition-colors"
            >
              Our Story
            </a>
          </div>
        </div>
      </section>

      {/* Benefits Badges */}
      <section className="bg-brand-dark text-brand-cream py-10 px-6 border-y border-white/10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          <div className="flex items-center gap-4">
            <span className="w-12 h-12 rounded-full bg-brand-peach flex items-center justify-center text-white text-xl">🌱</span>
            <div>
              <h5 className="font-heading text-sm font-bold uppercase tracking-wider">100% Organic</h5>
              <p className="text-brand-cream/60 text-xs mt-0.5">Real herbs, real fruits</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="w-12 h-12 rounded-full bg-brand-mint flex items-center justify-center text-white text-xl">🍬</span>
            <div>
              <h5 className="font-heading text-sm font-bold uppercase tracking-wider">No Added Sugar</h5>
              <p className="text-brand-cream/60 text-xs mt-0.5">Agave & Stevia leaf only</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="w-12 h-12 rounded-full bg-brand-lavender flex items-center justify-center text-white text-xl">🧘</span>
            <div>
              <h5 className="font-heading text-sm font-bold uppercase tracking-wider">Adaptogens</h5>
              <p className="text-brand-cream/60 text-xs mt-0.5">L-Theanine & Ginseng</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="w-12 h-12 rounded-full bg-brand-lemon flex items-center justify-center text-brand-dark text-xl">🥤</span>
            <div>
              <h5 className="font-heading text-sm font-bold uppercase tracking-wider">Prebiotics</h5>
              <p className="text-brand-cream/60 text-xs mt-0.5">Chicory Root Inulin fiber</p>
            </div>
          </div>
        </div>
      </section>

      {/* Horizontal Scroll Showcase Section */}
      <section ref={showcaseRef} className="relative h-screen w-full overflow-hidden flex bg-brand-dark">
        {/* Panel 1 */}
        <div className="showcase-panel w-screen h-screen flex-shrink-0 flex items-center justify-center bg-brand-peach-bg px-6 relative">
          <div className="absolute top-[10%] left-[10%] text-brand-peach text-9xl font-black opacity-10 font-heading select-none pointer-events-none">GOLDEN</div>
          <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center gap-12 z-10">
            <div className="w-48 h-80 rounded-2xl shadow-2xl bg-gradient-to-b from-white via-neutral-100 to-neutral-200 border border-neutral-300 overflow-hidden flex flex-col justify-between py-6 items-center flex-shrink-0">
              <div className="absolute top-0 w-full h-3 bg-gradient-to-r from-neutral-300 via-neutral-200 to-neutral-400 border-b border-neutral-300" />
              <div className="w-36 h-48 rounded-xl bg-gradient-to-tr from-[#FFD8C9] to-[#FFAB8B] flex flex-col items-center justify-center p-3 text-center border border-white/40 shadow-inner">
                <span className="text-[10px] uppercase font-bold tracking-widest text-brand-dark opacity-60">Nectar</span>
                <span className="text-md font-extrabold font-heading text-brand-dark leading-tight mt-1">Golden Sol</span>
              </div>
              <span className="text-[9px] tracking-widest font-extrabold uppercase text-neutral-400">12 FL OZ</span>
            </div>
            <div className="max-w-md text-brand-dark">
              <span className="text-xs uppercase font-extrabold tracking-widest text-brand-peach">Flavor Spotlight</span>
              <h3 className="text-3xl md:text-5xl font-black font-heading tracking-tight mt-2 mb-4">GOLDEN SOL</h3>
              <p className="font-semibold text-sm text-brand-dark/70 mb-6 leading-relaxed">Georgia Peaches, prebiotic chicory fibers, and refreshing carbonation. Tastes like summer evenings in a can.</p>
              <Link to="/shop" className="text-xs font-extrabold uppercase tracking-widest text-brand-dark hover:text-brand-peach flex items-center gap-2">
                Discover More <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>

        {/* Panel 2 */}
        <div className="showcase-panel w-screen h-screen flex-shrink-0 flex items-center justify-center bg-brand-mint-bg px-6 relative">
          <div className="absolute top-[10%] left-[10%] text-brand-mint text-9xl font-black opacity-10 font-heading select-none pointer-events-none">MEADOW</div>
          <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center gap-12 z-10">
            <div className="w-48 h-80 rounded-2xl shadow-2xl bg-gradient-to-b from-white via-neutral-100 to-neutral-200 border border-neutral-300 overflow-hidden flex flex-col justify-between py-6 items-center flex-shrink-0">
              <div className="absolute top-0 w-full h-3 bg-gradient-to-r from-neutral-300 via-neutral-200 to-neutral-400 border-b border-neutral-300" />
              <div className="w-36 h-48 rounded-xl bg-gradient-to-tr from-[#D4F3E0] to-[#9AE4B6] flex flex-col items-center justify-center p-3 text-center border border-white/40 shadow-inner">
                <span className="text-[10px] uppercase font-bold tracking-widest text-brand-dark opacity-60">Nectar</span>
                <span className="text-md font-extrabold font-heading text-brand-dark leading-tight mt-1">Mint Meadow</span>
              </div>
              <span className="text-[9px] tracking-widest font-extrabold uppercase text-neutral-400">12 FL OZ</span>
            </div>
            <div className="max-w-md text-brand-dark">
              <span className="text-xs uppercase font-extrabold tracking-widest text-brand-mint">Flavor Spotlight</span>
              <h3 className="text-3xl md:text-5xl font-black font-heading tracking-tight mt-2 mb-4">MINT MEADOW</h3>
              <p className="font-semibold text-sm text-brand-dark/70 mb-6 leading-relaxed">Cucumber distillates, spearmint leaves, and clean agaves. The ultimate physical and mental cooldown helper.</p>
              <Link to="/shop" className="text-xs font-extrabold uppercase tracking-widest text-brand-dark hover:text-brand-mint flex items-center gap-2">
                Discover More <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>

        {/* Panel 3 */}
        <div className="showcase-panel w-screen h-screen flex-shrink-0 flex items-center justify-center bg-brand-lavender-bg px-6 relative">
          <div className="absolute top-[10%] left-[10%] text-brand-lavender text-9xl font-black opacity-15 font-heading select-none pointer-events-none">LUMINA</div>
          <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center gap-12 z-10">
            <div className="w-48 h-80 rounded-2xl shadow-2xl bg-gradient-to-b from-white via-neutral-100 to-neutral-200 border border-neutral-300 overflow-hidden flex flex-col justify-between py-6 items-center flex-shrink-0">
              <div className="absolute top-0 w-full h-3 bg-gradient-to-r from-neutral-300 via-neutral-200 to-neutral-400 border-b border-neutral-300" />
              <div className="w-36 h-48 rounded-xl bg-gradient-to-tr from-[#EBE5FC] to-[#C9BAFA] flex flex-col items-center justify-center p-3 text-center border border-white/40 shadow-inner">
                <span className="text-[10px] uppercase font-bold tracking-widest text-brand-dark opacity-60">Nectar</span>
                <span className="text-md font-extrabold font-heading text-brand-dark leading-tight mt-1">Lumina</span>
              </div>
              <span className="text-[9px] tracking-widest font-extrabold uppercase text-neutral-400">12 FL OZ</span>
            </div>
            <div className="max-w-md text-brand-dark">
              <span className="text-xs uppercase font-extrabold tracking-widest text-brand-lavender">Flavor Spotlight</span>
              <h3 className="text-3xl md:text-5xl font-black font-heading tracking-tight mt-2 mb-4">LUMINA BLOSSOM</h3>
              <p className="font-semibold text-sm text-brand-dark/70 mb-6 leading-relaxed">Relaxing English lavender extracts, damask rose, and L-Theanine. Centering and restorative floral sparkler.</p>
              <Link to="/shop" className="text-xs font-extrabold uppercase tracking-widest text-brand-dark hover:text-brand-lavender flex items-center gap-2">
                Discover More <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Storytelling Section */}
      <section id="story" className="py-24 px-6 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
        {/* Left: Asymmetrical imagery block */}
        <div className="relative flex justify-center">
          <div className="relative w-full max-w-md aspect-[4/5] rounded-[3rem] overflow-hidden shadow-2xl border-4 border-white bg-brand-peach-bg flex items-center justify-center p-12">
            <span className="text-9xl">🌿</span>
            <div className="absolute bottom-6 right-6 w-32 h-32 rounded-3xl bg-brand-mint-bg border-4 border-white shadow-xl flex items-center justify-center text-4xl">
              🍯
            </div>
          </div>
        </div>

        {/* Right Details */}
        <div className="space-y-6">
          <span className="text-xs uppercase font-extrabold tracking-widest text-brand-peach">Our Philosophy</span>
          <h2 className="text-3xl sm:text-5xl font-black font-heading tracking-tight text-brand-dark leading-none">
            WELLNESS DOESN’T HAVE TO BE BORING.
          </h2>
          <p className="text-brand-dark/70 text-base leading-relaxed">
            We started Nectar because we were tired of sparkling waters that tasted like chemical drafts and sodas packed with 40g of refined corn syrup.
          </p>
          <p className="text-brand-dark/70 text-base leading-relaxed">
            We combined premium wildcrafted herbs and blossoms with real, cold-pressed fruit extracts. Then we added L-Theanine to calm the nervous system, Ginseng to boost focus, and Prebiotic fibers to nurture digestive health.
          </p>
          <div className="pt-4">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider px-6 py-4.5 bg-brand-dark hover:bg-brand-peach text-white rounded-full transition-colors"
            >
              Browse The Shop <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* Counter Statistics Section */}
      <section ref={statsSectionRef} className="bg-brand-clay-bg border-y border-brand-clay-dark py-20 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
          <div>
            <span className="text-5xl md:text-7xl font-black font-heading text-brand-peach block mb-2">
              <span className="stat-counter" data-target="98">0</span>%
            </span>
            <span className="text-xs font-extrabold uppercase tracking-widest text-brand-dark/50">Organic Botanical Sourcing</span>
          </div>
          <div>
            <span className="text-5xl md:text-7xl font-black font-heading text-brand-mint block mb-2">
              <span className="stat-counter" data-target="2">0</span>g
            </span>
            <span className="text-xs font-extrabold uppercase tracking-widest text-brand-dark/50">Avg. Sugar Per Can</span>
          </div>
          <div>
            <span className="text-5xl md:text-7xl font-black font-heading text-brand-lavender block mb-2">
              <span className="stat-counter" data-target="100">0</span>k+
            </span>
            <span className="text-xs font-extrabold uppercase tracking-widest text-brand-dark/50">Satisfied Happy Sippers</span>
          </div>
        </div>
      </section>

      {/* Featured Shop Products Section */}
      <section className="py-24 px-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-baseline mb-12">
          <div>
            <span className="text-xs uppercase font-extrabold tracking-widest text-brand-peach">Our Favorites</span>
            <h2 className="text-3xl md:text-5xl font-black font-heading tracking-tight text-brand-dark mt-2">FEATURED BEVERAGES</h2>
          </div>
          <Link to="/shop" className="text-xs font-extrabold uppercase tracking-widest text-brand-dark hover:text-brand-peach flex items-center gap-2 mt-4 sm:mt-0">
            View All Shop <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
          {featuredProducts.map((product) => (
            <div key={product._id} className="interactive">
              {/* Product Can */}
              <div className={`rounded-4xl border-2 p-6 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl bg-white border-brand-clay-dark`}>
                <Link to={`/products/${product.slug}`} className="block relative w-full aspect-square mb-6 overflow-hidden rounded-3xl bg-neutral-100 flex items-center justify-center">
                  <span className="text-6xl">🍹</span>
                </Link>
                <div className="flex justify-between items-start mb-2">
                  <Link to={`/products/${product.slug}`}>
                    <h4 className="font-heading text-lg font-bold hover:underline">{product.name}</h4>
                  </Link>
                  <span className="text-xs font-bold text-brand-peach uppercase">{product.themeColor}</span>
                </div>
                <p className="text-brand-dark/60 text-xs mb-4 line-clamp-2">{product.shortDescription || product.description}</p>
                <div className="flex justify-between items-center">
                  <span className="font-heading font-bold text-lg text-brand-dark">${product.price.toFixed(2)}</span>
                  <Link to={`/products/${product.slug}`} className="text-xs font-bold uppercase tracking-wider px-4 py-2 bg-brand-dark text-white rounded-full hover:bg-brand-peach transition-colors">
                    Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Animated Testimonials Carousel */}
      <section className="bg-brand-clay-bg py-24 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-xs uppercase font-extrabold tracking-widest text-brand-peach">Feedbacks</span>
            <h2 className="text-3xl md:text-5xl font-black font-heading tracking-tight text-brand-dark mt-2">LOVED BY SIPPERS</h2>
          </div>

          <div ref={testimonialsRef} className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="bg-white border border-brand-clay-dark p-8 rounded-3xl space-y-4">
              <div className="flex text-amber-400 gap-1">
                {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="currentColor" />)}
              </div>
              <p className="text-brand-dark/80 text-sm italic">"Golden Sol is literally summer in a can. I drank one every afternoon last week. It gives me prebiotics and tastes absolutely delicious without that chemical sugar aftertaste."</p>
              <h5 className="font-heading text-xs font-extrabold uppercase tracking-wider text-brand-dark/60">— Sarah M., Los Angeles</h5>
            </div>
            <div className="bg-white border border-brand-clay-dark p-8 rounded-3xl space-y-4">
              <div className="flex text-amber-400 gap-1">
                {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="currentColor" />)}
              </div>
              <p className="text-brand-dark/80 text-sm italic">"Mint Meadow is insanely refreshing after workouts. The spearmint oil extract makes my breath feel fresh and cucumbers are so cooling. Will definitely buy a 24-pack next."</p>
              <h5 className="font-heading text-xs font-extrabold uppercase tracking-wider text-brand-dark/60">— David K., New York</h5>
            </div>
            <div className="bg-white border border-brand-clay-dark p-8 rounded-3xl space-y-4">
              <div className="flex text-amber-400 gap-1">
                {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="currentColor" />)}
              </div>
              <p className="text-brand-dark/80 text-sm italic">"I love Lumina Blossom. The lavender and L-Theanine help me wind down in the evening after stressful meetings. It replaced my nighttime glass of wine."</p>
              <h5 className="font-heading text-xs font-extrabold uppercase tracking-wider text-brand-dark/60">— Emma L., Austin</h5>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-24 px-6 max-w-4xl mx-auto text-center space-y-8">
        <span className="text-5xl">💌</span>
        <h2 className="text-3xl sm:text-5xl font-black font-heading tracking-tight text-brand-dark leading-none">
          JOIN THE NECTAR CLUB
        </h2>
        <p className="text-brand-dark/70 text-sm font-semibold max-w-md mx-auto">
          Subscribe for early product launches, secret discount coupons, and botanical cocktail recipes.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            window.showToast('Thank you for subscribing!', 'success');
          }}
          className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
        >
          <input
            type="email"
            placeholder="YOUR EMAIL ADDRESS"
            required
            className="flex-1 px-6 py-4.5 rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach text-xs font-bold tracking-wider uppercase bg-brand-clay-bg"
          />
          <button
            type="submit"
            className="px-8 py-4.5 bg-brand-dark text-white rounded-full font-bold font-heading text-sm uppercase tracking-widest hover:bg-brand-peach transition-colors"
          >
            Subscribe
          </button>
        </form>
      </section>
    </div>
  );
};

export default Home;
