import { useState, useEffect } from 'react';
import axios from 'axios';
import { FiDownload, FiSave, FiPlus, FiTrash2 } from 'react-icons/fi';
import jsPDF from 'jspdf';

export default function CVBuilder() {
  const [cv, setCv] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('personal');

  useEffect(() => {
    fetchCV();
  }, []);

  const fetchCV = async () => {
    try {
      const { data } = await axios.get('/api/cv');
      if (data.length > 0) {
        setCv(data[0]);
      } else {
        // Create initial CV structure
        setCv({
          title: 'My CV',
          personalInfo: {
            fullName: '',
            email: '',
            phone: '',
            location: '',
            linkedIn: '',
            github: ''
          },
          summary: '',
          workExperience: [],
          education: [],
          skills: [],
          projects: []
        });
      }
    } catch (error) {
      console.error('Error fetching CV:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveCV = async () => {
    setSaving(true);
    try {
      if (cv._id) {
        await axios.put(`/api/cv/${cv._id}`, cv);
      } else {
        const { data } = await axios.post('/api/cv', cv);
        setCv(data);
      }
      alert('CV saved successfully!');
    } catch (error) {
      console.error('Error saving CV:', error);
      alert('Failed to save CV');
    } finally {
      setSaving(false);
    }
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    let y = 20;

    // Personal Info
    doc.setFontSize(20);
    doc.text(cv.personalInfo.fullName || 'Your Name', 20, y);
    y += 10;
    
    doc.setFontSize(10);
    doc.text(cv.personalInfo.email || '', 20, y);
    y += 5;
    doc.text(cv.personalInfo.phone || '', 20, y);
    y += 15;

    // Summary
    if (cv.summary) {
      doc.setFontSize(14);
      doc.text('Professional Summary', 20, y);
      y += 7;
      doc.setFontSize(10);
      const summaryLines = doc.splitTextToSize(cv.summary, 170);
      doc.text(summaryLines, 20, y);
      y += summaryLines.length * 5 + 10;
    }

    // Work Experience
    if (cv.workExperience.length > 0) {
      doc.setFontSize(14);
      doc.text('Work Experience', 20, y);
      y += 7;
      
      cv.workExperience.forEach(exp => {
        doc.setFontSize(12);
        doc.text(exp.position || '', 20, y);
        y += 5;
        doc.setFontSize(10);
        doc.text(`${exp.company || ''} | ${exp.location || ''}`, 20, y);
        y += 5;
        if (exp.description) {
          const descLines = doc.splitTextToSize(exp.description, 170);
          doc.text(descLines, 20, y);
          y += descLines.length * 5 + 5;
        }
        y += 5;
      });
    }

    // Education
    if (cv.education.length > 0) {
      doc.setFontSize(14);
      doc.text('Education', 20, y);
      y += 7;
      
      cv.education.forEach(edu => {
        doc.setFontSize(12);
        doc.text(edu.degree || '', 20, y);
        y += 5;
        doc.setFontSize(10);
        doc.text(edu.institution || '', 20, y);
        y += 10;
      });
    }

    // Skills
    if (cv.skills.length > 0) {
      doc.setFontSize(14);
      doc.text('Skills', 20, y);
      y += 7;
      doc.setFontSize(10);
      const skillsText = cv.skills.map(s => s.name).join(', ');
      const skillsLines = doc.splitTextToSize(skillsText, 170);
      doc.text(skillsLines, 20, y);
    }

    doc.save('my-cv.pdf');
  };

  const getAISuggestions = async () => {
    try {
      const { data } = await axios.post(`/api/cv/${cv._id}/ai-suggestions`);
      alert(`AI Analysis Complete!\n\nSuggestions:\n${data.suggestions.map(s => `- ${s.suggestion}`).join('\n')}`);
    } catch (error) {
      console.error('Error getting AI suggestions:', error);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">CV Builder</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Build an ATS-optimised CV in minutes
          </p>
        </div>
        <div className="flex gap-3">
          <button onClick={exportPDF} className="btn-secondary flex items-center gap-2">
            <FiDownload /> Export PDF
          </button>
          <button 
            onClick={saveCV} 
            disabled={saving}
            className="btn-primary flex items-center gap-2"
          >
            <FiSave /> {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 dark:text-white">
        {/* Left Sidebar - Sections */}
        <div className="card">
          <h2 className="font-semibold mb-4">Sections</h2>
          <div className="space-y-2">
            {[
              { id: 'personal', label: 'Personal info', status: cv?.personalInfo?.fullName ? 'Complete' : 'Empty' },
              { id: 'summary', label: 'Professional summary', status: cv?.summary ? 'Complete' : 'Empty' },
              { id: 'experience', label: 'Work experience', status: cv?.workExperience?.length > 0 ? 'Complete' : 'Empty' },
              { id: 'education', label: 'Education', status: cv?.education?.length > 0 ? 'Complete' : 'Empty' },
              { id: 'skills', label: 'Skills', status: cv?.skills?.length > 0 ? 'In progress' : 'Empty' }
            ].map(section => (
              <button
                key={section.id}
                onClick={() => setActiveTab(section.id)}
                className={`w-full text-left px-4 py-3 rounded-lg flex items-center justify-between ${
                  activeTab === section.id
                    ? 'bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300'
                    : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <span>{section.label}</span>
                <span className={`text-xs px-2 py-1 rounded ${
                  section.status === 'Complete' 
                    ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                    : section.status === 'In progress'
                    ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300'
                    : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
                }`}>
                  {section.status}
                </span>
              </button>
            ))}
          </div>

          {/* AI Suggestion Box */}
          {cv?._id && (
            <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <h3 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                AI suggestion
              </h3>
              <p className="text-sm text-blue-700 dark:text-blue-300 mb-3">
                Your bullet points use passive voice. Start with strong verbs like "Built", "Led", "Designed" to improve ATS ranking by up to 15 points.
              </p>
              <button 
                onClick={getAISuggestions}
                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm"
              >
                Fix with AI →
              </button>
            </div>
          )}
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
          {activeTab === 'personal' && (
            <div className="card">
              <h2 className="text-xl font-semibold mb-4">Personal Information</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Full Name</label>
                  <input
                    type="text"
                    value={cv.personalInfo.fullName}
                    onChange={(e) => setCv({
                      ...cv,
                      personalInfo: { ...cv.personalInfo, fullName: e.target.value }
                    })}
                    className="input"
                    placeholder="John Doe"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Email</label>
                    <input
                      type="email"
                      value={cv.personalInfo.email}
                      onChange={(e) => setCv({
                        ...cv,
                        personalInfo: { ...cv.personalInfo, email: e.target.value }
                      })}
                      className="input"
                      placeholder="john@example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Phone</label>
                    <input
                      type="tel"
                      value={cv.personalInfo.phone}
                      onChange={(e) => setCv({
                        ...cv,
                        personalInfo: { ...cv.personalInfo, phone: e.target.value }
                      })}
                      className="input"
                      placeholder="+254 712 345 678"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Location</label>
                  <input
                    type="text"
                    value={cv.personalInfo.location}
                    onChange={(e) => setCv({
                      ...cv,
                      personalInfo: { ...cv.personalInfo, location: e.target.value }
                    })}
                    className="input"
                    placeholder="Nairobi, Kenya"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">LinkedIn</label>
                    <input
                      type="url"
                      value={cv.personalInfo.linkedIn}
                      onChange={(e) => setCv({
                        ...cv,
                        personalInfo: { ...cv.personalInfo, linkedIn: e.target.value }
                      })}
                      className="input"
                      placeholder="linkedin.com/in/johndoe"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">GitHub</label>
                    <input
                      type="url"
                      value={cv.personalInfo.github}
                      onChange={(e) => setCv({
                        ...cv,
                        personalInfo: { ...cv.personalInfo, github: e.target.value }
                      })}
                      className="input"
                      placeholder="github.com/johndoe"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'summary' && (
            <div className="card">
              <h2 className="text-xl font-semibold mb-4">Professional Summary</h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Boosts ATS score by +10 pts. Write 2-3 sentences highlighting your key strengths.
              </p>
              <textarea
                value={cv.summary}
                onChange={(e) => setCv({ ...cv, summary: e.target.value })}
                className="input min-h-32"
                placeholder="Results-driven software developer with 2+ years building scalable web applications..."
              />
            </div>
          )}

          {activeTab === 'experience' && (
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Work Experience</h2>
                <button
                  onClick={() => setCv({
                    ...cv,
                    workExperience: [...cv.workExperience, {
                      company: '',
                      position: '',
                      location: '',
                      startDate: '',
                      endDate: '',
                      current: false,
                      description: ''
                    }]
                  })}
                  className="btn-primary flex items-center gap-2 text-sm"
                >
                  <FiPlus /> Add Experience
                </button>
              </div>

              {cv.workExperience.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No work experience added yet</p>
              ) : (
                <div className="space-y-4">
                  {cv.workExperience.map((exp, index) => (
                    <div key={index} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div className="flex items-start justify-between mb-4">
                        <h3 className="font-medium">Experience {index + 1}</h3>
                        <button
                          onClick={() => setCv({
                            ...cv,
                            workExperience: cv.workExperience.filter((_, i) => i !== index)
                          })}
                          className="text-red-600 hover:text-red-700"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                      <div className="space-y-3">
                        <input
                          type="text"
                          value={exp.position}
                          onChange={(e) => {
                            const updated = [...cv.workExperience];
                            updated[index].position = e.target.value;
                            setCv({ ...cv, workExperience: updated });
                          }}
                          className="input"
                          placeholder="Position Title"
                        />
                        <input
                          type="text"
                          value={exp.company}
                          onChange={(e) => {
                            const updated = [...cv.workExperience];
                            updated[index].company = e.target.value;
                            setCv({ ...cv, workExperience: updated });
                          }}
                          className="input"
                          placeholder="Company Name"
                        />
                        <textarea
                          value={exp.description}
                          onChange={(e) => {
                            const updated = [...cv.workExperience];
                            updated[index].description = e.target.value;
                            setCv({ ...cv, workExperience: updated });
                          }}
                          className="input min-h-24"
                          placeholder="Describe your responsibilities and achievements..."
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'education' && (
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Education</h2>
                <button
                  onClick={() => setCv({
                    ...cv,
                    education: [...cv.education, {
                      institution: '',
                      degree: '',
                      field: '',
                      startDate: '',
                      endDate: '',
                      current: false
                    }]
                  })}
                  className="btn-primary flex items-center gap-2 text-sm"
                >
                  <FiPlus /> Add Education
                </button>
              </div>

              {cv.education.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No education added yet</p>
              ) : (
                <div className="space-y-4">
                  {cv.education.map((edu, index) => (
                    <div key={index} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div className="flex items-start justify-between mb-4">
                        <h3 className="font-medium">Education {index + 1}</h3>
                        <button
                          onClick={() => setCv({
                            ...cv,
                            education: cv.education.filter((_, i) => i !== index)
                          })}
                          className="text-red-600 hover:text-red-700"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                      <div className="space-y-3">
                        <input
                          type="text"
                          value={edu.institution}
                          onChange={(e) => {
                            const updated = [...cv.education];
                            updated[index].institution = e.target.value;
                            setCv({ ...cv, education: updated });
                          }}
                          className="input"
                          placeholder="Institution Name"
                        />
                        <input
                          type="text"
                          value={edu.degree}
                          onChange={(e) => {
                            const updated = [...cv.education];
                            updated[index].degree = e.target.value;
                            setCv({ ...cv, education: updated });
                          }}
                          className="input"
                          placeholder="Degree (e.g., BSc IT)"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'skills' && (
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Skills</h2>
                <button
                  onClick={() => setCv({
                    ...cv,
                    skills: [...cv.skills, { name: '', level: 'Intermediate', category: 'Technical' }]
                  })}
                  className="btn-primary flex items-center gap-2 text-sm"
                >
                  <FiPlus /> Add Skill
                </button>
              </div>

              {cv.skills.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No skills added yet</p>
              ) : (
                <div className="space-y-3">
                  {cv.skills.map((skill, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <input
                        type="text"
                        value={skill.name}
                        onChange={(e) => {
                          const updated = [...cv.skills];
                          updated[index].name = e.target.value;
                          setCv({ ...cv, skills: updated });
                        }}
                        className="input flex-1"
                        placeholder="Skill name (e.g., React)"
                      />
                      <select
                        value={skill.level}
                        onChange={(e) => {
                          const updated = [...cv.skills];
                          updated[index].level = e.target.value;
                          setCv({ ...cv, skills: updated });
                        }}
                        className="input w-40"
                      >
                        <option>Beginner</option>
                        <option>Intermediate</option>
                        <option>Advanced</option>
                        <option>Expert</option>
                      </select>
                      <button
                        onClick={() => setCv({
                          ...cv,
                          skills: cv.skills.filter((_, i) => i !== index)
                        })}
                        className="text-red-600 hover:text-red-700"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ATS Score Display */}
      {cv?.atsScore !== undefined && (
        <div className="card mt-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold">ATS Score</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Add a summary to reach 88
              </p>
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold text-primary-600">{cv.atsScore}</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">out of 100</p>
            </div>
          </div>
          <div className="mt-4 bg-gray-200 dark:bg-gray-700 rounded-full h-3">
            <div
              className="bg-primary-600 h-3 rounded-full transition-all"
              style={{ width: `${cv.atsScore}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}