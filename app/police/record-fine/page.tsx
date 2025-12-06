'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';

export default function RecordFinePage() {
  const router = useRouter();
  const [violations, setViolations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [location, setLocation] = useState({ latitude: 0, longitude: 0, address: '' });
  const [showMap, setShowMap] = useState(false);
  const [step, setStep] = useState(1);
  const [suggestedFine, setSuggestedFine] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    nic: '',
    phone: '',
    vehicle_number: '',
    violation_id: '',
    fine_amount: '',
    description: '',
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    const user = localStorage.getItem('user');
    if (user) {
      const userData = JSON.parse(user);
      if (userData.role !== 'police') {
        router.push('/');
        return;
      }
    }

    fetchViolations();
    getLocation();
  }, []);

  useEffect(() => {
    if (formData.violation_id && violations.length > 0) {
      const violation = violations.find(v => v.id.toString() === formData.violation_id);
      if (violation && violation.base_fine) {
        setSuggestedFine(violation.base_fine);
        setFormData(prev => ({
          ...prev,
          fine_amount: violation.base_fine.toString()
        }));
      }
    }
  }, [formData.violation_id, violations]);

  const fetchViolations = async () => {
    try {
      const response = await axios.get('/api/violations');
      setViolations(response.data.violations);
    } catch (err: any) {
      console.error(err);
      setError('Failed to load violations');
    }
  };

  const getLocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setLocation({
            latitude: lat,
            longitude: lng,
            address: `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
          });
        },
        (error) => {
          console.log('Location access denied:', error);
          setError('Could not access location. Please enable location services.');
        }
      );
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        '/api/fines',
        {
          ...formData,
          violation_id: parseInt(formData.violation_id),
          fine_amount: parseFloat(formData.fine_amount),
          latitude: location.latitude,
          longitude: location.longitude,
          location_address: location.address,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSuccess('Fine recorded successfully!');
      setFormData({
        nic: '',
        phone: '',
        vehicle_number: '',
        violation_id: '',
        fine_amount: '',
        description: '',
      });
      setTimeout(() => {
        router.push('/police/my-fines');
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to record fine');
    } finally {
      setLoading(false);
    }
  };

  const isStep1Valid = formData.nic && formData.phone && formData.vehicle_number;
  const isStep2Valid = formData.violation_id && formData.fine_amount;
  const isStep3Valid = location.latitude !== 0 && location.longitude !== 0;

  return (
    <>
      <Header />
      <main className="min-h-screen bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          {/* Header with back button */}
          <div className="mb-12 animate-fade-in">
            <Link href="/police/dashboard" className="inline-flex items-center text-[#0F3A7D] hover:text-[#0F3A7D]/70 font-semibold mb-6 group transition-smooth">
              <svg className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Dashboard
            </Link>
            <div>
              <h1 className="text-5xl font-bold text-[#0F1729] mb-2">Record Violation</h1>
              <p className="text-[#0F3A7D]/70">Document traffic violations with complete details and location</p>
            </div>

            {/* Decorative element */}
            <div className="mt-6 h-1 w-16 bg-gradient-to-r from-[#0F3A7D] to-[#2563EB] rounded-full"></div>
          </div>

          {/* Progress Steps - Unique Design */}
          <div className="mb-12">
            <div className="flex items-center justify-between gap-4 mb-8">
              {[1, 2, 3].map((stepNum) => (
                <div key={stepNum} className="flex items-center flex-1">
                  {/* Step Circle */}
                  <div className={`relative w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition-all duration-500 ${
                    step >= stepNum
                      ? 'bg-[#0F3A7D] text-white shadow-soft scale-100'
                      : 'bg-[#0F3A7D]/10 text-[#0F3A7D] scale-95'
                  }`}>
                    {step > stepNum ? (
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      stepNum
                    )}
                    {step === stepNum && (
                      <div className="absolute inset-0 rounded-full border-2 border-[#0F3A7D] animate-pulse-glow"></div>
                    )}
                  </div>

                  {/* Connector Line */}
                  {stepNum < 3 && (
                    <div className={`flex-1 h-1 mx-3 rounded-full transition-all duration-500 ${
                      step > stepNum ? 'bg-[#0F3A7D]' : 'bg-[#0F3A7D]/20'
                    }`}></div>
                  )}
                </div>
              ))}
            </div>

            {/* Step Labels */}
            <div className="flex justify-between text-xs font-semibold text-[#0F3A7D]/60 uppercase tracking-wider">
              <span>Personal Info</span>
              <span>Violation & Fine</span>
              <span>Location & Confirm</span>
            </div>
          </div>

          {/* Alert Messages */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start space-x-3 animate-slide-down">
              <svg className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <p className="font-semibold text-red-900">{error}</p>
              </div>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start space-x-3 animate-slide-down">
              <svg className="w-6 h-6 text-emerald-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m7 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <p className="font-semibold text-emerald-900">{success}</p>
              </div>
            </div>
          )}

          {/* Form Card */}
          <div className="rounded-2xl border border-[#0F3A7D]/10 bg-white shadow-soft overflow-hidden">
            <form onSubmit={handleSubmit}>
              {/* Step 1 */}
              {step === 1 && (
                <div className="p-8 md:p-12 animate-scale-in">
                  <h2 className="text-3xl font-bold text-[#0F1729] mb-2">Driver Information</h2>
                  <p className="text-[#0F3A7D]/70 mb-8">Enter the details of the person involved in the violation</p>

                  <div className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {/* NIC */}
                      <div className="animate-slide-in-left" style={{animationDelay: '0s'}}>
                        <label className="block text-sm font-bold text-[#0F1729] mb-3 uppercase tracking-wider">NIC/ID Number</label>
                        <input
                          type="text"
                          name="nic"
                          value={formData.nic}
                          onChange={handleChange}
                          placeholder="123456789V"
                          className="w-full px-4 py-3 border-2 border-[#0F3A7D]/20 rounded-xl focus:outline-none focus:border-[#0F3A7D] focus:shadow-soft transition-smooth bg-white text-[#0F1729]"
                          required
                        />
                      </div>

                      {/* Phone */}
                      <div className="animate-slide-in-right" style={{animationDelay: '0.1s'}}>
                        <label className="block text-sm font-bold text-[#0F1729] mb-3 uppercase tracking-wider">Phone Number</label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="+94701234567"
                          className="w-full px-4 py-3 border-2 border-[#0F3A7D]/20 rounded-xl focus:outline-none focus:border-[#0F3A7D] focus:shadow-soft transition-smooth bg-white text-[#0F1729]"
                          required
                        />
                      </div>
                    </div>

                    {/* Vehicle Number */}
                    <div className="animate-slide-in-left" style={{animationDelay: '0.2s'}}>
                      <label className="block text-sm font-bold text-[#0F1729] mb-3 uppercase tracking-wider">Vehicle Registration Number</label>
                      <input
                        type="text"
                        name="vehicle_number"
                        value={formData.vehicle_number}
                        onChange={handleChange}
                        placeholder="ABC-1234"
                        className="w-full px-4 py-3 border-2 border-[#0F3A7D]/20 rounded-xl focus:outline-none focus:border-[#0F3A7D] focus:shadow-soft transition-smooth bg-white text-[#0F1729]"
                        required
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2 */}
              {step === 2 && (
                <div className="p-8 md:p-12 animate-scale-in">
                  <h2 className="text-3xl font-bold text-[#0F1729] mb-2">Violation & Fine</h2>
                  <p className="text-[#0F3A7D]/70 mb-8">Select the violation type and enter the fine amount</p>

                  <div className="space-y-8">
                    {/* Violation */}
                    <div className="animate-slide-in-left" style={{animationDelay: '0s'}}>
                      <label className="block text-sm font-bold text-[#0F1729] mb-3 uppercase tracking-wider">Violation Type</label>
                      <select
                        name="violation_id"
                        value={formData.violation_id}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border-2 border-[#0F3A7D]/20 rounded-xl focus:outline-none focus:border-[#0F3A7D] focus:shadow-soft transition-smooth bg-white text-[#0F1729]"
                        required
                      >
                        <option value="">Select a violation...</option>
                        {violations.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.code} - {v.description} (Base: LKR {v.base_fine})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Suggested Fine */}
                    {suggestedFine !== null && (
                      <div className="p-6 bg-gradient-to-br from-[#0F3A7D]/10 to-[#2563EB]/10 border border-[#0F3A7D]/20 rounded-xl animate-slide-up">
                        <p className="text-xs font-bold text-[#0F3A7D] uppercase tracking-wider mb-2">Suggested Base Fine</p>
                        <p className="text-3xl font-bold text-[#0F1729]">
                          LKR {suggestedFine.toLocaleString()}
                        </p>
                      </div>
                    )}

                    {/* Fine Amount */}
                    <div className="animate-slide-in-right" style={{animationDelay: '0.1s'}}>
                      <label className="block text-sm font-bold text-[#0F1729] mb-3 uppercase tracking-wider">Fine Amount (LKR)</label>
                      <input
                        type="number"
                        name="fine_amount"
                        value={formData.fine_amount}
                        onChange={handleChange}
                        placeholder="Enter amount"
                        step="100"
                        min="0"
                        className="w-full px-4 py-3 border-2 border-[#0F3A7D]/20 rounded-xl focus:outline-none focus:border-[#0F3A7D] focus:shadow-soft transition-smooth bg-white text-[#0F1729]"
                        required
                      />
                      <p className="text-xs text-[#0F3A7D]/60 mt-2">Adjust from suggested amount if needed</p>
                    </div>

                    {/* Description */}
                    <div className="animate-slide-in-left" style={{animationDelay: '0.2s'}}>
                      <label className="block text-sm font-bold text-[#0F1729] mb-3 uppercase tracking-wider">Additional Details (Optional)</label>
                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Describe the violation circumstances..."
                        rows={4}
                        className="w-full px-4 py-3 border-2 border-[#0F3A7D]/20 rounded-xl focus:outline-none focus:border-[#0F3A7D] focus:shadow-soft transition-smooth bg-white text-[#0F1729] resize-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3 */}
              {step === 3 && (
                <div className="p-8 md:p-12 animate-scale-in">
                  <h2 className="text-3xl font-bold text-[#0F1729] mb-2">Location & Confirmation</h2>
                  <p className="text-[#0F3A7D]/70 mb-8">Confirm incident location and review all details</p>

                  <div className="space-y-8">
                    {/* Location */}
                    <div className="p-6 bg-gradient-to-br from-[#0F3A7D]/10 to-[#2563EB]/10 border border-[#0F3A7D]/20 rounded-xl animate-slide-in-left">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <p className="text-xs font-bold text-[#0F3A7D] uppercase tracking-wider mb-2">Incident Location</p>
                          <p className="font-mono text-sm text-[#0F1729]">{location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowMap(!showMap)}
                          className="text-sm font-semibold text-[#0F3A7D] hover:text-[#0F3A7D]/70 flex items-center gap-1 transition-smooth"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                          {showMap ? 'Hide' : 'Show'} Map
                        </button>
                      </div>

                      {showMap && (
                        <div className="mt-4 bg-white rounded-lg overflow-hidden border border-[#0F3A7D]/20">
                          <div className="h-64 bg-gradient-to-br from-[#0F3A7D]/10 to-[#2563EB]/10 flex items-center justify-center relative">
                            <div className="text-center">
                              <svg className="w-16 h-16 text-[#0F3A7D]/40 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                              </svg>
                              <p className="text-[#0F1729] font-semibold">Location: {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}</p>
                              <p className="text-xs text-[#0F3A7D]/60 mt-1">Full map available in production</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Summary */}
                    <div className="space-y-4 animate-slide-in-right">
                      <h3 className="font-bold text-[#0F1729] text-lg">Violation Summary</h3>
                      <div className="space-y-3 p-6 bg-[#0F3A7D]/5 rounded-xl border border-[#0F3A7D]/10">
                        <div className="flex justify-between py-2 border-b border-[#0F3A7D]/20">
                          <span className="text-[#0F3A7D]/70">NIC:</span>
                          <span className="font-semibold text-[#0F1729]">{formData.nic}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-[#0F3A7D]/20">
                          <span className="text-[#0F3A7D]/70">Vehicle:</span>
                          <span className="font-semibold text-[#0F1729]">{formData.vehicle_number}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-[#0F3A7D]/20">
                          <span className="text-[#0F3A7D]/70">Violation:</span>
                          <span className="font-semibold text-[#0F1729]">{violations.find(v => v.id.toString() === formData.violation_id)?.description || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between py-3 bg-white px-3 rounded-lg border border-[#0F3A7D]/20">
                          <span className="font-bold text-[#0F3A7D]">Fine Amount:</span>
                          <span className="font-black text-xl text-[#0F1729]">LKR {parseFloat(formData.fine_amount || 0).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>

                    {/* Confirmation */}
                    <div className="flex items-start space-x-3 p-4 bg-[#0F3A7D]/5 rounded-xl border border-[#0F3A7D]/20 animate-slide-in-left" style={{animationDelay: '0.1s'}}>
                      <input
                        type="checkbox"
                        id="confirm"
                        className="w-5 h-5 mt-0.5 accent-[#0F3A7D] cursor-pointer"
                        required
                      />
                      <label htmlFor="confirm" className="cursor-pointer text-sm text-[#0F1729]">
                        I confirm that all information is accurate and the violation was properly documented
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="px-8 md:px-12 py-6 bg-gradient-to-r from-[#0F3A7D]/5 to-[#2563EB]/5 border-t border-[#0F3A7D]/10 flex justify-between gap-4">
                {step > 1 && (
                  <button
                    type="button"
                    onClick={() => setStep(step - 1)}
                    className="px-6 py-3 text-[#0F3A7D] border-2 border-[#0F3A7D]/30 rounded-xl font-semibold hover:bg-[#0F3A7D]/5 transition-smooth"
                  >
                    Previous
                  </button>
                )}

                {step < 3 ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (step === 1 && isStep1Valid) setStep(2);
                      else if (step === 2 && isStep2Valid) setStep(3);
                    }}
                    disabled={step === 1 ? !isStep1Valid : step === 2 ? !isStep2Valid : false}
                    className="ml-auto px-8 py-3 bg-[#0F3A7D] text-white rounded-xl font-semibold hover:bg-[#0F3A7D]/90 transition-smooth disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={loading}
                    className="ml-auto px-8 py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-smooth disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {loading ? (
                      <>
                        <svg className="w-5 h-5 animate-spin-smooth" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        <span>Recording...</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span>Record Fine</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
