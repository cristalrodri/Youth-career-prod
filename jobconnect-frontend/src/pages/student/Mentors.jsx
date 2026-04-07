import { useState, useEffect } from 'react';
import axios from 'axios';
import { FiSearch, FiFilter, FiStar, FiCalendar, FiDollarSign } from 'react-icons/fi';
import { showToast } from '../../utils/toast';

export default function Mentors() {
  const [mentors, setMentors] = useState([]);
  const [filteredMentors, setFilteredMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    expertise: 'All',
    priceRange: 'All'
  });
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [bookingData, setBookingData] = useState({
    topic: '',
    description: '',
    scheduledDate: '',
    duration: 30
  });
  const [mySessions, setMySessions] = useState([]);

  useEffect(() => {
    fetchMentors();
    fetchMySessions();
  }, []);

  useEffect(() => {
    filterMentors();
  }, [filters, mentors]);

  const fetchMentors = async () => {
    try {
      const { data } = await axios.get('/api/mentors', {
        params: {
          expertise: filters.expertise !== 'All' ? filters.expertise : undefined
        }
      });
      setMentors(data.mentors || []);
    } catch (error) {
      console.error('Error fetching mentors:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMySessions = async () => {
    try {
      const { data } = await axios.get('/api/mentors/sessions');
      setMySessions(data);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    }
  };

  const filterMentors = () => {
    let filtered = [...mentors];

    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(mentor =>
        mentor.name.toLowerCase().includes(searchLower) ||
        mentor.mentorProfile?.title?.toLowerCase().includes(searchLower) ||
        mentor.mentorProfile?.currentCompany?.toLowerCase().includes(searchLower) ||
        mentor.mentorProfile?.expertise?.some(exp => exp.toLowerCase().includes(searchLower))
      );
    }

    // Expertise filter
    if (filters.expertise !== 'All') {
      filtered = filtered.filter(mentor =>
        mentor.mentorProfile?.expertise?.includes(filters.expertise)
      );
    }

    // Price filter
    if (filters.priceRange !== 'All') {
      filtered = filtered.filter(mentor => {
        const rate = mentor.mentorProfile?.hourlyRate || 0;
        if (filters.priceRange === 'Free') return rate === 0;
        if (filters.priceRange === 'Paid') return rate > 0;
        return true;
      });
    }

    setFilteredMentors(filtered);
  };

  const openBookingModal = (mentor) => {
    setSelectedMentor(mentor);
    setShowBookingModal(true);
    setBookingData({
      topic: '',
      description: '',
      scheduledDate: '',
      duration: 30
    });
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    
    try {
      await axios.post('/api/mentors/sessions', {
        mentorId: selectedMentor._id,
        ...bookingData
      });
      
      showToast.success('Session request sent successfully! The mentor will review your request.');
      setShowBookingModal(false);
      fetchMySessions();
    } catch (error) {
      console.error('Error booking session:', error);
      alert(error.response?.data?.message || 'Failed to book session');
    }
  };

  const expertiseOptions = [
    'All',
    'React',
    'System design',
    'Career',
    'Product strategy',
    'Interviews',
    'Figma',
    'Portfolio review',
    'Python',
    'SQL',
    'Data career',
    'Backend',
    'Java',
    'Leadership'
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Find a Mentor</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Short, practical guidance from real Kenyan industry professionals
        </p>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              placeholder="Search by skill, name, or company..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="input pl-10"
            />
          </div>

          <select
            value={filters.expertise}
            onChange={(e) => setFilters({ ...filters, expertise: e.target.value })}
            className="input w-full md:w-48"
          >
            {expertiseOptions.map(exp => (
              <option key={exp} value={exp}>{exp}</option>
            ))}
          </select>

          <select
            value={filters.priceRange}
            onChange={(e) => setFilters({ ...filters, priceRange: e.target.value })}
            className="input w-full md:w-48"
          >
            <option value="All">All Prices</option>
            <option value="Free">Free</option>
            <option value="Paid">Paid</option>
          </select>
        </div>

        <div className="mt-4 flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <FiFilter className="w-4 h-4" />
          <span>Showing {filteredMentors.length} of {mentors.length} mentors</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Mentors Grid */}
        <div className="lg:col-span-2 space-y-4">
          {filteredMentors.length === 0 ? (
            <div className="card text-center py-12">
              <p className="text-gray-600 dark:text-gray-400">No mentors found matching your criteria</p>
            </div>
          ) : (
            filteredMentors.map(mentor => (
              <div key={mentor._id} className="card hover:shadow-lg transition-shadow">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-full bg-primary-600 flex items-center justify-center text-xl font-bold text-white flex-shrink-0">
                    {mentor.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {mentor.name}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {mentor.mentorProfile?.title} • {mentor.mentorProfile?.currentCompany}
                        </p>
                      </div>
                      
                      {mentor.mentorProfile?.hourlyRate > 0 ? (
                        <div className="text-right flex-shrink-0 ml-4">
                          <div className="px-3 py-1 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded-lg text-sm font-medium">
                            KSh {mentor.mentorProfile.hourlyRate}
                          </div>
                          <p className="text-xs text-gray-500 mt-1">per session</p>
                        </div>
                      ) : (
                        <div className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-lg text-sm font-medium flex-shrink-0 ml-4">
                          Free
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-4 mb-3 text-sm text-gray-600 dark:text-gray-400">
                      <div className="flex items-center gap-1">
                        <FiStar className="w-4 h-4 text-yellow-500 fill-current" />
                        <span>{mentor.mentorProfile?.rating?.toFixed(1) || '5.0'}</span>
                      </div>
                      <span>•</span>
                      <span>{mentor.mentorProfile?.totalSessions || 0} sessions</span>
                      <span>•</span>
                      <span>{mentor.mentorProfile?.yearsOfExperience || 0}+ years exp</span>
                    </div>

                    <p className="text-sm text-gray-700 dark:text-gray-300 mb-3 line-clamp-2">
                      {mentor.mentorProfile?.bio}
                    </p>

                    <div className="flex flex-wrap gap-2 mb-4">
                      {mentor.mentorProfile?.expertise?.slice(0, 4).map((skill, i) => (
                        <span
                          key={i}
                          className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs rounded"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>

                    <button
                      onClick={() => openBookingModal(mentor)}
                      className="btn-primary w-full md:w-auto"
                    >
                      Book 30-min session →
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* My Sessions Sidebar */}
        <div className="space-y-6">
          <div className="card">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">My Sessions</h3>
            
            {mySessions.length === 0 ? (
              <div className="text-center py-8">
                <FiCalendar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-sm text-gray-600 dark:text-gray-400">No sessions booked yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {mySessions.slice(0, 3).map(session => (
                  <div
                    key={session._id}
                    className="p-3 rounded-lg border border-gray-200 dark:border-gray-700"
                  >
                    <p className="font-medium text-sm text-gray-900 dark:text-white mb-1">
                      {session.topic}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      With {session.mentor?.name}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        session.status === 'confirmed'
                          ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300'
                          : session.status === 'pending'
                          ? 'bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                      }`}>
                        {session.status}
                      </span>
                      <span className="text-xs text-gray-500">
                        {new Date(session.scheduledDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-800">
            <h3 className="font-semibold text-primary-900 dark:text-primary-100 mb-2">
              💡 Pro Tip
            </h3>
            <p className="text-sm text-primary-800 dark:text-primary-200">
              Prepare specific questions before your session to get the most value. Most mentors prefer focused 1:1 discussions over general advice.
            </p>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {showBookingModal && selectedMentor && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div
              className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"
              onClick={() => setShowBookingModal(false)}
            />

            <div className="inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <form onSubmit={handleBookingSubmit}>
                <div className="px-6 pt-6 pb-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Book Session with {selectedMentor.name}
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Session Topic *
                      </label>
                      <input
                        type="text"
                        required
                        value={bookingData.topic}
                        onChange={(e) => setBookingData({ ...bookingData, topic: e.target.value })}
                        className="input"
                        placeholder="e.g., React best practices, Career advice"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        What do you want to discuss?
                      </label>
                      <textarea
                        value={bookingData.description}
                        onChange={(e) => setBookingData({ ...bookingData, description: e.target.value })}
                        className="input min-h-24"
                        placeholder="Brief description of what you'd like help with..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Preferred Date & Time *
                      </label>
                      <input
                        type="datetime-local"
                        required
                        value={bookingData.scheduledDate}
                        onChange={(e) => setBookingData({ ...bookingData, scheduledDate: e.target.value })}
                        className="input"
                        min={new Date().toISOString().slice(0, 16)}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Duration
                      </label>
                      <select
                        value={bookingData.duration}
                        onChange={(e) => setBookingData({ ...bookingData, duration: Number(e.target.value) })}
                        className="input"
                      >
                        <option value={30}>30 minutes</option>
                        <option value={60}>60 minutes</option>
                      </select>
                    </div>

                    {selectedMentor.mentorProfile?.hourlyRate > 0 && (
                      <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <p className="text-sm text-blue-900 dark:text-blue-100">
                          <strong>Session Fee:</strong> KSh {selectedMentor.mentorProfile.hourlyRate * (bookingData.duration / 60)}
                        </p>
                        <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                          Payment will be processed after mentor confirms
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowBookingModal(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    Send Request
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
