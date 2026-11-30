import { create } from 'zustand';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useAuthStore } from './authStore';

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

// Anti-harassment & contact leak detection filter
export const sanitizeAndMaskContent = (text: string): { cleanText: string; hasLeak: boolean } => {
  // Regex to detect standard and spaced Indian phone numbers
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

  initializeRoom: async (roomId: string, currentUserId?: string) => {
    set({ isLoading: true, activeRoomId: roomId });

    const activeUser = currentUserId || useAuthStore.getState().user?.id || '';

    if (!isSupabaseConfigured() || !roomId) {
      set((state) => ({
        messagesByRoom: { ...state.messagesByRoom, [roomId]: [] },
        participantsByRoom: { ...state.participantsByRoom, [roomId]: [] },
        isLoading: false,
      }));
      return;
    }

    try {
      // 1. Resolve the actual anonymous room id (query by room_id or by gang_id)
      let targetRoomId = roomId;
      const { data: roomRecord } = await supabase
        .from('anonymous_chat_rooms')
        .select('id, gang_id, name, status')
        .or(`id.eq.${roomId},gang_id.eq.${roomId}`)
        .maybeSingle();

      if (roomRecord?.id) {
        targetRoomId = roomRecord.id;
      }

      // 2. Fetch real messages from database
      const { data: messagesData, error: messagesError } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('room_id', targetRoomId)
        .order('created_at', { ascending: true });

      const loadedMessages: ChatMessage[] = (!messagesError && messagesData)
        ? messagesData.map((d: any) => ({
            id: d.id,
            roomId,
            senderId: d.sender_id,
            senderAlias: d.sender_alias || 'Anonymous Gang Mate',
            senderAvatarEmoji: d.sender_avatar_emoji || '🎭',
            content: d.content,
            timestamp: new Date(d.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isCurrentUser: Boolean(activeUser && d.sender_id === activeUser),
            status: 'delivered',
          }))
        : [];

      // 3. Fetch real room members from database
      const { data: membersData } = await supabase
        .from('anonymous_room_members')
        .select('*')
        .eq('room_id', targetRoomId);

      let loadedParticipants: ChatParticipant[] = [];
      if (membersData && membersData.length > 0) {
        loadedParticipants = membersData.map((m: any) => ({
          id: m.user_id,
          alias: m.alias || 'Anonymous',
          role: m.role?.toLowerCase() as any || 'member',
          avatarEmoji: m.role === 'CREATOR' ? '👑' : '🎭',
          isOnline: true,
        }));
      }

      set((state) => ({
        messagesByRoom: {
          ...state.messagesByRoom,
          [roomId]: loadedMessages,
        },
        participantsByRoom: {
          ...state.participantsByRoom,
          [roomId]: loadedParticipants,
        },
        isLoading: false,
      }));
    } catch {
      set((state) => ({
        messagesByRoom: { ...state.messagesByRoom, [roomId]: [] },
        participantsByRoom: { ...state.participantsByRoom, [roomId]: [] },
        isLoading: false,
      }));
    }
  },

  sendMessage: async (roomId: string, content: string, currentUserId?: string, userAlias?: string) => {
    const trimmed = content.trim();
    if (!trimmed) throw new Error('Message cannot be empty');

    const authUser = useAuthStore.getState().user;
    const activeUserId = currentUserId || authUser?.id;
    if (!activeUserId) {
      throw new Error('You must be authenticated to send messages.');
    }

    const { cleanText } = sanitizeAndMaskContent(trimmed);
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const localMessage: ChatMessage = {
      id: `local-${Date.now()}`,
      roomId,
      senderId: activeUserId,
      senderAlias: userAlias || 'You (Anonymous)',
      senderAvatarEmoji: '🎭',
      content: cleanText,
      timestamp: timeString,
      isCurrentUser: true,
      status: 'sending',
    };

    // Optimistically show message
    set((state) => {
      const roomMsgs = state.messagesByRoom[roomId] || [];
      return {
        messagesByRoom: {
          ...state.messagesByRoom,
          [roomId]: [...roomMsgs, localMessage],
        },
      };
    });

    if (!isSupabaseConfigured()) {
      return localMessage;
    }

    try {
      // Resolve room id from gang_id or room_id
      let targetRoomId = roomId;
      const { data: roomRecord } = await supabase
        .from('anonymous_chat_rooms')
        .select('id')
        .or(`id.eq.${roomId},gang_id.eq.${roomId}`)
        .maybeSingle();

      if (roomRecord?.id) {
        targetRoomId = roomRecord.id;
      }

      const { data, error } = await supabase
        .from('chat_messages')
        .insert({
          room_id: targetRoomId,
          sender_id: activeUserId,
          sender_alias: userAlias || 'Anonymous Gang Mate',
          sender_avatar_emoji: '🎭',
          content: cleanText,
        })
        .select()
        .single();

      if (error || !data) {
        throw new Error(error?.message || 'Failed to persist message');
      }

      const confirmedMessage: ChatMessage = {
        id: data.id,
        roomId,
        senderId: data.sender_id,
        senderAlias: data.sender_alias,
        senderAvatarEmoji: data.sender_avatar_emoji,
        content: data.content,
        timestamp: new Date(data.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isCurrentUser: true,
        status: 'sent',
      };

      // Replace optimistic message with confirmed database record
      set((state) => {
        const roomMsgs = (state.messagesByRoom[roomId] || []).map((m) =>
          m.id === localMessage.id ? confirmedMessage : m
        );
        return {
          messagesByRoom: {
            ...state.messagesByRoom,
            [roomId]: roomMsgs,
          },
        };
      });

      return confirmedMessage;
    } catch (err: any) {
      // Mark as error / remove on failure
      set((state) => {
        const roomMsgs = (state.messagesByRoom[roomId] || []).filter((m) => m.id !== localMessage.id);
        return {
          messagesByRoom: {
            ...state.messagesByRoom,
            [roomId]: roomMsgs,
          },
        };
      });
      throw err;
    }
  },

  quickReply: async (roomId: string, quickText: string, currentUserId?: string, userAlias?: string) => {
    return get().sendMessage(roomId, quickText, currentUserId, userAlias);
  },

  subscribeToRoom: (roomId: string) => {
    if (!isSupabaseConfigured() || !roomId) {
      return () => {};
    }

    const currentUserId = useAuthStore.getState().user?.id;

    // Create real-time channel
    const channel = supabase
      .channel(`room_${roomId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
        },
        (payload: any) => {
          const newRow = payload.new;
          if (!newRow) return;

          // Check if message belongs to this room or gang
          set((state) => {
            const currentMsgs = state.messagesByRoom[roomId] || [];
            // Prevent duplicate message if already added locally
            if (currentMsgs.some((m) => m.id === newRow.id)) {
              return state;
            }

            const incomingMessage: ChatMessage = {
              id: newRow.id,
              roomId,
              senderId: newRow.sender_id,
              senderAlias: newRow.sender_alias || 'Anonymous',
              senderAvatarEmoji: newRow.sender_avatar_emoji || '🎭',
              content: newRow.content,
              timestamp: new Date(newRow.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              isCurrentUser: Boolean(currentUserId && newRow.sender_id === currentUserId),
              status: 'delivered',
            };

            return {
              messagesByRoom: {
                ...state.messagesByRoom,
                [roomId]: [...currentMsgs, incomingMessage],
              },
            };
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },
}));
