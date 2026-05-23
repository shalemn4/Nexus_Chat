
export enum UserStatus {
  ONLINE = 'online',
  OFFLINE = 'offline',
  AWAY = 'away'
}

export interface User {
  id: string;
  username: string;
  avatar: string;
  status: UserStatus;
  isGuest: boolean;
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  content: string;
  timestamp: number;
  roomId: string;
  type: 'text' | 'file' | 'image' | 'system';
  fileUrl?: string;
  fileName?: string;
  fileSize?: string;
}

export interface Room {
  id: string;
  name: string;
  description: string;
  icon: string;
  lastMessage?: string;
  unreadCount?: number;
}

export interface TypingIndicator {
  username: string;
  roomId: string;
}
