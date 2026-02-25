'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getServiceById, submitRating, getLawyerRatings, checkUserRating } from '@/lib/api';
import { LegalService } from '@/types';

export default function ServiceDetail() {
  const params = useParams();
  const router = useRouter();
  const [service, setService] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [ratings, setRatings] = useState<any[]>([]);
  const [userRating, setUserRating] = useState<number>(0);
  const [userComment, setUserComment] = useState<string>('');
  const [hasRated, setHasRated] = useState<boolean>(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [isClient, setIsClient] = useState<boolean>(false);
  const [showRatingForm, setShowRatingForm] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);

  useEffect(() => {
    if (params.id) {
      initializePage();
    }
  }, [params.id]);

  const initializePage = async () => {
    // Check auth first
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    let userIsClient = false;
    if (token && userStr) {
      setIsLoggedIn(true);
      const user = JSON.parse(userStr);
      userIsClient = user.role === 'client';
      setIsClient(userIsClient);
    }

    // Load service
    try {
      const data = await getServiceById(params.id as string);
      setService(data);

      // Load ratings for this lawyer
      if (data.lawyer_id) {
        await loadRatings(data.lawyer_id);

        // Check if user has rated (only if logged in as client)
        if (token && userIsClient) {
          await checkIfUserRated(data.lawyer_id);
        }
      }
    } catch (error) {
      console.error('Error loading service:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadRatings = async (lawyerId: number) => {
    try {
      const data = await getLawyerRatings(lawyerId.toString());
      setRatings(data);
    } catch (error) {
      console.error('Error loading ratings:', error);
    }
  };

  const checkIfUserRated = async (lawyerId: number) => {
    try {
      const data = await checkUserRating(lawyerId.toString());
      setHasRated(data.hasRated);
    } catch (error) {
      console.error('Error checking rating:', error);
    }
  };

  const handleSubmitRating = async () => {
    if (userRating === 0) {
      alert('Please select a rating');
      return;
    }

    setSubmitting(true);
    try {
      await submitRating({
        lawyer_id: service.lawyer_id,
        rating: userRating,
        comment: userComment,
      });

      alert('Rating submitted successfully!');
      setShowRatingForm(false);
      setUserRating(0);
      setUserComment('');
      setHasRated(true);

      // Reload ratings
      if (service.lawyer_id) {
        await loadRatings(service.lawyer_id);
      }
    } catch (error: any) {
      console.error('Error submitting rating:', error);
      alert(error.response?.data?.error || 'Failed to submit rating');
    } finally {
      setSubmitting(false);
    }
  };

  const handleContactLawyer = async () => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (!token) {
      // Redirect to login
      localStorage.setItem('redirectAfterLogin', `/service/${params.id}`);
      router.push('/login');
      return;
    }

    // Get current user info
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      router.push('/login');
      return;
    }

    const user = JSON.parse(userStr);

    // Only clients can contact lawyers
    if (user.role !== 'client') {
      alert('Only clients can contact lawyers about services');
      return;
    }

    console.log('Service data:', service);
    console.log('lawyer object:', service.lawyer);
    console.log('lawyer_user_id from service:', service.lawyer_user_id);
    console.log('user_id from lawyer object:', service.lawyer?.user_id);

    // Try to get user_id from either the service or the lawyer object
    const lawyerUserId = service.lawyer_user_id || service.lawyer?.user_id;

    // Check if we have the lawyer's user_id
    if (!lawyerUserId) {
      alert('Unable to contact lawyer. Lawyer information is incomplete. Please try again.');
      return;
    }

    // Redirect to messages page with a pre-filled message context
    // Store service context for the message
    localStorage.setItem('messageContext', JSON.stringify({
      serviceId: service.id,
      serviceTitle: service.title,
      lawyerId: service.lawyer_id,
      lawyerUserId: lawyerUserId,
    }));

    router.push('/dashboard/client/messages');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Service not found</h2>
          <button
            onClick={() => router.push('/')}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <button
            onClick={() => router.back()}
            className="text-blue-600 hover:text-blue-800 mb-2"
          >
            ← Back to Services
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Service Details</h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Service Details */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-2xl font-bold text-gray-900">{service.title}</h2>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                  {service.category}
                </span>
              </div>

              <div className="space-y-4 mb-6">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
                  <p className="text-gray-600">{service.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">Location</h3>
                    <p className="text-gray-600">{service.city}, {service.state}</p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">Turnaround Time</h3>
                    <p className="text-gray-600">{service.turnaround_time}</p>
                  </div>
                </div>
              </div>

              {/* Lawyer Info */}
              <div className="border-t pt-6">
                <h3 className="text-xl font-semibold mb-4">Lawyer Information</h3>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <div className="w-16 h-16 bg-gray-200 rounded-full mr-4"></div>
                    <div>
                      <p className="font-semibold text-gray-900">{service.lawyer_name}</p>
                      <div className="flex items-center mt-1">
                        <svg className="w-4 h-4 text-yellow-500 mr-1" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        <span className="text-sm text-gray-600">{Number(service.lawyer_rating).toFixed(1)} Rating ({ratings.length} reviews)</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Experience:</span> {service.experience_years} years
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      <span className="font-medium">Specialization:</span>{' '}
                      {service.specialization?.join(', ')}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      <span className="font-medium">Location:</span> {service.lawyer_city}, {service.lawyer_state}
                    </p>
                  </div>
                </div>
              </div>

              {/* Rating Section */}
              <div className="border-t pt-6 mt-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-semibold">Client Reviews</h3>
                  {isLoggedIn && isClient && !hasRated && (
                    <button
                      onClick={() => setShowRatingForm(!showRatingForm)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
                    >
                      {showRatingForm ? 'Cancel' : 'Write a Review'}
                    </button>
                  )}
                </div>

                {/* Rating Form */}
                {showRatingForm && isLoggedIn && isClient && !hasRated && (
                  <div className="bg-gray-50 p-6 rounded-lg mb-6">
                    <h4 className="font-semibold mb-3">Rate this lawyer</h4>
                    <div className="flex items-center mb-4">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => setUserRating(star)}
                          className="focus:outline-none"
                        >
                          <svg
                            className={`w-8 h-8 ${star <= userRating ? 'text-yellow-400' : 'text-gray-300'} fill-current`}
                            viewBox="0 0 20 20"
                          >
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        </button>
                      ))}
                      <span className="ml-3 text-gray-700 font-medium">{userRating} / 5</span>
                    </div>
                    <textarea
                      value={userComment}
                      onChange={(e) => setUserComment(e.target.value)}
                      placeholder="Share your experience (optional)"
                      className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-4"
                      rows={4}
                    />
                    <button
                      onClick={handleSubmitRating}
                      disabled={submitting || userRating === 0}
                      className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      {submitting ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </div>
                )}

                {/* Display Ratings */}
                {ratings.length > 0 ? (
                  <div className="space-y-4">
                    {ratings.map((review) => (
                      <div key={review.id} className="bg-gray-50 p-4 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <p className="font-semibold text-gray-900">{review.client_name}</p>
                            <div className="flex items-center mt-1">
                              {[...Array(5)].map((_, i) => (
                                <svg
                                  key={i}
                                  className={`w-4 h-4 ${i < review.rating ? 'text-yellow-400' : 'text-gray-300'} fill-current`}
                                  viewBox="0 0 20 20"
                                >
                                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                              ))}
                            </div>
                          </div>
                          <span className="text-sm text-gray-500">
                            {new Date(review.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        {review.comment && (
                          <p className="text-gray-700 mt-2">{review.comment}</p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">No reviews yet. Be the first to review!</p>
                )}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-6">
              <h3 className="text-xl font-semibold mb-4">Order Summary</h3>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Service Fee</span>
                  <span className="font-semibold">₹{service.price.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Platform Fee</span>
                  <span className="font-semibold">₹0</span>
                </div>
                <div className="border-t pt-3 flex justify-between">
                  <span className="text-lg font-semibold">Total</span>
                  <span className="text-2xl font-bold text-blue-600">
                    ₹{service.price.toLocaleString()}
                  </span>
                </div>
              </div>

              <button
                onClick={handleContactLawyer}
                className="w-full bg-blue-600 text-white py-3 rounded-md hover:bg-blue-700 transition-colors font-semibold"
              >
                Contact Lawyer
              </button>

              <div className="mt-6 space-y-2">
                <div className="flex items-start text-sm text-gray-600">
                  <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Secure payment processing
                </div>
                <div className="flex items-start text-sm text-gray-600">
                  <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Verified legal professionals
                </div>
                <div className="flex items-start text-sm text-gray-600">
                  <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Money-back guarantee
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
