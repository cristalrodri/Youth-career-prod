import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    profileStrength: 0,
    applicationsSent: 0,
    matchedJobs: 0
  });
  const [matchedJobs, setMatchedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch real student statistics from backend
      const statsRes = await axios.get('/api/users/stats');
      
      setStats({
        profileStrength: statsRes.data.profileStrength || 0,
        applicationsSent: statsRes.data.applicationsSent || 0,
        matchedJobs: statsRes.data.matchedJobs || 0
      });

      // Try to fetch matched jobs
      try {
        const jobsRes = await axios.get('/api/jobs/matched');
        setMatchedJobs(jobsRes.data.slice(0, 3));
      } catch (error) {
        console.log('Could not fetch matched jobs');
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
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
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Good morning, {user?.name?.split(' ')[0] || 'there'}
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Here's your career progress at a glance
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <h3 className="text-sm text-gray-600 dark:text-gray-400">Profile strength</h3>
          <div className="mt-3">
            <div className="text-3xl font-bold text-gray-900 dark:text-white">
              {stats.profileStrength}%
            </div>
            <div className="mt-3 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                className="bg-primary-600 h-2 rounded-full transition-all"
                style={{ width: `${stats.profileStrength}%` }}
              />
            </div>
            {stats.profileStrength < 100 ? (
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                Complete your profile to increase
              </p>
            ) : (
              <p className="text-xs text-green-600 dark:text-green-400 mt-2">
                Profile complete!
              </p>
            )}
          </div>
        </div>

        <div className="card">
          <h3 className="text-sm text-gray-600 dark:text-gray-400">You've sent</h3>
          <div className="mt-3">
            <div className="text-3xl flex gap-2 items-baseline font-bold text-gray-900 dark:text-white">
              {stats.applicationsSent}

              {stats.applicationsSent > 1 ? (
                <p className='text-sm text-gray-600 dark:text-gray-300'>Applications</p>
              ): (
                <p className='text-sm text-gray-600 dark:text-gray-300'>application</p>
              )}
            </div>
            {stats.applicationsSent > 0 ? (
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                Total applications submitted
              </p>
            ) : (
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                Start applying to jobs
              </p>
            )}
          </div>
        </div>

        <div className="card">
          <h3 className="text-sm text-gray-600 dark:text-gray-400">Matched jobs</h3>
          <div className="mt-3">
            <div className="text-3xl font-bold text-gray-900 dark:text-white">
              {stats.matchedJobs}
            </div>
            {stats.matchedJobs > 0 ? (
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                50%+ skill match
              </p>
            ) : (
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                Add skills to see matches
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 dark:text-white">
        <Link to="/cv-builder" className="card hover:shadow-md transition-shadow cursor-pointer">
          <h3 className="font-semibold text-lg mb-2">Build your CV</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Create an ATS-optimized CV in minutes
          </p>
        </Link>

        <Link to="/jobs" className="card hover:shadow-md transition-shadow cursor-pointer">
          <h3 className="font-semibold text-lg mb-2">Browse Jobs</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Find entry-level roles matched to your skills
          </p>
        </Link>

        <Link to="/skills" className="card hover:shadow-md transition-shadow cursor-pointer">
          <h3 className="font-semibold text-lg mb-2">Track Skills</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Close skill gaps with curated learning paths
          </p>
        </Link>

        <Link to="/mentors" className="card hover:shadow-md transition-shadow cursor-pointer">
          <h3 className="font-semibold text-lg mb-2">Find a Mentor</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Get guidance from industry professionals
          </p>
        </Link>
      </div>

      {/* Matched Jobs Section */}
      {matchedJobs.length > 0 && (
        <div className="card dark:text-white">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Matched Jobs</h2>
            <Link to="/jobs" className="text-sm text-primary-600 hover:text-primary-700">
              View all →
            </Link>
          </div>

          <div className="space-y-3">
            {matchedJobs.map((job) => (
              <div
                key={job._id}
                className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-primary-500 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {job.title}
                      </h3>
                      {job.matchScore && (
                        <span className="px-2 py-1 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 text-xs rounded">
                          {job.matchScore}% match
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {job.company?.name} • {job.location?.city}
                    </p>
                  </div>
                  <Link
                    to={`/jobs`}
                    className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm rounded-lg"
                  >
                    View
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}