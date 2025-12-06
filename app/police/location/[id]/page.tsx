'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import axios from 'axios';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';

interface FineLocation {
  id: number;
  vehicle_number: string;
  violation: string;
  fine_amount: string;
  latitude: number;
  longitude: number;
  location_address: string;
  recorded_at: string;
  nic?: string;
  phone?: string;
  description?: string;
  status: string;
}

export default function LocationPage() {
  const router = useRouter();
  const params = useParams();
  const fineId = params.id as string;
  const [fine, setFine] = useState<FineLocation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mapLoaded, setMapLoaded] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    fetchFineDetails();
  }, [fineId]);

  const fetchFineDetails = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/fines/${fineId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setFine(response.data.fine);
      // Simulate map loading
      setTimeout(() => setMapLoaded(true), 500);
    } catch (err: any) {
      console.error('Failed to fetch fine details:', err);
      setError('Failed to load fine details');
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50 py-16 flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block">
              <div className="w-16 h-16 border-4 border-blue-900 border-t-yellow-500 rounded-full animate-spin"></div>
            </div>
            <p className="mt-4 text-gray-600 font-medium">Loading location details...</p>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (error || !fine) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50 py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center border border-red-100">
              <svg className="w-16 h-16 mx-auto text-red-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{error || 'Fine not found'}</h2>
              <p className="text-gray-600 mb-6">Unable to load the location details for this fine</p>
              <Link href="/police/my-fines" className="inline-flex items-center px-6 py-3 bg-blue-900 text-white rounded-lg font-semibold hover:bg-blue-800 transition-colors">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to Fines
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const googleMapsUrl = `https://www.google.com/maps?q=${fine.latitude},${fine.longitude}`;
  const openStreetMapUrl = `https://www.openstreetmap.org/?mlat=${fine.latitude}&mlon=${fine.longitude}&zoom=15`;

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50 py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-10">
            <Link href="/police/my-fines" className="inline-flex items-center text-blue-900 hover:text-blue-700 font-semibold mb-4 group">
              <svg className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to My Fines
            </Link>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-900 to-blue-700 bg-clip-text text-transparent mb-2">
              Incident Location Map
            </h1>
            <p className="text-gray-600">View the exact location where the traffic violation was recorded</p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Map Section */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                {/* Map Container */}
                <div className="w-full h-96 bg-gradient-to-br from-gray-100 to-gray-200 relative overflow-hidden">
                  {mapLoaded ? (
                    <div className="w-full h-full flex items-center justify-center relative">
                      {/* Placeholder Map */}
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-blue-100 to-blue-50">
                        <div className="absolute inset-0 opacity-10" style={{
                          backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23000000\' fill-opacity=\'0.05\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")'
                        }}></div>
                      </div>
                      
                      {/* Map Pin */}
                      <div className="relative z-10">
                        <div className="flex flex-col items-center">
                          <div className="relative">
                            <div className="absolute inset-0 bg-red-600 rounded-full opacity-20 animate-pulse" style={{width: '80px', height: '80px'}}></div>
                            <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center shadow-2xl transform hover:scale-110 transition-transform">
                              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                              </svg>
                            </div>
                          </div>
                          <div className="mt-4 text-center">
                            <p className="text-sm font-semibold text-blue-900">Violation Location</p>
                            <p className="text-xs text-gray-600 font-mono mt-1">{fine.latitude.toFixed(6)}, {fine.longitude.toFixed(6)}</p>
                          </div>
                        </div>
                      </div>

                      {/* Map Controls */}
                      <div className="absolute top-4 right-4 space-y-2 z-20">
                        <button className="w-10 h-10 bg-white rounded-lg shadow-lg flex items-center justify-center hover:bg-gray-50 transition-colors" title="Zoom In">
                          <svg className="w-5 h-5 text-blue-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                          </svg>
                        </button>
                        <button className="w-10 h-10 bg-white rounded-lg shadow-lg flex items-center justify-center hover:bg-gray-50 transition-colors" title="Zoom Out">
                          <svg className="w-5 h-5 text-blue-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <div className="text-center">
                        <div className="w-12 h-12 border-4 border-blue-900 border-t-yellow-500 rounded-full animate-spin mx-auto mb-2"></div>
                        <p className="text-gray-600 font-medium">Loading map...</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Map Type Selector */}
                <div className="border-t border-gray-100 px-6 py-4 flex items-center justify-between bg-gray-50">
                  <p className="text-sm font-semibold text-gray-700">Open in external map service:</p>
                  <div className="flex gap-2">
                    <a
                      href={googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors flex items-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5z"/>
                      </svg>
                      Google Maps
                    </a>
                    <a
                      href={openStreetMapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-semibold hover:bg-green-700 transition-colors flex items-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>
                      </svg>
                      OpenStreetMap
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Details Section */}
            <div className="lg:col-span-1 space-y-6">
              {/* Fine Summary Card */}
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                <div className="mb-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-3">Violation Summary</h2>
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs text-gray-600 font-semibold mb-1">VEHICLE</p>
                      <p className="text-lg font-bold text-gray-900">{fine.vehicle_number}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 font-semibold mb-1">VIOLATION</p>
                      <p className="text-base font-semibold text-gray-900">{fine.violation}</p>
                    </div>
                    <div className="bg-red-50 p-3 rounded-lg border border-red-200">
                      <p className="text-xs text-gray-600 font-semibold mb-1">FINE AMOUNT</p>
                      <p className="text-2xl font-bold text-red-600">LKR {parseFloat(fine.fine_amount).toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold text-gray-600">Status</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      fine.status === 'paid' 
                        ? 'bg-green-100 text-green-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {fine.status === 'paid' ? '✓ Paid' : '⏳ Pending'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Location Details */}
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Location Details</h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-gray-600 font-semibold mb-2">COORDINATES</p>
                    <div className="font-mono text-sm bg-gray-50 p-3 rounded-lg border border-gray-200 break-all">
                      {fine.latitude.toFixed(6)}, {fine.longitude.toFixed(6)}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 font-semibold mb-2">ADDRESS</p>
                    <p className="text-sm text-gray-700">{fine.location_address || 'N/A'}</p>
                  </div>
                  <div className="pt-2 border-t border-gray-200">
                    <p className="text-xs text-gray-600 font-semibold mb-2">RECORDED DATE & TIME</p>
                    <p className="text-sm text-gray-700">
                      {new Date(fine.recorded_at).toLocaleDateString('en-US', { 
                        weekday: 'long',
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric'
                      })}
                    </p>
                    <p className="text-sm text-gray-700">
                      {new Date(fine.recorded_at).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
              </div>

              {/* Driver Information */}
              {fine.nic && (
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Driver Information</h3>
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs text-gray-600 font-semibold mb-1">NIC/ID NUMBER</p>
                      <p className="text-sm font-semibold text-gray-900">{fine.nic}</p>
                    </div>
                    {fine.phone && (
                      <div>
                        <p className="text-xs text-gray-600 font-semibold mb-1">PHONE NUMBER</p>
                        <p className="text-sm font-semibold text-gray-900">{fine.phone}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Additional Notes */}
              {fine.description && (
                <div className="bg-blue-50 rounded-2xl border-2 border-blue-200 p-6">
                  <h3 className="text-lg font-bold text-blue-900 mb-3">Additional Notes</h3>
                  <p className="text-sm text-blue-800">{fine.description}</p>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-10 flex gap-4 justify-center">
            <Link
              href="/police/my-fines"
              className="px-8 py-3 bg-gray-200 text-gray-900 rounded-lg font-semibold hover:bg-gray-300 transition-colors flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Fines
            </Link>
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-3 bg-blue-900 text-white rounded-lg font-semibold hover:bg-blue-800 transition-colors flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
              Open Full Map
            </a>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
