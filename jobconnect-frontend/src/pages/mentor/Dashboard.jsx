import { useState, useEffect } from 'react';
import axios from 'axios';
import { FiCalendar, FiClock, FiDollarSign, FiStar } from 'react-icons/fi';
import { format } from 'date-fns';

export default function MentorDashboard() {
  const [sessions, setSessions] = useState([]);
  const [stats, setStats] = useState({
    totalSessions: 0,
    upcomingSessions: 0,
    completedSessions: 0,
    rating: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const { data } = await axios.get('/api/mentors/sessions');
      setSessions(data);
      
      const upcoming = data.filter(s => s.status === 'confirmed' && new Date(s.scheduledDate) > new Date());
      const completed = data.filter(s => s.status === 'completed');
      
      setStats({
        totalSessions: data.length,
        upcomingSessions: upcoming.length,
        completedSessions: completed.length,
        rating: 4.8
      });
    } catch (error) {
      console.error('Error fetching sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateSessionStatus = async (sessionId, status) => {
    try {
      await axios.put(`/api/mentors/sessions/${sessionId}/status`, { status });
      fetchDashboardData();
    } catch (error) {
      console.error('Error updating session:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Mentor Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Manage your mentorship sessions
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary-100 dark:bg-primary-900 rounded-lg">
              <FiCalendar className="w-6 h-6 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Sessions</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalSessions}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <FiClock className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Upcoming</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.upcomingSessions}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
              <FiCalendar className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Completed</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.completedSessions}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
              <FiStar className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Rating</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.rating}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Sessions List */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-6 text-gray-900 dark:text-white">Session Requests</h2>

        {sessions.length === 0 ? (
          <div className="text-center py-12">
            <FiCalendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">No session requests yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {sessions.map(session => (
              <div
                key={session._id}
                className="p-4 rounded-lg border border-gray-200 dark:border-gray-700"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-gray-900 dark:text-white">{session.topic}</h3>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        session.status === 'confirmed'
                          ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300'
                          : session.status === 'pending'
                          ? 'bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                      }`}>
                        {session.status}
                      </span>
                    </div>
                    
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      Student: {session.student?.name}
                    </p>
                    
                    <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                      <span className="flex items-center gap-1">
                        <FiCalendar className="w-4 h-4" />
                        {format(new Date(session.scheduledDate), 'MMM dd, yyyy')}
                      </span>
                      <span className="flex items-center gap-1">
                        <FiClock className="w-4 h-4" />
                        {format(new Date(session.scheduledDate), 'h:mm a')}
                      </span>
                      <span>{session.duration} minutes</span>
                    </div>

                    {session.description && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                        {session.description}
                      </p>
                    )}
                  </div>

                  {session.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => updateSessionStatus(session._id, 'confirmed')}
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm rounded-lg"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => updateSessionStatus(session._id, 'cancelled')}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded-lg"
                      >
                        Decline
                      </button>
                    </div>
                  )}

                  {session.status === 'confirmed' && (
                    <button
                      onClick={() => updateSessionStatus(session._id, 'completed')}
                      className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm rounded-lg"
                    >
                      Mark Complete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
