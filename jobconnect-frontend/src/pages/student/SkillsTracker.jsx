import { useState, useEffect } from 'react';
import axios from 'axios';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { FiPlus, FiTrash2, FiTrendingUp, FiBook, FiTarget } from 'react-icons/fi';
import { showToast } from '../../utils/toast';

export default function SkillsTracker() {
  const [userSkills, setUserSkills] = useState([]);
  const [marketDemand, setMarketDemand] = useState({});
  const [learningPaths, setLearningPaths] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [radarData, setRadarData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddSkill, setShowAddSkill] = useState(false);
  const [newSkill, setNewSkill] = useState({
    name: '',
    level: 50,
    category: 'Technical'
  });

  useEffect(() => {
    fetchSkillsData();
  }, []);

  useEffect(() => {
    if (userSkills.length > 0 && Object.keys(marketDemand).length > 0) {
      prepareRadarData();
    }
  }, [userSkills, marketDemand]);

  const fetchSkillsData = async () => {
    try {
      const [profileRes, demandRes, pathsRes, recsRes] = await Promise.all([
        axios.get('/api/users/profile'),
        axios.get('/api/skills/market-demand'),
        axios.get('/api/skills/learning-paths'),
        axios.get('/api/skills/recommendations')
      ]);

      setUserSkills(profileRes.data.skills || []);
      setMarketDemand(demandRes.data);
      setLearningPaths(pathsRes.data);
      setRecommendations(recsRes.data);
    } catch (error) {
      console.error('Error fetching skills data:', error);
    } finally {
      setLoading(false);
    }
  };

  const prepareRadarData = () => {
    const skillNames = userSkills.map(s => s.name).slice(0, 6);
    const data = skillNames.map(skillName => ({
      skill: skillName,
      'Your Level': userSkills.find(s => s.name === skillName)?.level || 0,
      'Market Demand': marketDemand[skillName] || 50
    }));
    setRadarData(data);
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    
    try {
      const updatedSkills = [...userSkills, newSkill];
      await axios.put('/api/users/skills', { skills: updatedSkills });
      
      setUserSkills(updatedSkills);
      setShowAddSkill(false);
      setNewSkill({ name: '', level: 50, category: 'Technical' });
    } catch (error) {
      console.error('Error adding skill:', error);
      showToast.error('Failed to add skill');
    }
  };

  const handleDeleteSkill = async (index) => {
    try {
      const updatedSkills = userSkills.filter((_, i) => i !== index);
      await axios.put('/api/users/skills', { skills: updatedSkills });
      setUserSkills(updatedSkills);
    } catch (error) {
      console.error('Error deleting skill:', error);
    }
  };

  const handleUpdateSkillLevel = async (index, newLevel) => {
    try {
      const updatedSkills = [...userSkills];
      updatedSkills[index].level = newLevel;
      await axios.put('/api/users/skills', { skills: updatedSkills });
      setUserSkills(updatedSkills);
    } catch (error) {
      console.error('Error updating skill:', error);
    }
  };

  const enrollInPath = async (pathId) => {
    try {
      await axios.post(`/api/skills/learning-paths/${pathId}/enroll`);
      showToast.success('Successfully enrolled in learning path!');
      fetchSkillsData();
    } catch (error) {
      console.error('Error enrolling:', error);
      alert(error.response?.data?.message || 'Failed to enroll');
    }
  };

  const getSkillGap = (skillName) => {
    const userLevel = userSkills.find(s => s.name === skillName)?.level || 0;
    const marketLevel = marketDemand[skillName] || 50;
    return marketLevel - userLevel;
  };

  const getProficiencyLabel = (level) => {
    if (level >= 80) return { label: 'Advanced', color: 'text-green-700 dark:text-green-300 bg-green-100 dark:bg-green-900' };
    if (level >= 50) return { label: 'Intermediate', color: 'text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-900' };
    if (level >= 25) return { label: 'Beginner', color: 'text-yellow-700 dark:text-yellow-300 bg-yellow-100 dark:bg-yellow-900' };
    return { label: 'New', color: 'text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700' };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Skills Tracker</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Track your growth and close the gap with market demand
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Skills List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Your Skills</h2>
              <button
                onClick={() => setShowAddSkill(!showAddSkill)}
                className="btn-primary flex items-center gap-2 text-sm"
              >
                <FiPlus /> Add Skill
              </button>
            </div>

            {showAddSkill && (
              <form onSubmit={handleAddSkill} className="mb-6 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Skill Name
                    </label>
                    <input
                      type="text"
                      required
                      value={newSkill.name}
                      onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                      className="input"
                      placeholder="e.g., React, Python, SQL"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Proficiency Level: {newSkill.level}%
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={newSkill.level}
                      onChange={(e) => setNewSkill({ ...newSkill, level: Number(e.target.value) })}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Category
                    </label>
                    <select
                      value={newSkill.category}
                      onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
                      className="input"
                    >
                      <option>Technical</option>
                      <option>Soft Skills</option>
                      <option>Tools</option>
                      <option>Languages</option>
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <button type="submit" className="btn-primary flex-1">Add Skill</button>
                    <button
                      type="button"
                      onClick={() => setShowAddSkill(false)}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </form>
            )}

            {userSkills.length === 0 ? (
              <div className="text-center py-12">
                <FiTrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400 mb-4">No skills added yet</p>
                <button
                  onClick={() => setShowAddSkill(true)}
                  className="btn-primary inline-flex items-center gap-2"
                >
                  <FiPlus /> Add Your First Skill
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {userSkills.map((skill, index) => {
                  const proficiency = getProficiencyLabel(skill.level);
                  const gap = getSkillGap(skill.name);
                  
                  return (
                    <div key={index} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-1">
                            <h3 className="font-semibold text-gray-900 dark:text-white">{skill.name}</h3>
                            <span className={`px-2 py-1 text-xs rounded-full ${proficiency.color}`}>
                              {proficiency.label}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{skill.category}</p>
                        </div>
                        <button
                          onClick={() => handleDeleteSkill(index)}
                          className="text-red-600 hover:text-red-700 p-2"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600 dark:text-gray-400">Your Level: {skill.level}%</span>
                          <span className="text-gray-600 dark:text-gray-400">
                            Market Demand: {marketDemand[skill.name] || 50}%
                          </span>
                        </div>
                        <div className="relative">
                          <div className="bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                            <div
                              className="bg-primary-600 h-2 rounded-full transition-all"
                              style={{ width: `${skill.level}%` }}
                            />
                          </div>
                          {gap > 0 && (
                            <div className="absolute -top-1 bg-yellow-400 h-4 rounded-full"
                              style={{
                                left: `${skill.level}%`,
                                width: `${gap}%`,
                                opacity: 0.5
                              }}
                            />
                          )}
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={skill.level}
                          onChange={(e) => handleUpdateSkillLevel(index, Number(e.target.value))}
                          className="w-full"
                        />
                        {gap > 10 && (
                          <p className="text-xs text-yellow-700 dark:text-yellow-300 flex items-center gap-1">
                            <FiTarget className="w-3 h-3" />
                            Gap: {gap}% below market demand
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recommended Learning Paths */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Recommended Learning Paths</h2>
            
            {learningPaths.length === 0 ? (
              <p className="text-center py-8 text-gray-600 dark:text-gray-400">No learning paths available</p>
            ) : (
              <div className="space-y-4">
                {learningPaths.slice(0, 3).map(path => (
                  <div key={path._id} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{path.title}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{path.description}</p>
                      </div>
                      <button
                        onClick={() => enrollInPath(path._id)}
                        className="btn-primary text-sm ml-4"
                      >
                        Start
                      </button>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-gray-500 mt-3">
                      <span>{path.modules?.length || 0} lessons</span>
                      <span>•</span>
                      <span>{path.estimatedHours || 0} hours</span>
                      <span>•</span>
                      <span className="capitalize">{path.difficulty}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Skill Radar Chart */}
          {radarData.length > 0 && (
            <div className="card">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Skill Radar</h3>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#e5e7eb" />
                  <PolarAngleAxis 
                    dataKey="skill" 
                    tick={{ fill: '#6b7280', fontSize: 12 }}
                  />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: '#6b7280' }} />
                  <Radar
                    name="Your Level"
                    dataKey="Your Level"
                    stroke="#4f46e5"
                    fill="#4f46e5"
                    fillOpacity={0.5}
                  />
                  <Radar
                    name="Market Demand"
                    dataKey="Market Demand"
                    stroke="#10b981"
                    fill="#10b981"
                    fillOpacity={0.3}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: '#1f2937',
                      border: 'none',
                      borderRadius: '0.5rem',
                      color: '#f9fafb'
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
              <p className="text-xs text-gray-600 dark:text-gray-400 text-center mt-2">
                Compare your skill level against the market demand
              </p>
            </div>
          )}

          {/* Skill Recommendations */}
          {recommendations.length > 0 && (
            <div className="card">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                <FiBook className="inline w-5 h-5 mr-2" />
                Skill Recommendations
              </h3>
              <div className="space-y-3">
                {recommendations.map((rec, index) => (
                  <div key={index} className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <p className="font-medium text-sm text-blue-900 dark:text-blue-100">{rec.skill}</p>
                    <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">{rec.reason}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex-1 bg-blue-200 dark:bg-blue-800 rounded-full h-1.5">
                        <div
                          className="bg-blue-600 h-1.5 rounded-full"
                          style={{ width: `${rec.demand}%` }}
                        />
                      </div>
                      <span className="text-xs text-blue-600 dark:text-blue-400">{rec.demand}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
