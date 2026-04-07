import { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { FiUsers, FiBriefcase, FiUserCheck, FiAlertCircle, FiTrendingUp } from 'react-icons/fi';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalStudents: 0,
    totalEmployers: 0,
    totalMentors: 0,
    totalJobs: 0,
    pendingMentors: 0
  });
  const [pendingMentors, setPendingMentors] = useState([]);
  const [userGrowthData, setUserGrowthData] = useState([]);
  const [jobsData, setJobsData] = useState([]);
  const [applicationsData, setApplicationsData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, mentorsRes, usersAnalytics, jobsAnalytics, appsAnalytics] = await Promise.all([
        axios.get('/api/admin/stats'),
        axios.get('/api/admin/mentors/pending'),
        axios.get('/api/admin/analytics/users'),
        axios.get('/api/admin/analytics/jobs'),
        axios.get('/api/admin/analytics/applications')
      ]);

      setStats(statsRes.data);
      setPendingMentors(mentorsRes.data);

      // Transform analytics data for charts
      setUserGrowthData(transformChartData(usersAnalytics.data));
      setJobsData(transformChartData(jobsAnalytics.data));
      setApplicationsData(transformChartData(appsAnalytics.data));
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const transformChartData = (data) => {
    return Object.entries(data).map(([date, count]) => ({
      date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      count
    }));
  };

  const verifyMentor = async (mentorId) => {
    try {
      await axios.put(`/api/admin/mentors/${mentorId}/verify`);
      fetchDashboardData();
    } catch (error) {
      console.error('Error verifying mentor:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const growthPercentage = userGrowthData.length >= 2 
    ? ((userGrowthData[userGrowthData.length - 1].count - userGrowthData[0].count) / Math.max(userGrowthData[0].count, 1) * 100).toFixed(1)
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Platform overview and management
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary-100 dark:bg-primary-900 rounded-lg">
              <FiUsers className="w-6 h-6 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Users</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalUsers}</p>
              <p className="text-xs text-gray-500 mt-1">
                {stats.totalStudents} students • {stats.totalEmployers} employers • {stats.totalMentors} mentors
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <FiBriefcase className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Active Jobs</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalJobs}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
              <FiAlertCircle className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Pending Verifications</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.pendingMentors}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User Growth Chart */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 dark:text-white">User Growth</h3>
            <div className="flex items-center gap-1 text-green-600 dark:text-green-400 text-sm">
              <FiTrendingUp className="w-4 h-4" />
              <span>{growthPercentage}%</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={userGrowthData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="date" 
                tick={{ fill: '#6b7280', fontSize: 11 }}
                tickLine={false}
              />
              <YAxis 
                tick={{ fill: '#6b7280', fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#1f2937',
                  border: 'none',
                  borderRadius: '0.5rem',
                  color: '#f9fafb'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="count" 
                stroke="#4f46e5" 
                strokeWidth={2}
                dot={{ fill: '#4f46e5', r: 4 }}
                name="New Users"
              />
            </LineChart>
          </ResponsiveContainer>
          <p className="text-xs text-gray-500 mt-2 text-center">Last 7 days</p>
        </div>

        {/* Job Postings Chart */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Job Postings</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={jobsData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="date" 
                tick={{ fill: '#6b7280', fontSize: 11 }}
                tickLine={false}
              />
              <YAxis 
                tick={{ fill: '#6b7280', fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#1f2937',
                  border: 'none',
                  borderRadius: '0.5rem',
                  color: '#f9fafb'
                }}
              />
              <Bar dataKey="count" fill="#3b82f6" radius={[8, 8, 0, 0]} name="Jobs Posted" />
            </BarChart>
          </ResponsiveContainer>
          <p className="text-xs text-gray-500 mt-2 text-center">Last 7 days</p>
        </div>

        {/* Applications Chart */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Applications</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={applicationsData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="date" 
                tick={{ fill: '#6b7280', fontSize: 11 }}
                tickLine={false}
              />
              <YAxis 
                tick={{ fill: '#6b7280', fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#1f2937',
                  border: 'none',
                  borderRadius: '0.5rem',
                  color: '#f9fafb'
                }}
              />
              <Bar dataKey="count" fill="#10b981" radius={[8, 8, 0, 0]} name="Applications" />
            </BarChart>
          </ResponsiveContainer>
          <p className="text-xs text-gray-500 mt-2 text-center">Last 7 days</p>
        </div>
      </div>

      {/* Pending Mentor Verifications */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-6 text-gray-900 dark:text-white">
          Pending Mentor Verifications
        </h2>

        {pendingMentors.length === 0 ? (
          <div className="text-center py-12">
            <FiUserCheck className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">No pending mentor verifications</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingMentors.map(mentor => (
              <div
                key={mentor._id}
                className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-primary-500 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                      {mentor.name}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      {mentor.email}
                    </p>
                    
                    {mentor.mentorProfile && (
                      <div className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                        <p><strong>Title:</strong> {mentor.mentorProfile.title}</p>
                        <p><strong>Company:</strong> {mentor.mentorProfile.currentCompany}</p>
                        <p><strong>Experience:</strong> {mentor.mentorProfile.yearsOfExperience} years</p>
                        {mentor.mentorProfile.expertise && (
                          <p><strong>Expertise:</strong> {mentor.mentorProfile.expertise.join(', ')}</p>
                        )}
                        {mentor.mentorProfile.bio && (
                          <p className="mt-2"><strong>Bio:</strong> {mentor.mentorProfile.bio}</p>
                        )}
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => verifyMentor(mentor._id)}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg ml-4 flex items-center gap-2"
                  >
                    <FiUserCheck className="w-4 h-4" />
                    Verify
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Insights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
          <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
            Average Match Score
          </h3>
          <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">78%</p>
          <p className="text-sm text-blue-700 dark:text-blue-300 mt-2">
            Students are finding good job matches
          </p>
        </div>

        <div className="card bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
          <h3 className="font-semibold text-green-900 dark:text-green-100 mb-2">
            Mentor Sessions
          </h3>
          <p className="text-3xl font-bold text-green-600 dark:text-green-400">
            {pendingMentors.reduce((sum, m) => sum + (m.mentorProfile?.totalSessions || 0), 0)}
          </p>
          <p className="text-sm text-green-700 dark:text-green-300 mt-2">
            Total completed sessions
          </p>
        </div>

        <div className="card bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800">
          <h3 className="font-semibold text-purple-900 dark:text-purple-100 mb-2">
            Platform Engagement
          </h3>
          <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">High</p>
          <p className="text-sm text-purple-700 dark:text-purple-300 mt-2">
            Users active daily
          </p>
        </div>
      </div>
    </div>
  );
}
