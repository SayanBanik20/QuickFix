import type { ScrollViewInstance } from 'react-native';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { workers } from '@/data/workers';
import {
  getMessages,
  sendMessage,
  Message,
} from '@/utils/messagesStorage';

import {
  getBookings,
  Booking,
} from '@/utils/bookingsStorage';

export default function ChatScreen() {
  const router = useRouter();

  const { bookingId } = useLocalSearchParams<{
    bookingId: string;
  }>();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const scrollRef = useRef<ScrollViewInstance | null>(null);

  useEffect(() => {
    loadChat();
  }, [bookingId]);

  const loadChat = async () => {
    try {
      setLoading(true);

      const allBookings = await getBookings();

      const currentBooking = allBookings.find(
        (item) => item.id === bookingId
      );

      if (!currentBooking) {
        Alert.alert('Booking not found');
        router.back();
        return;
      }

      setBooking(currentBooking);

      const bookingMessages = await getMessages(bookingId);
      setMessages(bookingMessages);
    } catch (error) {
      Alert.alert('Error', 'Unable to load this conversation.');
    } finally {
      setLoading(false);
    }
  };

  const canChat =
    booking?.status === 'Confirmed';

  const handleSendMessage = async () => {
    const trimmedMessage = messageText.trim();

    if (!trimmedMessage || !bookingId || !canChat || sending) {
      return;
    }

    try {
      setSending(true);

      await sendMessage(
        bookingId,
        'customer',
        trimmedMessage
      );

      setMessageText('');

      const updatedMessages = await getMessages(bookingId);
      setMessages(updatedMessages);

      setTimeout(() => {
        scrollRef.current?.scrollToEnd({
  animated: true,
});
      }, 100);
    } catch (error) {
      Alert.alert('Error', 'Message could not be sent.');
    } finally {
      setSending(false);
    }
  };

  const formatTime = (date: string) => {
    return new Date(date).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#247451" />
      </SafeAreaView>
    );
  }

  if (!booking) return null;
  const worker = workers.find(
  (item) => item.id === booking.workerId
);

const workerImage =
  worker?.image ?? 'https://i.pravatar.cc/150?img=12';
  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
  style={styles.keyboardContainer}
  behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
  keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}
>
        {/* Chat Header */}
        {/* Chat Header */}
<View style={styles.header}>
  <Pressable
    style={styles.backButton}
    onPress={() => router.back()}
  >
    <Text style={styles.backText}>‹</Text>
  </Pressable>

  <Image
    source={{ uri: workerImage }}
    style={styles.headerAvatar}
  />

  <View style={styles.headerInfo}>
    <Text style={styles.workerName}>
      {booking.workerName}
    </Text>

    <Text style={styles.serviceName}>
      {booking.service}
    </Text>
  </View>

  <View style={styles.bookingBadge}>
    <Text style={styles.bookingBadgeText}>
      Booking
    </Text>
  </View>
</View>

        {/* Booking Information */}
        <View style={styles.bookingInfo}>
          <Text style={styles.bookingInfoText}>
            Booking ID: {booking.id}
          </Text>
          <Text style={styles.bookingInfoText}>
            {booking.date} • {booking.time}
          </Text>
        </View>

        {/* Messages */}
        <ScrollView
  ref={scrollRef}
  style={styles.messagesArea}
  contentContainerStyle={styles.messagesContent}
  onContentSizeChange={() =>
    scrollRef.current?.scrollToEnd({ animated: true })
  }
