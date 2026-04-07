import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiBell, FiMessageSquare, FiCheckCircle } from 'react-icons/fi';
import axios from 'axios';
import { initSocket } from '../services/socket';
import { useAuth } from '../context/AuthContext';
import { formatDistanceToNow } from 'date-fns';

export default function NotificationBell() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // --- State ---
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0); // Bell count
  const [messageCount, setMessageCount] = useState(0); // Message count (The one that works!)
  
  const [unreadMessages, setUnreadMessages] = useState([]); // Previews
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showMsgDropdown, setShowMsgDropdown] = useState(false);

  useEffect(() => {
    if (user) {
      fetchNotifications();
      fetchMessageCount(); // Use your working function
      
      const socket = initSocket(user._id);

      socket.on('notification', () => fetchNotifications());
      socket.on('new_message', () => {
        fetchMessageCount();
        fetchMessagePreviews(); // Try to get previews too
      });

      return () => {
        if (socket) {
          socket.off('notification');
          socket.off('new_message');
        }
      };
    }
  }, [user]);

  // 1. Working Message Count Logic
  const fetchMessageCount = async () => {
    try {
      const { data } = await axios.get('/api/messages/unread-count');
      setMessageCount(data.count);
    } catch (error) {
      console.error('Error fetching message count:', error);
    }
  };

  // 2. Fetch Previews (If this fails, the dropdown just shows "No previews")
  const fetchMessagePreviews = async () => {
    try {
      // We try to get the actual messages for the dropdown
      const { data } = await axios.get('/api/messages/conversations');
      // Filter conversations that have unreadCount > 0
      const unreadOnes = data.filter(c => c.unreadCount > 0);
      setUnreadMessages(unreadOnes);
    } catch (error) {
      console.log('Could not fetch previews, but count is still working.');
    }
  };

  // 3. Notification Logic
  const fetchNotifications = async () => {
    try {
      const { data } = await axios.get('/api/notifications?limit=5');
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const markAllNotifsRead = async () => {
    try {
      await axios.put('/api/notifications/read-all');
      fetchNotifications();
      setShowNotifDropdown(false);
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  // --- UI Handlers ---
  const toggleMsgDropdown = () => {
    setShowMsgDropdown(!showMsgDropdown);
    setShowNotifDropdown(false);
    if (!showMsgDropdown) fetchMessagePreviews(); // Refresh previews when opening
  };

  const toggleNotifDropdown = () => {
    setShowNotifDropdown(!showNotifDropdown);
    setShowMsgDropdown(false);
  };

  return (
    <div className="flex items-center gap-2">
      
      {/* ================= MESSAGE ICON & DROPDOWN ================= */}
      <div className="relative">
        <button
          onClick={toggleMsgDropdown}
          className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <FiMessageSquare className="w-5 h-5 text-gray-700 dark:text-gray-300" />
          {/* Using your working messageCount state */}
          {messageCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-blue-600 rounded-full text-[10px] text-white flex items-center justify-center font-bold ring-2 ring-white dark:ring-gray-900">
              {messageCount > 9 ? '9+' : messageCount}
            </span>
          )}
        </button>

        {showMsgDropdown && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setShowMsgDropdown(false)} />
            <div className="absolute right-0 mt-2 w-80 md:w-96 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 z-20 overflow-hidden">
              <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between bg-gray-50/50 dark:bg-gray-900/50">
                <h3 className="font-bold text-gray-900 dark:text-white">Messages</h3>
                <Link to="/messages" onClick={() => setShowMsgDropdown(false)} className="text-xs text-primary-600 font-semibold hover:underline">
                  Open Inbox
                </Link>
              </div>
              
              <div className="max-h-80 overflow-y-auto">
                {unreadMessages.length === 0 ? (
                  <div className="p-8 text-center text-gray-500 text-sm">
                    {messageCount > 0 ? 'Click "Open Inbox" to see messages' : 'No new messages'}
                  </div>
                ) : (
                  unreadMessages.map(conv => (
                    <div
                      key={conv._id}
                      onClick={() => { navigate('/messages'); setShowMsgDropdown(false); }}
                      className="p-4 border-b border-gray-50 dark:border-gray-700/50 hover:bg-blue-50 dark:hover:bg-blue-900/10 cursor-pointer flex gap-3"
                    >
                      <div className="w-10 h-10 rounded-full bg-primary-600 flex-shrink-0 flex items-center justify-center text-white font-bold">
                        {(conv.student?.name || 'U').charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                          New message in {conv.topic}
                        </p>
                        <p className="text-xs text-gray-500 truncate mt-1">
                          {conv.lastMessage?.content || 'Click to view message'}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {/* ================= NOTIFICATION BELL & DROPDOWN ================= */}
      <div className="relative">
        <button
          onClick={toggleNotifDropdown}
          className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <FiBell className="w-5 h-5 text-gray-700 dark:text-gray-300" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-red-600 rounded-full text-[10px] text-white flex items-center justify-center font-bold ring-2 ring-white dark:ring-gray-900">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        {showNotifDropdown && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setShowNotifDropdown(false)} />
            <div className="absolute right-0 mt-2 w-80 md:w-96 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 z-20 overflow-hidden">
              <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between bg-gray-50/50 dark:bg-gray-900/50">
                <h3 className="font-bold text-gray-900 dark:text-white">Notifications</h3>
                {unreadCount > 0 && (
                  <button onClick={markAllNotifsRead} className="text-xs text-primary-600 font-semibold flex items-center gap-1">
                    <FiCheckCircle /> Mark all read
                  </button>
                )}
              </div>
              
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-gray-500 text-sm">No new notifications</div>
                ) : (
                  notifications.map(notif => (
                    <div key={notif._id} className={`p-4 border-b border-gray-50 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/50 ${!notif.read ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''}`}>
                      <p className="font-bold text-sm text-gray-900 dark:text-white">{notif.title}</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{notif.message}</p>
                      <p className="text-[10px] text-gray-400 mt-2">
                        {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}