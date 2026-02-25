'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

const slides = [
  {
    id: 1,
    title: 'Expert Legal Services',
    subtitle: 'Connect with verified lawyers across India',
    description: 'Get professional legal assistance for all your needs - from property to corporate law',
    cta: 'Find a Lawyer',
    ctaLink: '/lawyers',
    bgColor: 'from-blue-400 to-indigo-500',
  },
  {
    id: 2,
    title: 'Affordable & Transparent',
    subtitle: 'No hidden charges, clear pricing',
    description: 'Compare services and prices from multiple lawyers to find the best fit for your budget',
    cta: 'Browse Services',
    ctaLink: '/services',
    bgColor: 'from-purple-400 to-pink-500',
  },
  {
    id: 3,
    title: 'Quick & Easy Process',
    subtitle: 'Get legal help in 3 simple steps',
    description: 'Select location, choose service, book appointment - it\'s that simple!',
    cta: 'Get Started',
    ctaLink: '/#search',
    bgColor: 'from-green-400 to-cyan-500',
  },
];

export default function HeroCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  return (
    <div className="relative overflow-hidden bg-white">
      <div className="relative h-[500px] md:h-[600px]">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === currentSlide ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div className={`absolute inset-0 bg-gradient-to-r ${slide.bgColor}`}>
              <div className="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>
            </div>

            <div className="relative h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center">
              <div className="max-w-3xl">
                <h2 className="text-5xl md:text-6xl font-bold text-white mb-4 animate-fade-in">
                  {slide.title}
                </h2>
                <p className="text-2xl md:text-3xl text-white/90 mb-4 font-semibold">
                  {slide.subtitle}
                </p>
                <p className="text-lg md:text-xl text-white/80 mb-8 max-w-2xl">
                  {slide.description}
                </p>
                <Link
                  href={slide.ctaLink}
                  className="inline-block bg-white text-blue-600 px-8 py-4 rounded-lg font-bold text-lg hover:bg-gray-100 transition shadow-xl hover:shadow-2xl transform hover:scale-105"
                >
                  {slide.cta} →
                </Link>
              </div>

              {/* Decorative Elements */}
              <div className="hidden lg:block absolute right-10 top-1/2 -translate-y-1/2">
                <div className="relative">
                  <div className="w-96 h-96 bg-white/20 rounded-full blur-3xl"></div>
                  <div className="absolute top-10 left-10 w-72 h-72 bg-white/30 rounded-full blur-2xl"></div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={prevSlide}
        className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/30 hover:bg-white/50 backdrop-blur-sm text-white p-3 rounded-full transition"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <button
        onClick={nextSlide}
        className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/30 hover:bg-white/50 backdrop-blur-sm text-white p-3 rounded-full transition"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* Dots Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex space-x-3">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-3 h-3 rounded-full transition-all ${
              index === currentSlide
                ? 'bg-white w-8'
                : 'bg-white/50 hover:bg-white/75'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
