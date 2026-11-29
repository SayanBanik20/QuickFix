
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Message = {
  id: string;
  bookingId: string;
  senderId: 'customer' | 'worker';
  text: string;
  createdAt: string;
};

const MESSAGES_KEY = 'quickfix_messages';

export const getMessages = async (
  bookingId: string
): Promise<Message[]> => {
  try {
    const stored = await AsyncStorage.getItem(MESSAGES_KEY);

    if (!stored) return [];

    const allMessages: Message[] = JSON.parse(stored);

    return allMessages
      .filter((message) => message.bookingId === bookingId)
      .sort(
        (a, b) =>
          new Date(a.createdAt).getTime() -
          new Date(b.createdAt).getTime()
      );
  } catch (error) {
    console.error('Error loading messages:', error);
    return [];
  }
};

export const sendMessage = async (
  bookingId: string,
  senderId: 'customer' | 'worker',
  text: string
): Promise<void> => {
  try {
    const stored = await AsyncStorage.getItem(MESSAGES_KEY);

    const allMessages: Message[] = stored
      ? JSON.parse(stored)
      : [];

    const newMessage: Message = {
      id: Date.now().toString(),
      bookingId,
      senderId,
      text: text.trim(),
      createdAt: new Date().toISOString(),
    };

    allMessages.push(newMessage);

    await AsyncStorage.setItem(
      MESSAGES_KEY,
      JSON.stringify(allMessages)
    );
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
};
