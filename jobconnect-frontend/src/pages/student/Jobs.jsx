import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { FiMapPin, FiDollarSign, FiBriefcase, FiClock } from 'react-icons/fi';
import { showToast } from '../../utils/toast';

export default function Jobs() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    location: 'All',
    experienceLevel: 'All',
    remote: false
  });
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    fetchJobs();
    fetchApplications();
  }, [filters]);

  const fetchJobs = async () => {
    try {
      const params = {
        userId: user._id,
        ...filters,
        location: filters.location === 'All' ? undefined : filters.location,
        experienceLevel: filters.experienceLevel === 'All' ? undefined : filters.experienceLevel
      };
      
      const { data } = await axios.get('/api/jobs', { params });
      setJobs(data.jobs);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchApplications = async () => {
    try {
      // This would need a dedicated endpoint in your backend
      // For now, we'll mock it
      setApplications([]);
    } catch (error) {
      console.error('Error fetching applications:', error);
    }
  };

  const applyForJob = async (jobId) => {
    try {
      await axios.post(`/api/jobs/${jobId}/apply`, {});
      showToast.success('Application submitted successfully!');
      fetchApplications();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to apply');
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Jobs for you</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Entry-level and graduate roles matched to your skills
        </p>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex flex-wrap gap-4">
          <input
            type="search"
            placeholder="Role, skill, or company..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className="input flex-1 min-w-64"
          />
          
          <select
            value={filters.location}
            onChange={(e) => setFilters({ ...filters, location: e.target.value })}
            className="input w-40"
          >
            <option>All</option>
            <option>Nairobi</option>
            <option>Remote</option>
            <option>Entry-level</option>
            <option>Internship</option>
          </select>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.remote}
              onChange={(e) => setFilters({ ...filters, remote: e.target.checked })}
              className="rounded"
            />
            <span className="text-sm dark:text-white">Remote only</span>
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Jobs List */}
        <div className="lg:col-span-2 space-y-4">
          {loading ? (
            <div className="text-center py-12">Loading jobs...</div>
          ) : jobs.length === 0 ? (
            <div className="card text-center py-12">
              <p className="text-gray-600 dark:text-gray-400">No jobs found</p>
            </div>
          ) : (
            jobs.map((job) => (
              <Link to={`/jobs/${job._id}`} className="block hover:shadow-lg transition-shadow">
              <div key={job._id} className="card hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2 dark:text-white">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {job.title}
                      </h3>
                      {job.matchScore && (
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          job.matchScore >= 80
                            ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                            : job.matchScore >= 50
                            ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300'
                            : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                        }`}>
                          skills match: {job.matchScore}%
                        </span>
                      )}
                    </div>

                    <p className="text-gray-600 dark:text-gray-400 mb-3">
                      {job.company?.name || job.employer?.company?.name || job.employer?.name || 'Company Name'}
                    </p>

                    <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400 mb-3">
                      <div className="flex items-center gap-1">
                        <FiMapPin className="w-4 h-4" />
                        {job.location.city} {job.location.remote && '• Remote'}
                      </div>
                      <div className="flex items-center gap-1">
                        <FiBriefcase className="w-4 h-4" />
                        {job.employmentType}
                      </div>
                      <div className="flex items-center gap-1">
                        <FiDollarSign className="w-4 h-4" />
                        {job.salary.currency} {job.salary.min.toLocaleString()}-
                        {job.salary.max.toLocaleString()}/mo
                      </div>
                      <div className="flex items-center gap-1">
                        <FiClock className="w-4 h-4" />
                        Posted {new Date(job.createdAt).toLocaleDateString()}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-3">
                      {job.skills.slice(0, 5).map((skill, i) => (
                        <span
                          key={i}
                          className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs rounded"
                        >
                          {skill.name}
                        </span>
                      ))}
                    </div>

                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                      {job.description}
                    </p>
                  </div>

                  <button
                    onClick={() => applyForJob(job._id)}
                    className="ml-4 px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium whitespace-nowrap"
                  >
                    One-tap apply →
                  </button>
                </div>
              </div>
              </Link>
            ))
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Application Tracker */}
          <div className="card dark:text-white">
            <h3 className="font-semibold mb-4 ">Application Tracker</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Junior React Dev</span>
                <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 text-xs rounded">
                  Reviewing
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Frontend Eng</span>
                <span className="px-2 py-1 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 text-xs rounded">
                  Interview
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Software Intern</span>
                <span className="px-2 py-1 bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300 text-xs rounded">
                  Applied
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Dev Intern</span>
                <span className="px-2 py-1 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 text-xs rounded">
                  Closed
                </span>
              </div>
            </div>
          </div>

          {/* Skill Gap Alert */}
          <div className="card bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800">
            <h3 className="font-semibold text-yellow-900 dark:text-yellow-100 mb-2">
              Skill Gap Alert
            </h3>
            <p className="text-sm text-yellow-700 dark:text-yellow-300 mb-3">
              You're missing TypeScript—required by 8 of your top 12 matches.
            </p>
            <Link
              to="/skills"
              className="block text-center px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg text-sm"
            >
              Start TypeScript path →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}