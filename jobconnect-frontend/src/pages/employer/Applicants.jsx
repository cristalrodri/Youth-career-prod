import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { showToast } from '../../utils/toast';
 
export default function Applicants() {
  const { jobId } = useParams();
  const [job, setJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  
  useEffect(() => {
    fetchApplicants();
  }, [jobId]);
 
  const fetchApplicants = async () => {
    try {
      const { data } = await axios.get(`/api/jobs/${jobId}/applicants`);
      setApplicants(data);
    } catch (error) {
      showToast.error('Failed to load applicants');
    }
  };
 
  const updateStatus = async (applicantId, status) => {
    try {
      await axios.put(`/api/jobs/${jobId}/applicants/${applicantId}/status`, { status });
      showToast.success('Status updated');
      fetchApplicants();
    } catch (error) {
      showToast.error('Failed to update status');
    }
  };
 
  return (
    <div>
      <h1 className='dark:text-white'>Applicants</h1>
      {applicants.map(app => (
        <div key={app._id} className="card mb-4">
          <h3 className="dark:text-white">{app.user.name}</h3>
          <p className="dark:text-white">{app.user.email}</p>
          <p className="dark:text-white">Match: {app.matchScore}%</p>
          <select 
            value={app.status}
            onChange={(e) => updateStatus(app._id, e.target.value)}
          >
            <option value="applied">Applied</option>
            <option value="reviewing">Reviewing</option>
            <option value="interview">Interview</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      ))}
    </div>
  );
}