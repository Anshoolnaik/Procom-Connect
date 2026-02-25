'use client';

import { useEffect, useState } from 'react';
import { getStates, getCities, getServicesByLocation } from '@/lib/api';
import { LegalService } from '@/types';
import Link from 'next/link';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HeroCarousel from './components/HeroCarousel';

export default function Home() {
  const [states, setStates] = useState<any[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [selectedState, setSelectedState] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [services, setServices] = useState<LegalService[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadStates();
  }, []);

  const loadStates = async () => {
    try {
      const data = await getStates();
      setStates(data);
    } catch (error) {
      console.error('Error loading states:', error);
    }
  };

  const handleStateChange = async (stateName: string) => {
    setSelectedState(stateName);
    setSelectedCity('');
    setServices([]);

    if (stateName) {
      try {
        const data = await getCities(stateName);
        setCities(data);
      } catch (error) {
        console.error('Error loading cities:', error);
      }
    } else {
      setCities([]);
    }
  };

  const handleCityChange = async (city: string) => {
    setSelectedCity(city);

    if (city && selectedState) {
      setLoading(true);
      try {
        const data = await getServicesByLocation(city, selectedState);
        setServices(data);
      } catch (error) {
        console.error('Error loading services:', error);
      } finally {
        setLoading(false);
      }
    }
  };

  const categories = [
    {
      name: 'Property Law',
      description: 'Expert legal assistance for property transactions, disputes, documentation, and real estate matters',
      color: 'from-blue-400 to-blue-600',
      services: ['Property Registration', 'Title Verification', 'Sale Deeds', 'Property Disputes']
    },
    {
      name: 'Family Law',
      description: 'Compassionate support for family matters including divorce, custody, maintenance, and inheritance',
      color: 'from-pink-400 to-pink-600',
      services: ['Divorce Proceedings', 'Child Custody', 'Maintenance Claims', 'Will & Succession']
    },
    {
      name: 'Corporate Law',
      description: 'Comprehensive corporate legal services for businesses, startups, contracts, and compliance',
      color: 'from-purple-400 to-purple-600',
      services: ['Company Registration', 'Contract Drafting', 'Compliance', 'Mergers & Acquisitions']
    },
    {
      name: 'Criminal Law',
      description: 'Strong defense and representation for criminal cases, bail applications, and legal proceedings',
      color: 'from-red-400 to-red-600',
      services: ['Bail Applications', 'Criminal Defense', 'FIR Quashing', 'Legal Representation']
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Carousel */}
      <HeroCarousel />

      {/* Search Section */}
      <div id="search" className="bg-gradient-to-br from-blue-50 to-indigo-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Find Legal Services Near You</h2>
            <p className="text-xl text-gray-600">Select your location to discover verified legal professionals</p>
          </div>

          <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-3">
                  <svg className="inline w-5 h-5 mr-2 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                  </svg>
                  Select State
                </label>
                <select
                  className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 font-medium transition"
                  value={selectedState}
                  onChange={(e) => handleStateChange(e.target.value)}
                >
                  <option value="">Choose your state</option>
                  {states.map((state) => (
                    <option key={state.id} value={state.name}>
                      {state.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-3">
                  <svg className="inline w-5 h-5 mr-2 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                  </svg>
                  Select City
                </label>
                <select
                  className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 font-medium transition disabled:bg-gray-100 disabled:cursor-not-allowed"
                  value={selectedCity}
                  onChange={(e) => handleCityChange(e.target.value)}
                  disabled={!selectedState}
                >
                  <option value="">Choose your city</option>
                  {cities.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Categories */}
        {!selectedCity && (
          <div className="mb-20">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">Comprehensive Legal Solutions</h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Access expert legal professionals across diverse practice areas. Our verified lawyers provide specialized services tailored to your specific needs.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {categories.map((category) => (
                <div
                  key={category.name}
                  className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all p-8 cursor-pointer group border border-gray-200 hover:border-blue-500"
                >
                  <div className="flex items-start mb-4">
                    <div className={`h-1 w-16 bg-gradient-to-r ${category.color} rounded-full`}></div>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition">{category.name}</h3>
                  <p className="text-gray-600 mb-6 leading-relaxed">{category.description}</p>
                  <div className="space-y-2">
                    <p className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Key Services:</p>
                    <div className="grid grid-cols-2 gap-2">
                      {category.services.map((service, idx) => (
                        <div key={idx} className="flex items-center text-sm text-gray-600">
                          <svg className="w-4 h-4 mr-2 text-blue-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          <span>{service}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Services Display */}
        {loading && (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600"></div>
            <p className="mt-6 text-gray-600 text-xl font-medium">Finding the best lawyers for you...</p>
          </div>
        )}

        {!loading && services.length > 0 && (
          <div>
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
              <h2 className="text-4xl font-bold text-gray-900">
                {services.length} Legal Services in {selectedCity}
              </h2>
              <select className="px-4 py-3 border-2 border-gray-200 rounded-xl text-gray-700 font-medium focus:ring-2 focus:ring-blue-500">
                <option>Sort by: Recommended</option>
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
                <option>Top Rated</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {services.map((service) => (
                <div
                  key={service.id}
                  className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all overflow-hidden border-2 border-gray-100 hover:border-blue-500 group"
                >
                  <div className={`h-3 bg-gradient-to-r from-blue-500 to-indigo-600`}></div>
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <span className="inline-flex items-center px-4 py-1.5 rounded-full text-sm font-bold bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-700">
                        {service.category}
                      </span>
                      <div className="flex items-center bg-yellow-50 px-3 py-1 rounded-full">
                        <svg className="w-5 h-5 text-yellow-500 fill-current" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        <span className="ml-1 text-sm font-bold text-gray-700">{service.lawyer_rating?.toFixed(1)}</span>
                      </div>
                    </div>

                    <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition">
                      {service.title}
                    </h3>

                    <p className="text-gray-600 mb-6 line-clamp-2 leading-relaxed">
                      {service.description}
                    </p>

                    <div className="bg-gray-50 rounded-lg p-4 mb-6">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center flex-1">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
                            </svg>
                          </div>
                          <div>
                            <p className="font-bold text-gray-900">{service.lawyer_name}</p>
                            <div className="flex items-center mt-1">
                              <div className="flex items-center mr-3">
                                {[...Array(5)].map((_, i) => (
                                  <svg
                                    key={i}
                                    className={`w-4 h-4 ${i < Math.floor(service.lawyer_rating || 0) ? 'text-yellow-400' : 'text-gray-300'} fill-current`}
                                    viewBox="0 0 20 20"
                                  >
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                  </svg>
                                ))}
                              </div>
                              <span className="text-sm font-bold text-gray-700">{service.lawyer_rating?.toFixed(1)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center text-gray-600 pt-3 border-t border-gray-200">
                        <svg className="w-5 h-5 mr-2 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                        </svg>
                        <span className="text-sm font-medium">Delivery: {service.turnaround_time}</span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-6 border-t-2 border-gray-100">
                      <div>
                        <p className="text-gray-500 text-sm font-medium">Starting at</p>
                        <p className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                          ₹{service.price.toLocaleString()}
                        </p>
                      </div>
                      <Link
                        href={`/service/${service.id}`}
                        className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all font-bold shadow-lg hover:shadow-xl transform hover:scale-105"
                      >
                        View Details →
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!loading && selectedCity && services.length === 0 && (
          <div className="text-center py-20 bg-gradient-to-br from-gray-50 to-blue-50 rounded-2xl">
            <svg className="mx-auto h-24 w-24 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="mt-6 text-2xl font-bold text-gray-900">No services found</h3>
            <p className="mt-2 text-gray-600 text-lg">Try selecting a different location or check back later</p>
          </div>
        )}

        {/* Features Section */}
        {!selectedCity && (
          <>
            <div className="mt-24 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-3xl p-12">
              <div className="text-center mb-12">
                <h2 className="text-4xl font-bold text-gray-900 mb-4">Why Choose LegalEase?</h2>
                <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                  Your trusted platform for connecting with qualified legal professionals across India
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <div className="bg-white rounded-xl p-8 shadow-md hover:shadow-lg transition">
                  <div className="h-1 w-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full mb-6"></div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">Verified Legal Professionals</h3>
                  <p className="text-gray-600 leading-relaxed mb-4">
                    All lawyers on our platform are thoroughly verified with active Bar Council registration. We ensure credentials, experience, and professional standing before onboarding.
                  </p>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-start">
                      <span className="text-blue-600 mr-2">•</span>
                      <span>Bar Council verification</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-blue-600 mr-2">•</span>
                      <span>Background checks completed</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-blue-600 mr-2">•</span>
                      <span>Peer-reviewed ratings</span>
                    </li>
                  </ul>
                </div>

                <div className="bg-white rounded-xl p-8 shadow-md hover:shadow-lg transition">
                  <div className="h-1 w-12 bg-gradient-to-r from-green-500 to-green-600 rounded-full mb-6"></div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">Transparent Pricing</h3>
                  <p className="text-gray-600 leading-relaxed mb-4">
                    No surprises, no hidden fees. View complete pricing details upfront and compare services easily. Pay securely through our platform with full transaction protection.
                  </p>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-start">
                      <span className="text-green-600 mr-2">•</span>
                      <span>Clear, upfront pricing</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-green-600 mr-2">•</span>
                      <span>Secure payment gateway</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-green-600 mr-2">•</span>
                      <span>Money-back guarantee</span>
                    </li>
                  </ul>
                </div>

                <div className="bg-white rounded-xl p-8 shadow-md hover:shadow-lg transition">
                  <div className="h-1 w-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-full mb-6"></div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">Dedicated Support</h3>
                  <p className="text-gray-600 leading-relaxed mb-4">
                    From initial consultation to case completion, our support team ensures smooth communication and timely delivery. Track your case progress in real-time.
                  </p>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-start">
                      <span className="text-purple-600 mr-2">•</span>
                      <span>24/7 customer support</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-purple-600 mr-2">•</span>
                      <span>Real-time case tracking</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-purple-600 mr-2">•</span>
                      <span>Secure messaging system</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Testimonials */}
            <div className="mt-24">
              <div className="text-center mb-12">
                <h2 className="text-4xl font-bold text-gray-900 mb-4">Client Success Stories</h2>
                <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                  Hear from clients who found the right legal representation through our platform
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {[
                  {
                    name: 'Rajesh Kumar',
                    city: 'Bangalore',
                    category: 'Property Law',
                    rating: 5,
                    text: 'I needed help with a complex property registration involving multiple owners. The lawyer I found through LegalEase was extremely professional and handled everything smoothly. The entire process was transparent, and I could track progress through the platform. Highly recommended for anyone seeking legal assistance.'
                  },
                  {
                    name: 'Priya Sharma',
                    city: 'Mumbai',
                    category: 'Family Law',
                    rating: 5,
                    text: 'Going through a divorce was emotionally challenging, but LegalEase connected me with a compassionate and experienced lawyer who guided me through every step. The pricing was clear from the start, and the secure messaging feature made communication easy. I felt supported throughout the process.'
                  },
                  {
                    name: 'Amit Patel',
                    city: 'Delhi',
                    category: 'Corporate Law',
                    rating: 5,
                    text: 'As a startup founder, I needed comprehensive legal support for company registration and compliance. The corporate lawyer I hired through LegalEase was knowledgeable and efficient. The platform made it easy to compare services and choose the right professional. Excellent value for money.'
                  },
                ].map((testimonial, idx) => (
                  <div key={idx} className="bg-white rounded-xl p-8 shadow-md hover:shadow-lg transition border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                      <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 text-xs font-semibold rounded-full">
                        {testimonial.category}
                      </span>
                      <div className="flex items-center">
                        {[...Array(testimonial.rating)].map((_, i) => (
                          <svg key={i} className="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        ))}
                      </div>
                    </div>
                    <p className="text-gray-700 mb-6 leading-relaxed">&ldquo;{testimonial.text}&rdquo;</p>
                    <div className="pt-4 border-t border-gray-100">
                      <p className="font-bold text-gray-900">{testimonial.name}</p>
                      <p className="text-gray-500 text-sm">{testimonial.city}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      <Footer />
    </div>
  );
}
