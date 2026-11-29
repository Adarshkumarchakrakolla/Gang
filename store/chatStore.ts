import { create } from 'zustand';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

export interface ChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderAlias: string;
  senderAvatarEmoji: string;
  content: string;
  timestamp: string;
  isCurrentUser: boolean;
  status?: 'sending' | 'sent' | 'delivered';
}

export interface ChatParticipant {
  id: string;
  alias: string;
  role: 'creator' | 'member' | 'candidate';
  avatarEmoji: string;
  isOnline: boolean;
}

interface ChatState {
  messagesByRoom: Record<string, ChatMessage[]>;
  participantsByRoom: Record<string, ChatParticipant[]>;
  isLoading: boolean;
  activeRoomId: string | null;

  // Actions
  initializeRoom: (roomId: string, currentUserId?: string) => Promise<void>;
  sendMessage: (roomId: string, content: string, currentUserId?: string, userAlias?: string) => Promise<ChatMessage>;
  quickReply: (roomId: string, quickText: string, currentUserId?: string, userAlias?: string) => Promise<ChatMessage>;
  subscribeToRoom: (roomId: string) => () => void;
}

const DEFAULT_PARTICIPANTS: Record<string, ChatParticipant[]> = {
  default: [
    { id: 'u_creator', alias: 'User_C01 (Creator)', role: 'creator', avatarEmoji: '👑', isOnline: true },
    { id: 'u_m7', alias: 'User_M7', role: 'member', avatarEmoji: '🦊', isOnline: true },
    { id: 'u_a3', alias: 'User_A3', role: 'member', avatarEmoji: '🐼', isOnline: true },
    { id: 'u_k9', alias: 'User_K9', role: 'member', avatarEmoji: '⚡', isOnline: false },
    { id: 'u_me', alias: 'You (Applicant)', role: 'candidate', avatarEmoji: '🎭', isOnline: true },
  ],
};

const DEFAULT_MESSAGES: Record<string, ChatMessage[]> = {
  default: [
    {
      id: 'msg-1',
      roomId: 'default',
      senderId: 'u_creator',
      senderAlias: 'User_C01 (Creator)',
      senderAvatarEmoji: '👑',
      content: 'Hey everyone! Welcome to the anonymous vibe check room for Midnight Coders! 🚀',
      timestamp: '10:30 AM',
      isCurrentUser: false,
      status: 'delivered',
    },
    {
      id: 'msg-2',
      roomId: 'default',
      senderId: 'u_m7',
      senderAlias: 'User_M7',
      senderAvatarEmoji: '🦊',
      content: 'Super excited to meet our shortlisted candidates! Loved your answers on the questionnaire.',
      timestamp: '10:32 AM',
      isCurrentUser: false,
      status: 'delivered',
    },
    {
      id: 'msg-3',
      roomId: 'default',
      senderId: 'u_a3',
      senderAlias: 'User_A3',
      senderAvatarEmoji: '🐼',
      content: 'Same here! Who is up for hackathons and late night chai at RGUKT cafeteria? ☕',
      timestamp: '10:35 AM',
      isCurrentUser: false,
      status: 'delivered',
    },
    {
      id: 'msg-4',
      roomId: 'default',
      senderId: 'u_k9',
      senderAlias: 'User_K9',
      senderAvatarEmoji: '⚡',
      content: 'Chai is mandatory haha. Remember real identities reveal after mutual approval!',
      timestamp: '10:38 AM',
      isCurrentUser: false,
      status: 'delivered',
    },
  ],
};

// Anti-harassment & contact leak detection filter
const sanitizeAndMaskContent = (text: string): { cleanText: string; hasLeak: boolean } => {
  // Regex to detect 10-digit phone numbers (including spaced / hyphenated)
  const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;
  const spacedPhoneRegex = /(?:\+?91[\s.-]?)?(?:[6-9][\s.-]?\d[\s.-]?\d[\s.-]?\d[\s.-]?\d[\s.-]?\d[\s.-]?\d[\s.-]?\d[\s.-]?\d[\s.-]?\d)/g;
  // Regex to detect standard and obfuscated emails (e.g. name [at] domain [dot] com)
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  const obfuscatedEmailRegex = /[a-zA-Z0-9._%+-]+(?:\s*\[at\]\s*|\s*\(at\)\s*)[a-zA-Z0-9.-]+(?:\s*\[dot\]\s*|\s*\(dot\)\s*)[a-zA-Z]{2,}/gi;

  let hasLeak = false;
  let cleanText = text;

  if (spacedPhoneRegex.test(cleanText)) {
    hasLeak = true;
    cleanText = cleanText.replace(spacedPhoneRegex, '[🔒 Phone hidden until identity reveal]');
  } else if (phoneRegex.test(cleanText)) {
    hasLeak = true;
    cleanText = cleanText.replace(phoneRegex, '[🔒 Phone hidden until identity reveal]');
  }

  if (emailRegex.test(cleanText)) {
    hasLeak = true;
    cleanText = cleanText.replace(emailRegex, '[🔒 Email hidden until identity reveal]');
  }

  if (obfuscatedEmailRegex.test(cleanText)) {
    hasLeak = true;
    cleanText = cleanText.replace(obfuscatedEmailRegex, '[🔒 Email hidden until identity reveal]');
  }

  return { cleanText, hasLeak };
};

