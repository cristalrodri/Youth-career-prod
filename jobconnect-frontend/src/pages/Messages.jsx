import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { initSocket, getSocket } from '../services/socket';
import { showToast } from '../utils/toast';
import { FiSend, FiPaperclip, FiVideo } from 'react-icons/fi';
import { format } from 'date-fns';

export default function Messages() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [meetingLink, setMeetingLink] = useState('');
  const [showMeetingLinkInput, setShowMeetingLinkInput] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchConversations();

    // Setup socket listeners
    const socket = initSocket(user._id);

    socket.on('new_message', (data) => {
      if (selectedConversation && data.sessionId === selectedConversation._id) {
        setMessages(prev => [...prev, data.message]);
      }
      fetchConversations(); // Update conversation list
    });

    socket.on('meeting_link_updated', (data) => {
      if (selectedConversation && data.sessionId === selectedConversation._id) {
        setSelectedConversation(prev => ({
          ...prev,
          meetingLink: data.meetingLink
        }));
        showToast.info('Meeting link has been updated');
      }
    });

    return () => {
      socket.off('new_message');
      socket.off('meeting_link_updated');
    };
  }, [user._id, selectedConversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchConversations = async () => {
    try {
      const { data } = await axios.get('/api/messages/conversations');
      setConversations(data);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const selectConversation = async (conversation) => {
    setSelectedConversation(conversation);
    setMeetingLink(conversation.meetingLink || '');

    try {
      const { data } = await axios.get(`/api/messages/session/${conversation._id}`);
      setMessages(data);
    } catch (error) {
      console.error('Error fetching messages:', error);
      showToast.error('Failed to load messages');
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();

    if (!newMessage.trim() || !selectedConversation) return;

    setSending(true);
    try {
      const { data } = await axios.post(
        `/api/messages/session/${selectedConversation._id}`,
        { content: newMessage }
      );

      setMessages(prev => [...prev, data]);
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      showToast.error('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const updateMeetingLink = async () => {
    if (!meetingLink.trim()) {
      showToast.warning('Please enter a meeting link');
      return;
    }

    try {
      await axios.put(`/api/messages/session/${selectedConversation._id}/meeting-link`, {
        meetingLink
      });

      setSelectedConversation(prev => ({
        ...prev,
        meetingLink
      }));

      setShowMeetingLinkInput(false);
      showToast.success('Meeting link updated');
    } catch (error) {
      console.error('Error updating meeting link:', error);
      showToast.error('Failed to update meeting link');
    }
  };

  const getOtherParticipant = (conversation) => {
    return conversation.mentor._id === user._id
      ? conversation.student
      : conversation.mentor;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  // ... (Keep all your imports and logic the same until the return statement)

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col md:flex-row gap-0 md:gap-6 overflow-hidden">

      {/* 1. Conversations List */}
      {/* Hidden on mobile if a conversation is selected */}
      <div className={`
        ${selectedConversation ? 'hidden' : 'flex'} 
        md:flex w-full md:w-80 card flex-col h-full
      `}>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 px-2">
          Messages
        </h2>

        <div className="flex-1 overflow-y-auto space-y-2 pr-2">
          {conversations.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No conversations yet</p>
          ) : (
            conversations.map(conv => {
              const other = getOtherParticipant(conv);
              return (
                <div
                  key={conv._id}
                  onClick={() => selectConversation(conv)}
                  className={`p-3 cursor-pointer transition-colors ${selectedConversation?._id === conv._id
                    ? 'bg-primary-100 dark:bg-primary-900'
                    : 'hover:bg-gray-100 dark:hover:bg-gray-700 border-b'
                    }`}
                >

                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-9 min-h-9 border rounded-full bg-primary-600 flex items-center justify-center text-xl font-bold text-white flex-shrink-0">
                    {other.name.charAt(0).toUpperCase()}
                  </div>
                    <div className="flex-1 min-w-0">
                      <div className='flex'>

                        <p className="font-medium text-gray-900 dark:text-white truncate">
                          {other.name}
                        </p>
                      </div>

                      <p className="text-xs text-gray-500 truncate">
                        {conv.topic}
                      </p>
                      {conv.lastMessage && (
                        <p className="text-xs text-gray-400 truncate mt-1 italic">
                          {conv.lastMessage.content}
                        </p>
                      )}
                    </div>
                    {conv.unreadCount > 0 && (
                      <span className="ml-2 px-2 py-0.5 bg-primary-600 text-white text-[10px] rounded-full">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 2. Chat Area */}
      {/* Hidden on mobile if NO conversation is selected */}
      <div className={`
        ${!selectedConversation ? 'hidden' : 'flex'} 
        md:flex flex-1 card flex-col h-full
      `}>
        {!selectedConversation ? (
          <div className="flex-1 flex items-center justify-center text-gray-500 italic">
            Select a conversation to start messaging
          </div>
        ) : (
          <>
            {/* Chat Header */}
            <div className="pb-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                {/* Back Button - Mobile Only */}
                <button
                  onClick={() => setSelectedConversation(null)}
                  className="md:hidden p-2 -ml-2 text-gray-600 dark:text-gray-400"
                >
                  ← Back
                </button>

                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                    {getOtherParticipant(selectedConversation).name}
                  </h3>
                  <p className="text-xs text-gray-500 truncate">
                    {selectedConversation.topic}
                  </p>
                </div>

                {/* Video Button - Adjusted for mobile scale */}
                <div className="flex-shrink-0">
                  {(user.role === 'mentor' || (user.role === 'student' && selectedConversation.meetingLink)) && (
                    <button
                      onClick={() => user.role === 'mentor' && !selectedConversation.meetingLink ? setShowMeetingLinkInput(true) : window.open(selectedConversation.meetingLink)}
                      className="p-2 bg-primary-600 text-white rounded-full md:rounded-lg md:px-4 md:py-2 md:flex md:items-center md:gap-2 text-sm"
                    >
                      <FiVideo /> <span className="hidden md:inline">Meeting</span>
                    </button>
                  )}
                </div>
              </div>

              {showMeetingLinkInput && (
                <div className="mt-3 flex flex-col sm:flex-row gap-2">
                  <input
                    type="url"
                    value={meetingLink}
                    onChange={(e) => setMeetingLink(e.target.value)}
                    placeholder="Meeting URL"
                    className="input flex-1 text-sm"
                  />
                  <div className="flex gap-2 justify-end">
                    <button onClick={updateMeetingLink} className="btn-primary text-xs">Save</button>
                    <button onClick={() => setShowMeetingLinkInput(false)} className="btn-secondary text-xs">Cancel</button>
                  </div>
                </div>
              )}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto py-4 space-y-4 px-1">
              {messages.map((msg) => {
                const isOwn = msg.sender._id === user._id;
                return (
                  <div key={msg._id} className={`flex ${isOwn ? 'flex-row-reverse gap-2' : 'justify-start gap-2'}`}>

                    <div className={`flex min-w-9 border max-h-9 rounded-full text-white font-bold items-center justify-center ${isOwn
                      ? 'bg-primary-600'
                      : 'bg-gray-100 dark:bg-gray-600 text-black dark:text-white'
                      }`}
                    >
                      {`${isOwn ? 'you' : getOtherParticipant(selectedConversation).name.charAt(0).toUpperCase()}`}
                    </div>

                    <div className={`max-w-[55%] md:max-w-md px-4 py-2 rounded-2xl ${isOwn
                      ? 'bg-primary-600 text-white rounded-tr-none'
                      : 'bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-white rounded-tl-none'
                      }`}
                    >
                      <p className="text-sm leading-relaxed">{msg.content}</p>
                      <p className={`text-[10px] mt-1 text-right ${isOwn ? 'text-primary-200' : 'dark:text-gray-200 text-gray-500'}`}>
                        {format(new Date(msg.createdAt), 'p')}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <form onSubmit={sendMessage} className="pt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Message..."
                  className="input flex-1 rounded-full px-4"
                  disabled={sending}
                />
                <button
                  type="submit"
                  disabled={sending || !newMessage.trim()}
                  className="bg-primary-600 text-white p-3 rounded-full hover:bg-primary-700 disabled:opacity-50 transition-colors"
                >
                  <FiSend />
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}