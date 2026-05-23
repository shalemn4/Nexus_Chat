
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChatStore } from '../store';
import { gemini } from '../geminiService';
import { Message } from '../types';

const ChatRoom: React.FC = () => {
  const { currentRoom, currentUser, messages, addMessage, isTyping, setTyping } = useChatStore();
  const [inputValue, setInputValue] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showHeaderOptions, setShowHeaderOptions] = useState(false);
  const [fileTypeFilter, setFileTypeFilter] = useState('image/*,.pdf,.doc,.docx,.txt');
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const roomMessages = (currentRoom ? messages[currentRoom.id] : []) || [];
  const roomTyping = (currentRoom ? isTyping[currentRoom.id] : []) || [];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [roomMessages, roomTyping]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim() || !currentRoom || !currentUser) return;

    const messageContent = inputValue.trim();
    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: currentUser.id,
      senderName: currentUser.username,
      senderAvatar: currentUser.avatar,
      content: messageContent,
      timestamp: Date.now(),
      roomId: currentRoom.id,
      type: 'text',
    };

    addMessage(currentRoom.id, newMessage);
    setInputValue('');
    setTyping(currentRoom.id, currentUser.username, false);

    if (currentRoom.id === 'ai-lab') {
      setTyping(currentRoom.id, 'Gemini AI', true);
      const aiResponse = await gemini.generateResponse(messageContent);
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        senderId: 'gemini',
        senderName: 'Gemini AI',
        senderAvatar: 'https://www.gstatic.com/lamda/images/gemini_sparkle_v002_d473530393318e3d9199f.svg',
        content: aiResponse,
        timestamp: Date.now(),
        roomId: currentRoom.id,
        type: 'text',
      };
      addMessage(currentRoom.id, aiMessage);
      setTyping(currentRoom.id, 'Gemini AI', false);
    }
  };

  const openFilePicker = (type: 'photo' | 'document') => {
    setShowAttachMenu(false);
    if (type === 'photo') {
      setFileTypeFilter('image/*');
    } else {
      setFileTypeFilter('.pdf,.doc,.docx,.txt');
    }
    // We use a small timeout to ensure state update before click
    setTimeout(() => {
      fileInputRef.current?.click();
    }, 50);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentRoom || !currentUser) return;

    setIsUploading(true);
    setTimeout(() => {
      const isImage = file.type.startsWith('image/');
      const newMessage: Message = {
        id: Date.now().toString(),
        senderId: currentUser.id,
        senderName: currentUser.username,
        senderAvatar: currentUser.avatar,
        content: `Shared a ${isImage ? 'photo' : 'file'}: ${file.name}`,
        timestamp: Date.now(),
        roomId: currentRoom.id,
        type: isImage ? 'image' : 'file',
        fileUrl: URL.createObjectURL(file),
        fileName: file.name,
        fileSize: (file.size / 1024).toFixed(1) + ' KB',
      };
      addMessage(currentRoom.id, newMessage);
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }, 1200);
  };

  return (
    <div className="flex flex-col h-full bg-slate-950">
      {/* Room Header */}
      <header className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/80 backdrop-blur-md sticky top-0 z-20">
        <div className="flex items-center gap-4">
          <div className="text-3xl">{currentRoom?.icon}</div>
          <div>
            <h2 className="font-bold text-lg text-white">{currentRoom?.name}</h2>
            <p className="text-xs text-slate-500">{currentRoom?.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 relative">
          <button 
            onClick={() => setShowHeaderOptions(!showHeaderOptions)}
            className={`p-2 rounded-lg transition-colors ${showHeaderOptions ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
            </svg>
          </button>
          
          <AnimatePresence>
            {showHeaderOptions && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setShowHeaderOptions(false)}></div>
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute top-full right-0 mt-2 z-40 w-48 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden"
                >
                  <div className="p-2 space-y-1">
                    <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-800 text-sm text-slate-300 transition-colors">Room Info</button>
                    <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-800 text-sm text-slate-300 transition-colors">Notification Settings</button>
                    <div className="h-px bg-slate-800 my-1 mx-2"></div>
                    <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-rose-500/10 text-sm text-rose-400 transition-colors">Leave Channel</button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Message Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth"
      >
        <AnimatePresence initial={false}>
          {roomMessages.map((msg, index) => {
            const isMe = msg.senderId === currentUser?.id;
            const showAvatar = index === 0 || roomMessages[index - 1].senderId !== msg.senderId;

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={`flex gap-3 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}
              >
                {showAvatar ? (
                  <img src={msg.senderAvatar} className="w-8 h-8 rounded-lg object-cover flex-shrink-0 mt-1" alt="" />
                ) : (
                  <div className="w-8 flex-shrink-0" />
                )}
                
                <div className={`max-w-[70%] space-y-1 ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                  {showAvatar && (
                    <span className="text-xs font-semibold text-slate-500 px-1">
                      {isMe ? 'You' : msg.senderName} • {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  )}
                  
                  <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                    isMe ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-slate-800 text-slate-200 rounded-tl-none'
                  }`}>
                    {msg.type === 'image' && msg.fileUrl && (
                      <img src={msg.fileUrl} className="rounded-lg mb-2 max-w-full h-auto cursor-pointer hover:opacity-90 transition-opacity" alt="Shared" onClick={() => window.open(msg.fileUrl)} />
                    )}
                    {msg.type === 'file' && msg.fileUrl && (
                      <a href={msg.fileUrl} download={msg.fileName} className="flex items-center gap-3 p-2 bg-slate-900/50 rounded-lg hover:bg-slate-900 transition-colors mb-2">
                        <div className="w-10 h-10 rounded bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium truncate">{msg.fileName}</p>
                          <p className="text-[10px] text-slate-500">{msg.fileSize}</p>
                        </div>
                      </a>
                    )}
                    {msg.content}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {roomTyping.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 text-xs text-slate-500 px-1">
            <div className="flex gap-1">
              <span className="w-1 h-1 bg-indigo-500 rounded-full animate-bounce"></span>
              <span className="w-1 h-1 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-1 h-1 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.4s]"></span>
            </div>
            {roomTyping.join(', ')} is typing...
          </motion.div>
        )}
      </div>

      {/* Input Box */}
      <footer className="p-6 bg-slate-950">
        <form onSubmit={handleSend} className="max-w-4xl mx-auto relative">
          <div className="relative flex items-end gap-2 bg-slate-900/50 border border-slate-800 rounded-2xl p-2 transition-all focus-within:border-indigo-500/50 focus-within:ring-4 focus-within:ring-indigo-500/10">
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              onChange={handleFileChange} 
              accept={fileTypeFilter}
            />
            
            <div className="relative">
              <button 
                type="button"
                onClick={() => setShowAttachMenu(!showAttachMenu)}
                className={`p-3 rounded-xl transition-all ${showAttachMenu ? 'bg-slate-800 text-indigo-400' : 'text-slate-500 hover:text-indigo-400 hover:bg-slate-800'}`}
                disabled={isUploading}
              >
                {isUploading ? (
                  <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <svg className={`w-6 h-6 transition-transform duration-300 ${showAttachMenu ? 'rotate-45' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                )}
              </button>

              <AnimatePresence>
                {showAttachMenu && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setShowAttachMenu(false)}></div>
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.9 }}
                      className="absolute bottom-full left-0 mb-4 z-40 w-52 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-2"
                    >
                      <button 
                        type="button"
                        onClick={() => openFilePicker('photo')}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-800 transition-colors text-slate-200 text-sm"
                      >
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        </div>
                        Photo or Image
                      </button>
                      <button 
                        type="button"
                        onClick={() => openFilePicker('document')}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-800 transition-colors text-slate-200 text-sm"
                      >
                        <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                        </div>
                        Document File
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            <textarea
              rows={1}
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                if (currentUser && currentRoom) {
                  setTyping(currentRoom.id, currentUser.username, e.target.value.length > 0);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder={`Message in #${currentRoom?.name.toLowerCase()}`}
              className="flex-1 bg-transparent border-none py-3 px-2 text-sm focus:outline-none resize-none max-h-32 text-slate-200 placeholder-slate-600"
            />

            <button 
              type="submit"
              disabled={!inputValue.trim()}
              className={`p-3 rounded-xl transition-all ${inputValue.trim() ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-slate-700'}`}
            >
              <svg className="w-6 h-6 rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </form>
      </footer>
    </div>
  );
};

export default ChatRoom;
