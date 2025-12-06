'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';

interface Fine {
  id: number;
  vehicle_number: string;
  violation: string;
  fine_amount: string;
  status: string;
  recorded_at: string;
  latitude?: number;
  longitude?: number;
  location_address?: string;
  nic?: string;
  phone?: string;
  description?: string;
}

export default function MyFinesPage() {
  const router = useRouter();
  const [fines, setFines] = useState<Fine[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selectedFine, setSelectedFine] = useState<Fine | null>(null);
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    /*const token = localStorage.getItem('token');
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
    }*/

    fetchFines();
  }, []);

  const fetchFines = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/fines', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setFines(response.data.fines);
    } catch (err: any) {
      console.error('Failed to fetch fines:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredFines = fines
    .filter(fine => 
      filterStatus === 'all' || fine.status === filterStatus
    )
    .filter(fine => {
      const searchLower = searchTerm.toLowerCase();
      return (
        fine.vehicle_number.toLowerCase().includes(searchLower) ||
        fine.violation.toLowerCase().includes(searchLower) ||
        fine.nic?.toLowerCase().includes(searchLower) ||
        fine.fine_amount.includes(searchTerm)
      );
    })
    .sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime();
      } else {
        return parseFloat(b.fine_amount) - parseFloat(a.fine_amount);
      }
    });

  const stats = {
    total: fines.length,
    paid: fines.filter(f => f.status === 'paid').length,
    pending: fines.filter(f => f.status !== 'paid').length,
    totalAmount: fines.reduce((sum, f) => sum + parseFloat(f.fine_amount), 0),
    paidAmount: fines.filter(f => f.status === 'paid').reduce((sum, f) => sum + parseFloat(f.fine_amount), 0),
  };

  if (loading) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50 py-16 flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block">
              <div className="w-16 h-16 border-4 border-red-600 border-t-yellow-500 rounded-full animate-spin"></div>
            </div>
            <p className="mt-4 text-gray-600 font-medium">Loading your fines...</p>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-10">
            <Link href="/police/dashboard" className="inline-flex items-center text-blue-900 hover:text-blue-700 font-semibold mb-4 group">
              <svg className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Dashboard
            </Link>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent mb-2">
              My Recorded Fines
            </h1>
            <p className="text-gray-600">View all traffic violations you have recorded with complete details</p>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-10">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 group hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <p className="text-gray-600 text-sm font-semibold">Total Recorded</p>
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                  <svg className="w-5 h-5 text-blue-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4" />
                  </svg>
                </div>
              </div>
              <p className="text-3xl font-bold text-blue-900">{stats.total}</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 group hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <p className="text-gray-600 text-sm font-semibold">Paid</p>
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center group-hover:bg-green-200 transition-colors">
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>
              <p className="text-3xl font-bold text-green-600">{stats.paid}</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 group hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <p className="text-gray-600 text-sm font-semibold">Pending</p>
                <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center group-hover:bg-yellow-200 transition-colors">
                  <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <p className="text-3xl font-bold text-yellow-600">{stats.pending}</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 group hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <p className="text-gray-600 text-sm font-semibold">Total Value</p>
                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center group-hover:bg-red-200 transition-colors">
                  <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <p className="text-2xl font-bold text-red-600">LKR {stats.totalAmount.toLocaleString('en-US', {maximumFractionDigits: 0})}</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 group hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <p className="text-gray-600 text-sm font-semibold">Collected</p>
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center group-hover:bg-purple-200 transition-colors">
                  <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <p className="text-2xl font-bold text-purple-600">LKR {stats.paidAmount.toLocaleString('en-US', {maximumFractionDigits: 0})}</p>
            </div>
          </div>

          {/* Controls */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            {/* Search */}
            <div className="md:col-span-2">
              <input
                type="text"
                placeholder="Search by vehicle, NIC, or violation..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Filter Status */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900 focus:ring-2 focus:ring-blue-100"
            >
              <option value="all">All Status</option>
              <option value="paid">Paid Only</option>
              <option value="pending">Pending Only</option>
            </select>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'date' | 'amount')}
              className="px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900 focus:ring-2 focus:ring-blue-100"
            >
              <option value="date">Sort by Date</option>
              <option value="amount">Sort by Amount</option>
            </select>
          </div>

          {/* Fines List */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            {filteredFines.length === 0 ? (
              <div className="px-8 py-12 text-center">
                <svg className="w-20 h-20 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No fines found</h3>
                <p className="text-gray-600 mb-6">
                  {filterStatus !== 'all' || searchTerm ? 'Try adjusting your filters' : 'No violations recorded yet'}
                </p>
                <Link href="/police/record-fine" className="inline-flex items-center px-6 py-3 bg-blue-900 text-white rounded-lg font-semibold hover:bg-blue-800 transition-colors">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Record New Fine
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {filteredFines.map((fine) => (
                  <div
                    key={fine.id}
                    className="p-6 hover:bg-gray-50 transition-colors cursor-pointer group"
                    onClick={() => setSelectedFine(fine)}
                  >
                    <div className="flex items-center justify-between gap-4">
                      {/* Left Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-12 h-12 bg-gradient-to-br from-blue-900 to-blue-800 rounded-xl flex items-center justify-center flex-shrink-0 text-white font-bold text-lg group-hover:shadow-lg transition-all">
                            {fine.vehicle_number.charAt(0)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-gray-900 text-lg">{fine.vehicle_number}</p>
                            <p className="text-sm text-gray-600 truncate">{fine.violation}</p>
                          </div>
                        </div>
                      </div>

                      {/* Middle Content */}
                      <div className="text-right hidden sm:block">
                        <p className="font-bold text-red-600 text-lg">LKR {parseFloat(fine.fine_amount).toLocaleString()}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(fine.recorded_at).toLocaleDateString('en-US', { 
                            month: 'short', 
                            day: 'numeric', 
                            year: 'numeric' 
                          })}
                        </p>
                      </div>

                      {/* Status Badge */}
                      <div className="flex items-center gap-3">
                        <span className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap ${
                          fine.status === 'paid' 
                            ? 'bg-green-100 text-green-700'
                            : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {fine.status === 'paid' ? '✓ Paid' : '⏳ Pending'}
                        </span>
                        <svg className="w-5 h-5 text-gray-400 group-hover:translate-x-1 transition-transform flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Detail Modal */}
          {selectedFine && (
            <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-96 overflow-y-auto animate-slide-up">
                {/* Header */}
                <div className="sticky top-0 bg-gradient-to-r from-blue-900 to-blue-800 text-white px-8 py-6 flex items-center justify-between">
                  <h2 className="text-2xl font-bold">Fine Details</h2>
                  <button
                    onClick={() => setSelectedFine(null)}
                    className="text-white hover:text-gray-200 transition-colors p-1"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {/* Content */}
                <div className="p-8 space-y-6">
                  {/* Key Information */}
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <p className="text-sm text-gray-600 font-semibold mb-1">VEHICLE NUMBER</p>
                      <p className="text-xl font-bold text-gray-900">{selectedFine.vehicle_number}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 font-semibold mb-1">NIC/ID</p>
                      <p className="text-xl font-bold text-gray-900">{selectedFine.nic || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 font-semibold mb-1">PHONE</p>
                      <p className="text-xl font-bold text-gray-900">{selectedFine.phone || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 font-semibold mb-1">STATUS</p>
                      <span className={`inline-block px-3 py-1 rounded-full text-sm font-bold ${
                        selectedFine.status === 'paid' 
                          ? 'bg-green-100 text-green-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {selectedFine.status === 'paid' ? '✓ Paid' : '⏳ Pending'}
                      </span>
                    </div>
                  </div>

                  {/* Violation Details */}
                  <div className="border-t border-gray-200 pt-6">
                    <p className="text-sm text-gray-600 font-semibold mb-2">VIOLATION</p>
                    <p className="text-lg font-bold text-gray-900 mb-4">{selectedFine.violation}</p>
                    {selectedFine.description && (
                      <div>
                        <p className="text-sm text-gray-600 font-semibold mb-2">ADDITIONAL DETAILS</p>
                        <p className="text-gray-700">{selectedFine.description}</p>
                      </div>
                    )}
                  </div>

                  {/* Fine Amount */}
                  <div className="bg-red-50 border-l-4 border-red-600 p-4 rounded">
                    <p className="text-sm text-gray-600 font-semibold mb-1">FINE AMOUNT</p>
                    <p className="text-3xl font-black text-red-600">LKR {parseFloat(selectedFine.fine_amount).toLocaleString()}</p>
                  </div>

                  {/* Location */}
                  {selectedFine.latitude && selectedFine.longitude && (
                    <div className="border-t border-gray-200 pt-6">
                      <p className="text-sm text-gray-600 font-semibold mb-3">INCIDENT LOCATION</p>
                      <Link
                        href={`/police/location/${selectedFine.id}`}
                        className="inline-flex items-center px-4 py-2 bg-blue-900 text-white rounded-lg font-semibold hover:bg-blue-800 transition-colors"
                      >
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        </svg>
                        View on Map
                      </Link>
                      <p className="text-sm text-gray-600 mt-3">
                        <span className="font-mono bg-gray-100 px-2 py-1 rounded">{selectedFine.latitude.toFixed(6)}, {selectedFine.longitude.toFixed(6)}</span>
                      </p>
                    </div>
                  )}

                  {/* Recorded Date */}
                  <div className="text-sm text-gray-500 border-t border-gray-200 pt-6">
                    Recorded on {new Date(selectedFine.recorded_at).toLocaleDateString('en-US', { 
                      weekday: 'long',
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
