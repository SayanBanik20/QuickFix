
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';

import { getBookings, Booking } from '@/utils/bookingsStorage';
import { getMessages, Message } from '@/utils/messagesStorage';
import { workers } from '@/data/workers';

type Conversation = {
  booking: Booking;
  workerImage: string;
  lastMessage?: Message;
};

export default function MessagesScreen() {
  const router = useRouter();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  const loadConversations = async () => {
    try {
      const bookings = await getBookings();

      // Show only bookings accepted by the worker.
      const activeBookings = bookings.filter(
        (booking) => booking.status === 'Confirmed'
      );

      const conversationList = await Promise.all(
        activeBookings.map(async (booking) => {
          const messages = await getMessages(booking.id);

          const worker = workers.find(
            (item) => item.id === booking.workerId
          );

          return {
            booking,
            workerImage:
              worker?.image ??
              'https://i.pravatar.cc/150?img=12',
            lastMessage: messages[messages.length - 1],
          };
        })
      );

      // Most recently messaged conversations first.
      conversationList.sort((a, b) => {
        const timeA = a.lastMessage?.createdAt ?? a.booking.createdAt;
        const timeB = b.lastMessage?.createdAt ?? b.booking.createdAt;

        return new Date(timeB).getTime() - new Date(timeA).getTime();
      });

      setConversations(conversationList);
    } catch (error) {
      console.error('Error loading conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadConversations();
    }, [])
  );

  const openChat = (bookingId: string) => {
    router.push({
      pathname: '/chat/[bookingId]',
      params: { bookingId },
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Messages</Text>
        <Text style={styles.subtitle}>
          Chat with workers assigned to your confirmed bookings.
        </Text>

        {loading ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color="#247451" />
          </View>
        ) : conversations.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>💬</Text>
            <Text style={styles.emptyTitle}>No active conversations</Text>
            <Text style={styles.emptyText}>
              Conversations will appear here after a worker accepts your booking.
            </Text>
          </View>
        ) : (
          conversations.map(({ booking, workerImage, lastMessage }) => (
            <Pressable
              key={booking.id}
              style={styles.conversationCard}
              onPress={() => openChat(booking.id)}
            >
              <Image
                source={{ uri: workerImage }}
                style={styles.avatar}
              />

              <View style={styles.conversationInfo}>
                <View style={styles.topRow}>
                  <Text style={styles.workerName} numberOfLines={1}>
                    {booking.workerName}
                  </Text>
                  <Text style={styles.time}>
                    {lastMessage
                      ? new Date(lastMessage.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : ''}
                  </Text>
                </View>

                <Text style={styles.service} numberOfLines={1}>
                  {booking.service} · Booking #{booking.id}
                </Text>

                <Text style={styles.lastMessage} numberOfLines={1}>
                  {lastMessage
                    ? `${lastMessage.senderId === 'customer' ? 'You: ' : ''}${lastMessage.text}`
                    : 'No messages yet. Start a conversation!'}
                </Text>
              </View>

              <Text style={styles.arrow}>›</Text>
            </Pressable>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F8F3',
  },
  content: {
    padding: 24,
    paddingBottom: 40,
  },
  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#245C42',
  },
  subtitle: {
    fontSize: 15,
    color: '#68766C',
    marginTop: 8,
    marginBottom: 24,
  },
  loading: {
    marginTop: 60,
    alignItems: 'center',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    marginTop: 12,
  },
  emptyEmoji: {
    fontSize: 42,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#245C42',
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#68766C',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 21,
  },
  conversationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#E8F1EB',
  },
  conversationInfo: {
    flex: 1,
    marginLeft: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  workerName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#245C42',
  },
  time: {
    fontSize: 11,
    color: '#8A948D',
    marginLeft: 8,
  },
  service: {
    fontSize: 12,
    color: '#8A948D',
    marginTop: 3,
  },
  lastMessage: {
    fontSize: 13,
    color: '#5E6A62',
    marginTop: 5,
  },
  arrow: {
    fontSize: 26,
    color: '#A0AAA2',
    marginLeft: 8,
  },
});