export const useChatStore = create<ChatState>((set, get) => ({
  messagesByRoom: {},
  participantsByRoom: {},
  isLoading: false,
  activeRoomId: null,

  initializeRoom: async (roomId: string, currentUserId = 'u_me') => {
    set({ isLoading: true, activeRoomId: roomId });

    // Check if we have Supabase real-time messages
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('room_id', roomId)
        .order('created_at', { ascending: true });

      if (data && data.length > 0 && !error) {
        const loadedMessages: ChatMessage[] = data.map((d: any) => ({
          id: d.id,
          roomId: d.room_id,
          senderId: d.sender_id,
          senderAlias: d.sender_alias || 'Anonymous',
          senderAvatarEmoji: d.sender_avatar_emoji || '👤',
          content: d.content,
          timestamp: new Date(d.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isCurrentUser: d.sender_id === currentUserId,
          status: 'delivered',
        }));

        set((state) => ({
          messagesByRoom: {
            ...state.messagesByRoom,
            [roomId]: loadedMessages,
          },
          participantsByRoom: {
            ...state.participantsByRoom,
            [roomId]: DEFAULT_PARTICIPANTS[roomId] || DEFAULT_PARTICIPANTS.default,
          },
          isLoading: false,
        }));
        return;
      }
    } catch {
      // Fallback to local default messages if Supabase room table not populated yet
    }

    // Default seeded room messages
    set((state) => {
      const existing = state.messagesByRoom[roomId];
      return {
        messagesByRoom: {
          ...state.messagesByRoom,
          [roomId]: existing || DEFAULT_MESSAGES[roomId] || DEFAULT_MESSAGES.default,
        },
        participantsByRoom: {
          ...state.participantsByRoom,
          [roomId]: DEFAULT_PARTICIPANTS[roomId] || DEFAULT_PARTICIPANTS.default,
        },
        isLoading: false,
      };
    });
  },

  sendMessage: async (roomId: string, content: string, currentUserId = 'u_me', userAlias = 'You (Applicant)') => {
    const trimmed = content.trim();
    if (!trimmed) throw new Error('Message cannot be empty');

    const { cleanText } = sanitizeAndMaskContent(trimmed);

    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newMessage: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      roomId,
      senderId: currentUserId,
      senderAlias: userAlias,
      senderAvatarEmoji: '🎭',
      content: cleanText,
      timestamp: timeString,
      isCurrentUser: true,
      status: 'sent',
    };

    // Optimistically update local state
    set((state) => {
      const currentList = state.messagesByRoom[roomId] || [];
      return {
        messagesByRoom: {
          ...state.messagesByRoom,
          [roomId]: [...currentList, newMessage],
        },
      };
    });

    // Post to live Supabase if connected with valid UUIDs
    const isLiveUuidRoom = /^[0-9a-fA-F-]{36}$/.test(roomId);
    const isLiveUuidSender = /^[0-9a-fA-F-]{36}$/.test(currentUserId);

    if (isSupabaseConfigured() && isLiveUuidRoom && isLiveUuidSender) {
      try {
        const { data: insertedMsg, error: insertError } = await supabase
          .from('chat_messages')
          .insert({
            room_id: roomId,
            sender_id: currentUserId,
            sender_alias: userAlias,
            sender_avatar_emoji: '🎭',
            content: cleanText,
          })
          .select()
          .single();

        if (insertedMsg) {
          newMessage.id = insertedMsg.id;
        } else if (insertError) {
          console.warn('Live chat message post error:', insertError.message);
        }
      } catch (err) {
        console.warn('Unexpected error posting chat message to Supabase:', err);
      }
    } else {
      // Simulated responsive reply if in local demo mode
      setTimeout(() => {
      const replies = [
        'Awesome response! Looking forward to meeting everyone in real!',
        'Totally agree with that! 💯',
        'Haha spot on! The mutual approval is going to be unanimous!',
        'Good vibe, glad you applied! Let us head to mutual approval next.',
      ];
      const randomReply = replies[Math.floor(Math.random() * replies.length)];
      const botMessage: ChatMessage = {
        id: `bot-${Date.now()}`,
        roomId,
        senderId: 'u_m7',
        senderAlias: 'User_M7',
        senderAvatarEmoji: '🦊',
        content: randomReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isCurrentUser: false,
        status: 'delivered',
      };

      set((state) => {
        const list = state.messagesByRoom[roomId] || [];
        return {
          messagesByRoom: {
            ...state.messagesByRoom,
            [roomId]: [...list, botMessage],
          },
        };
      });
    }, 1500);
    }

    return newMessage;
  },

  quickReply: async (roomId: string, quickText: string, currentUserId?: string, userAlias?: string) => {
    return get().sendMessage(roomId, quickText, currentUserId, userAlias);
  },

  subscribeToRoom: (roomId: string) => {
    try {
      const channel = supabase
        .channel(`room:${roomId}`)
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'chat_messages', filter: `room_id=eq.${roomId}` },
          (payload) => {
            const incoming = payload.new as any;
            if (incoming) {
              set((state) => {
                const list = state.messagesByRoom[roomId] || [];
                if (list.some((m) => m.id === incoming.id)) return state;
                const newMsg: ChatMessage = {
                  id: incoming.id,
                  roomId: incoming.room_id,
                  senderId: incoming.sender_id,
                  senderAlias: incoming.sender_alias || 'Anonymous',
                  senderAvatarEmoji: incoming.sender_avatar_emoji || '👤',
                  content: incoming.content,
                  timestamp: new Date(incoming.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                  isCurrentUser: false,
                  status: 'delivered',
                };
                return {
                  messagesByRoom: {
                    ...state.messagesByRoom,
                    [roomId]: [...list, newMsg],
                  },
                };
              });
            }
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } catch {
      return () => {};
    }
  },
}));
