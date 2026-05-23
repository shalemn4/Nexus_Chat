
import { create } from 'zustand';
import { User, Room, Message, UserStatus } from './types';

interface ChatState {
  currentUser: User | null;
  currentRoom: Room | null;
  rooms: Room[];
  messages: Record<string, Message[]>;
  onlineUsers: User[];
  isTyping: Record<string, string[]>; // roomId -> usernames[]
  
  setCurrentUser: (user: User | null) => void;
  setCurrentRoom: (room: Room) => void;
  addMessage: (roomId: string, message: Message) => void;
  setOnlineUsers: (users: User[]) => void;
  setTyping: (roomId: string, username: string, isTyping: boolean) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  currentUser: null,
  currentRoom: null,
  rooms: [
    { id: 'general', name: 'General', description: 'Main chat for everyone', icon: '🌐' },
    { id: 'coding', name: 'Coding', description: 'Tech talks and snippets', icon: '💻' },
    { id: 'random', name: 'Random', description: 'Anything goes', icon: '🎲' },
    { id: 'ai-lab', name: 'Gemini AI Lab', description: 'Chat with Gemini 3 Flash', icon: '✨' },
  ],
  messages: {},
  onlineUsers: [],
  isTyping: {},

  setCurrentUser: (user) => set({ currentUser: user }),
  setCurrentRoom: (room) => set({ currentRoom: room }),
  addMessage: (roomId, message) => set((state) => ({
    messages: {
      ...state.messages,
      [roomId]: [...(state.messages[roomId] || []), message]
    }
  })),
  setOnlineUsers: (users) => set({ onlineUsers: users }),
  setTyping: (roomId, username, isTyping) => set((state) => {
    const currentTyping = state.isTyping[roomId] || [];
    const newTyping = isTyping 
      ? Array.from(new Set([...currentTyping, username]))
      : currentTyping.filter(u => u !== username);
    return {
      isTyping: { ...state.isTyping, [roomId]: newTyping }
    };
  }),
}));
