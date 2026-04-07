import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiBriefcase, FiUsers, FiEye, FiPlus } from 'react-icons/fi';
import { showConfirm } from '../../components/Confirm';
import { showToast } from '../../utils/toast';
import { useAuth } from '../../context/AuthContext';

export default function EmployerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [stats, setStats] = useState({
    totalJobs: 0,
    activeJobs: 0,
    totalApplicants: 0,
    views: 0
  });
  const [jobs, setJobs] = useState([]);
  const [recentApplicants, setRecentApplicants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch only the authenticated employer's jobs using secure endpoint
      const { data } = await axios.get('/api/jobs/my-jobs');
      const myJobs = data.jobs;

      setJobs(myJobs.slice(0, 5));

      const totalApplicants = myJobs.reduce((sum, job) => sum + (job.applicants?.length || 0), 0);
      const totalViews = myJobs.reduce((sum, job) => sum + (job.views || 0), 0);

      setStats({
        totalJobs: myJobs.length,
        activeJobs: myJobs.filter(j => j.status === 'active').length,
        totalApplicants,
        views: totalViews
      });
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Employer Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage your job postings and applicants
          </p>
        </div>
        <Link to="/employer/post-job" className="btn-primary flex items-center gap-2">
          <FiPlus />
          Post New Job
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary-100 dark:bg-primary-900 rounded-lg">
              <FiBriefcase className="w-6 h-6 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Jobs</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalJobs}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
              <FiBriefcase className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Active Jobs</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.activeJobs}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <FiUsers className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Applicants</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalApplicants}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
              <FiEye className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Views</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.views}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Jobs */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Your Job Postings</h2>
          <Link to="/employer/jobs" className="text-sm text-primary-600 hover:text-primary-700">
            View all
          </Link>
        </div>

        {jobs.length === 0 ? (
          <div className="text-center py-12">
            <FiBriefcase className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400 mb-4">No jobs posted yet</p>
            <Link to="/employer/post-job" className="btn-primary inline-flex items-center gap-2">
              <FiPlus />
              Post Your First Job
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {jobs.map(job => (
              <div
                key={job._id}
                className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-primary-500 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-gray-900 dark:text-white">{job.title}</h3>
                      <span className={`px-2 py-1 text-xs rounded-full ${job.status === 'active'
                          ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                        }`}>
                        {job.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-6 text-sm text-gray-600 dark:text-gray-400">
                      <span className="flex items-center gap-1">
                        <FiUsers className="w-4 h-4" />
                        {job.applicants?.length || 0} applicants
                      </span>
                      <span className="flex items-center gap-1">
                        <FiEye className="w-4 h-4" />
                        {job.views || 0} views
                      </span>
                      <span>Posted {new Date(job.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <Link to={`/employer/jobs/${job._id}/applicants`} className="px-4 py-2 text-sm text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg">
                    View Applicants
                  </Link>

                  <div className="flex gap-2">
                    <button onClick={() => navigate(`/employer/edit-job/${job._id}`)} className="btn-secondary text-sm">
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        showConfirm(
                          'Are you sure you want to delete this job?',
                          async () => {
                            try {
                              await axios.delete(`/api/jobs/${job._id}`);
                              showToast.success('Job deleted');
                              fetchDashboardData();
                            } catch (error) {
                              showToast.error('Failed to delete job');
                            }
                          }
                        );
                      }}
                      className="text-red-600 text-sm"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}