>
          <View style={styles.securityNotice}>
            <Text style={styles.securityText}>
              🔒 Your conversation is private. Phone numbers
              are not shared.
            </Text>
          </View>

          {messages.length === 0 ? (
            <View style={styles.emptyMessages}>
              <Text style={styles.emptyTitle}>
                Start the conversation
              </Text>
              <Text style={styles.emptySubtitle}>
                You can discuss the work details with your worker here.
              </Text>
            </View>
          ) : (
            messages.map((message) => {
              const isCustomer =
                message.senderId === 'customer';

              return (
                <View
                  key={message.id}
                  style={[
                    styles.messageRow,
                    isCustomer
                      ? styles.customerRow
                      : styles.workerRow,
                  ]}
                >
                  <View
                    style={[
                      styles.messageBubble,
                      isCustomer
                        ? styles.customerBubble
                        : styles.workerBubble,
                    ]}
                  >
                    <Text
                      style={[
                        styles.messageText,
                        isCustomer
                          ? styles.customerMessageText
                          : styles.workerMessageText,
                      ]}
                    >
                      {message.text}
                    </Text>

                    <Text
                      style={[
                        styles.messageTime,
                        isCustomer
                          ? styles.customerMessageTime
                          : styles.workerMessageTime,
                      ]}
                    >
                      {formatTime(message.createdAt)}
                    </Text>
                  </View>
                </View>
              );
            })
          )}

          {!canChat && (
            <View style={styles.disabledNotice}>
              <Text style={styles.disabledTitle}>
                Chat unavailable
              </Text>
              <Text style={styles.disabledText}>
                {booking.status === 'Pending'
                  ? 'Chat will be available after the worker accepts your booking.'
                  : 'This booking is no longer active, so messaging is disabled.'}
              </Text>
            </View>
          )}
        </ScrollView>

        {/* Message Input */}
        {canChat ? (
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.messageInput}
              placeholder="Type a message..."
              placeholderTextColor="#999"
              value={messageText}
              onChangeText={setMessageText}
              multiline
              maxLength={1000}
            />

            <Pressable
              style={[
                styles.sendButton,
                (!messageText.trim() || sending) &&
                  styles.sendButtonDisabled,
              ]}
              onPress={handleSendMessage}
              disabled={!messageText.trim() || sending}
            >
              <Text style={styles.sendButtonText}>
                {sending ? '...' : '➤'}
              </Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.closedChatFooter}>
            <Text style={styles.closedChatText}>
              Messaging is currently unavailable
            </Text>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8F5',
  },
  keyboardContainer: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F8F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#247451',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  backButton: {
    width: 38,
    height: 38,
    justifyContent: 'center',
  },
  backText: {
    color: '#FFFFFF',
    fontSize: 34,
    lineHeight: 38,
  },
  headerInfo: {
    flex: 1,
    marginLeft: 10,
  },
  workerName: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  serviceName: {
    color: '#E1F0E8',
    fontSize: 12,
    marginTop: 3,
  },
  bookingBadge: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
  },
  bookingBadgeText: {
    color: '#247451',
    fontSize: 11,
    fontWeight: '700',
  },
  bookingInfo: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EAEAE5',
  },
  bookingInfoText: {
    color: '#666',
    fontSize: 12,
    marginBottom: 3,
  },
  messagesArea: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
    paddingBottom: 24,
  },
  securityNotice: {
    backgroundColor: '#E8F1EB',
    padding: 12,
    borderRadius: 10,
    marginBottom: 22,
  },
  securityText: {
    color: '#38654C',
    textAlign: 'center',
    fontSize: 12,
  },
  emptyMessages: {
    alignItems: 'center',
    marginTop: 100,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    color: '#333',
    fontSize: 17,
    fontWeight: '700',
  },
  emptySubtitle: {
    color: '#888',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  messageRow: {
    flexDirection: 'row',
    marginBottom: 14,
  },
  customerRow: {
    justifyContent: 'flex-end',
  },
  workerRow: {
    justifyContent: 'flex-start',
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 15,
  },
  customerBubble: {
    backgroundColor: '#247451',
    borderBottomRightRadius: 4,
  },
  workerBubble: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  customerMessageText: {
    color: '#FFFFFF',
  },
  workerMessageText: {
    color: '#333333',
  },
  messageTime: {
    fontSize: 10,
    marginTop: 5,
    textAlign: 'right',
  },
  customerMessageTime: {
    color: '#D8E9DE',
  },
  workerMessageTime: {
    color: '#999999',
  },
  disabledNotice: {
    backgroundColor: '#FFF2E5',
    padding: 15,
    borderRadius: 12,
    marginTop: 20,
  },
  disabledTitle: {
    color: '#A65E16',
    fontWeight: '700',
    textAlign: 'center',
  },
  disabledText: {
    color: '#8A6A49',
    textAlign: 'center',
    fontSize: 12,
    marginTop: 5,
    lineHeight: 18,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#EAEAE5',
  },
  messageInput: {
    flex: 1,
    backgroundColor: '#F2F3EF',
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxHeight: 100,
    fontSize: 14,
    color: '#333',
  },
  sendButton: {
    width: 44,
    height: 44,
    backgroundColor: '#247451',
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 20,
  },
  closedChatFooter: {
    padding: 18,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#EAEAE5',
  },
  closedChatText: {
    color: '#888',
    fontSize: 13,
  },
  headerAvatar: {
  width: 42,
  height: 42,
  borderRadius: 21,
  backgroundColor: '#E8F1EB',
},
});
