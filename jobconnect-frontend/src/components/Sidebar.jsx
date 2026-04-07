import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiHome, FiFileText, FiTrendingUp, FiUsers, FiBriefcase, FiLogOut, FiMenu, FiX, FiUser, FiMessageSquare } from 'react-icons/fi';
import { useState } from 'react';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false); // Default to closed on mobile
  const location = useLocation();

  const studentLinks = [
    { path: '/', label: 'Dashboard', icon: FiHome },
    { path: '/cv-builder', label: 'CV builder', icon: FiFileText },
    { path: '/skills', label: 'Skills tracker', icon: FiTrendingUp },
    { path: '/mentors', label: 'Mentors', icon: FiUsers },
    { path: '/jobs', label: 'Jobs', icon: FiBriefcase },
    { path: '/messages', label: 'Messages', icon: FiMessageSquare },
    { path: '/profile', label: 'Profile', icon: FiUser },
  ];

  const employerLinks = [
    { path: '/employer/dashboard', label: 'Dashboard', icon: FiHome },
    { path: '/employer/post-job', label: 'Post Job', icon: FiBriefcase },
    { path: '/messages', label: 'Messages', icon: FiMessageSquare },
    { path: '/profile', label: 'Profile', icon: FiUser },
  ];

  const mentorLinks = [
    { path: '/mentor/dashboard', label: 'Dashboard', icon: FiHome },
    { path: '/messages', label: 'Messages', icon: FiMessageSquare },
    { path: '/profile', label: 'Profile', icon: FiUser },
  ];
  const adminLinks = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: FiHome },
    { path: '/messages', label: 'Messages', icon: FiMessageSquare },
    { path: '/profile', label: 'Profile', icon: FiUser },];


  let links = [];
  if (user?.role === 'student') links = studentLinks;
  else if (user?.role === 'employer') links = employerLinks;
  else if (user?.role === 'mentor') links = mentorLinks;
  else if (user?.role === 'admin') links = adminLinks;

  return (
    <>
      {/* 1. Mobile Toggle Button - Floating outside the sidebar */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 lg:hidden p-2 bg-gray-100 dark:bg-gray-700 dark:text-white rounded-lg shadow-lg"
      >
        {!isOpen ?  <FiMenu className="w-6 h-6" /> : <div className='hidden'/> }

      </button>

      {/* 2. Overlay for mobile - Closes sidebar when clicking outside */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* 3. The Sidebar Container */}
      <aside
        className={`
          fixed top-0 left-0 z-40 h-screen w-64 
          transition-transform duration-300 ease-in-out
          bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800
          ${isOpen ? 'translate-x-0' : '-translate-x-full'} 
          lg:translate-x-0 lg:static
        `}
      >
        <div className="flex flex-col h-full">
          {/* Header/Logo */}
          <div className='flex justify-between p-6'>
            <div className="">
              <h1 className="text-2xl font-bold dark:text-white text-gray-900">JobConnect</h1>
              <p className="text-sm text-gray-400 mt-1">Career development portal</p>
            </div>
            <div>
              <button
              onClick={() => setIsOpen(!isOpen)}
              className="lg:hidden p-2 bg-gray-900 text-white rounded-lg shadow-lg"
            >
              {isOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="hidden" />}
            </button>
            </div>

          </div>

          {/* Navigation Links */}
          <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
            <p className="text-xs font-bold dark:text-gray-400 text-gray-500 uppercase px-3 mb-2">
              Main Menu
            </p>
            {links.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsOpen(false)} // Close sidebar on click (mobile)
                className={`flex items-center gap-3 px-3 py-3 rounded-lg transition-colors ${location.pathname === link.path
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
              >
                <link.icon className="w-5 h-5" />
                <span className="font-medium">{link.label}</span>
              </Link>
            ))}
          </nav>

          {/* User Profile & Logout */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate dark:text-white text-gray-900">
                  {user?.name || 'User'}
                </p>
                <p className="text-xs text-gray-400 truncate capitalize">
                  {user?.role || 'Guest'}
                </p>
              </div>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 w-full px-3 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              <FiLogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}