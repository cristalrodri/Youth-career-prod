import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { showToast } from '../../utils/toast';
import { FiMapPin, FiDollarSign, FiBriefcase, FiClock, FiCheckCircle } from 'react-icons/fi';

export default function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    fetchJob();
  }, [id]);

  const fetchJob = async () => {
    try {
      const { data } = await axios.get(`/api/jobs/${id}`);
      setJob(data);
    } catch (error) {
      showToast.error('Failed to load job');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    setApplying(true);
    try {
      await axios.post(`/api/jobs/${id}/apply`, {});
      showToast.success('Application submitted successfully!');
      navigate('/jobs');
    } catch (error) {
      showToast.error(error.response?.data?.message || 'Failed to apply');
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!job) return <div>Job not found</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="card mb-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{job.title}</h1>
            <p className="text-xl text-gray-600 dark:text-gray-400 mt-2">{job.company?.name}</p>
          </div>
          {job.matchScore && (
            <div className="px-4 py-2 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded-lg">
              {job.matchScore}% Match
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
            <FiMapPin /> {job.location.city}, {job.location.country}
            {job.location.remote && ' • Remote'}
          </div>
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
            <FiBriefcase /> {job.employmentType}
          </div>
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
            <FiDollarSign /> {job.salary.currency} {job.salary.min.toLocaleString()}-{job.salary.max.toLocaleString()}/mo
          </div>
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
            <FiClock /> Posted {new Date(job.createdAt).toLocaleDateString()}
          </div>
        </div>

        <button 
          onClick={handleApply}
          disabled={applying}
          className="btn-primary w-full md:w-auto"
        >
          {applying ? 'Applying...' : 'Apply Now'}
        </button>
      </div>

      <div className="card mb-6 dark:text-white">
        <h2 className="text-xl font-semibold mb-4">Job Description</h2>
        <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{job.description}</p>
      </div>

      <div className="card mb-6 dark:text-white">
        <h2 className="text-xl font-semibold mb-4">Requirements</h2>
        <ul className="space-y-2">
          {job.requirements?.map((req, i) => (
            <li key={i} className="flex items-start gap-2 text-gray-700 dark:text-gray-300">
              <FiCheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <span>{req}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="card mb-6 dark:text-white">
        <h2 className="text-xl font-semibold mb-4">Responsibilities</h2>
        <ul className="space-y-2">
          {job.responsibilities?.map((resp, i) => (
            <li key={i} className="flex items-start gap-2 text-gray-700 dark:text-gray-300">
              <FiCheckCircle className="w-5 h-5 text-primary-600 flex-shrink-0 mt-0.5" />
              <span>{resp}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="card dark:text-white">
        <h2 className="text-xl font-semibold mb-4">Required Skills</h2>
        <div className="flex flex-wrap gap-2">
          {job.skills?.map((skill, i) => (
            <span key={i} className="px-3 py-1 bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 rounded-lg text-sm">
              {skill.name}
              {skill.required && ' *'}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}