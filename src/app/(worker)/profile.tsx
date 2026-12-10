
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Pressable,
  TextInput,
  Modal,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as DocumentPicker from 'expo-document-picker';

import { QuickFixColors, Radius } from '@/constants/theme';
import LogoutButton from '@/components/LogoutButton';
import {
  getAuthUser,
  updateAuthUser,
  AuthUser,
} from '@/utils/authStorage';

type DocumentCategory = 'certificate' | 'identity';

type WorkerDocument = {
  id: string;
  name: string;
  uri: string;
  mimeType: string | null;
  size: number | null;
  category: DocumentCategory;
  uploadedAt: string;
};

const getDocumentStorageKey = (userId: string) =>
  `@quickfix_worker_documents_${userId}`;

export default function WorkerProfile() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [editVisible, setEditVisible] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState('');
  const [experience, setExperience] = useState('');
  const [address, setAddress] = useState('');

  const [documents, setDocuments] = useState<WorkerDocument[]>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);

      const currentUser = await getAuthUser();

      setUser(currentUser);

      if (currentUser) {
        setName(currentUser.name || '');
        setEmail(currentUser.email || '');
        setPhone(currentUser.phone || '');
        setCategory(currentUser.category || '');
        setExperience(currentUser.experience || '');
        setAddress(currentUser.address || '');

        const savedDocuments = await AsyncStorage.getItem(
          getDocumentStorageKey(currentUser.id)
        );

        setDocuments(
          savedDocuments ? JSON.parse(savedDocuments) : []
        );
      }
    } catch (error) {
      console.error('Failed to load worker profile:', error);
      Alert.alert('Error', 'Unable to load your profile.');
    } finally {
      setLoading(false);
    }
  };

  const initials = user?.name
    ? user.name
        .trim()
        .split(/\s+/)
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'W';

  const openEditProfile = () => {
    if (!user) return;

    setName(user.name || '');
    setEmail(user.email || '');
    setPhone(user.phone || '');
    setCategory(user.category || '');
    setExperience(user.experience || '');
    setAddress(user.address || '');

    setEditVisible(true);
  };

  const saveProfile = async () => {
    if (!user) return;

    if (
      !name.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !category.trim() ||
      !experience.trim() ||
      !address.trim()
    ) {
      Alert.alert('Missing information', 'Please fill in all profile fields.');
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
      return;
    }

    if (!/^\d{10}$/.test(phone.replace(/\D/g, '').slice(-10))) {
      Alert.alert('Invalid phone', 'Please enter a valid 10-digit phone number.');
      return;
    }

    if (
      !Number.isFinite(Number(experience)) ||
      Number(experience) < 0
    ) {
      Alert.alert('Invalid experience', 'Enter a valid number of years.');
      return;
    }

    try {
      setSaving(true);

      const updatedUser: AuthUser = {
        ...user,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        category: category.trim(),
        experience: experience.trim(),
        address: address.trim(),
      };

      await updateAuthUser(updatedUser);

      setUser(updatedUser);
      setEditVisible(false);

      Alert.alert('Success', 'Your profile has been updated.');
    } catch (error) {
      console.error('Profile update failed:', error);

      Alert.alert(
        'Update failed',
        error instanceof Error
          ? error.message
          : 'Could not update your profile.'
      );
    } finally {
      setSaving(false);
    }
  };

  const uploadDocument = async (documentCategory: DocumentCategory) => {
    if (!user) return;

    try {
      setUploading(true);

      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        multiple: false,
        copyToCacheDirectory: true,
      });

      if (result.canceled || !result.assets?.length) {
        return;
      }

      const selectedFile = result.assets[0];

      const newDocument: WorkerDocument = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: selectedFile.name,
        uri: selectedFile.uri,
        mimeType: selectedFile.mimeType || null,
        size: selectedFile.size || null,
        category: documentCategory,
        uploadedAt: new Date().toISOString(),
      };

      const updatedDocuments = [...documents, newDocument];

      await AsyncStorage.setItem(
        getDocumentStorageKey(user.id),
        JSON.stringify(updatedDocuments)
      );

      setDocuments(updatedDocuments);

      Alert.alert('Added successfully', 'Your document has been added to your profile.');
    } catch (error) {
      console.error('Document selection failed:', error);

      Alert.alert(
        'Upload failed',
        'Unable to add this document. Please try again.'
      );
    } finally {
      setUploading(false);
    }
  };

  const confirmDeleteDocument = (documentId: string) => {
    Alert.alert(
      'Remove document',
      'Are you sure you want to remove this document?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => deleteDocument(documentId),
        },
      ]
    );
  };

  const deleteDocument = async (documentId: string) => {
    if (!user) return;

    try {
      const updatedDocuments = documents.filter(
        (document) => document.id !== documentId
      );

      await AsyncStorage.setItem(
        getDocumentStorageKey(user.id),
        JSON.stringify(updatedDocuments)
      );

      setDocuments(updatedDocuments);
    } catch (error) {
      console.error('Failed to remove document:', error);
      Alert.alert('Error', 'Unable to remove this document.');
    }
  };

  const certificateDocuments = documents.filter(
    (document) => document.category === 'certificate'
  );

  const identityDocuments = documents.filter(
    (document) => document.category === 'identity'
  );

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString();
  };

  const formatFileSize = (size: number | null) => {
    if (!size) return '';

    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(1)} KB`;
    }

    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  };

  const renderDocumentList = (items: WorkerDocument[]) => {
    if (items.length === 0) {
      return (
        <View style={styles.noDocuments}>
          <Text style={styles.noDocumentsText}>
            No documents added yet.
          </Text>
        </View>
      );
    }

    return items.map((document) => (
      <View key={document.id} style={styles.uploadedDocument}>
        <View style={styles.fileIcon}>
          <Text style={styles.fileIconText}>
            {document.mimeType === 'application/pdf' ? 'PDF' : 'IMG'}
          </Text>
        </View>

        <View style={styles.documentInfo}>
          <Text style={styles.documentName} numberOfLines={2}>
            {document.name}
          </Text>

          <Text style={styles.documentDescription}>
            Added {formatDate(document.uploadedAt)}
            {document.size ? ` · ${formatFileSize(document.size)}` : ''}
          </Text>
        </View>

        <Pressable
          onPress={() => confirmDeleteDocument(document.id)}
          style={styles.removeButton}
        >
          <Text style={styles.removeButtonText}>Remove</Text>
        </Pressable>
      </View>
    ));
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color={QuickFixColors.primary}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Profile Header */}
        <View style={styles.hero}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>

          <Text style={styles.name}>
            {user?.name ?? 'Worker Name'}
          </Text>

          <Text style={styles.category}>
            {user?.category ?? 'Professional Worker'}
          </Text>

          <View style={styles.workerBadge}>
            <Text style={styles.workerBadgeText}>
              QuickFix Professional
            </Text>
          </View>

          <Pressable
            style={styles.editProfileButton}
            onPress={openEditProfile}
          >
            <Text style={styles.editProfileButtonText}>
              ✎  Edit Profile
            </Text>
          </Pressable>
        </View>

        {/* Verification Status */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Verification Status
          </Text>

          <View style={styles.statusBox}>
            <View style={styles.statusIcon}>
              <Text style={styles.statusIconText}>
                {user?.verificationStatus === 'approved' ? '✓' : '!'}
              </Text>
            </View>

            <View style={styles.statusContent}>
              <Text style={styles.statusTitle}>
                {user?.verificationStatus === 'approved'
                  ? 'Worker Verified'
                  : user?.verificationStatus === 'rejected'
                    ? 'Verification Rejected'
                    : 'Verification Pending'}
              </Text>

              <Text style={styles.statusSubtitle}>
                {user?.verificationStatus === 'approved'
                  ? 'Your account has been approved'
                  : user?.verificationStatus === 'rejected'
                    ? 'Please contact support'
                    : 'Your account is awaiting approval'}
              </Text>
            </View>
          </View>
        </View>

        {/* Skill Profile */}
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Skill Profile
            </Text>

            <Pressable onPress={openEditProfile}>
              <Text style={styles.editText}>Edit</Text>
            </Pressable>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.label}>Trade</Text>
            <Text style={styles.value}>
              {user?.category || 'Not added yet'}
            </Text>
          </View>

          <View style={styles.separator} />

          <View style={styles.detailRow}>
            <Text style={styles.label}>Experience</Text>
            <Text style={styles.value}>
              {user?.experience
                ? `${user.experience} years`
                : 'Not added yet'}
            </Text>
          </View>

          <View style={styles.separator} />

          <View style={styles.detailRow}>
            <Text style={styles.label}>Service Address</Text>
            <Text style={styles.value}>
              {user?.address || 'Not added yet'}
            </Text>
          </View>
        </View>

        {/* Cooperative Membership */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Cooperative Membership
          </Text>

          <View style={styles.membershipHeader}>
            <View style={styles.membershipIcon}>
              <Text style={styles.membershipIconText}>♙</Text>
            </View>

            <View style={styles.membershipInfo}>
              <Text style={styles.membershipName}>
                Cooperative Membership
              </Text>
              <Text style={styles.membershipSubtitle}>
                Professional membership details
              </Text>
            </View>
          </View>

          <View style={styles.membershipStatus}>
            <Text style={styles.membershipStatusText}>
              Not linked yet
            </Text>
          </View>

          <View style={styles.separator} />

          <View style={styles.infoBlock}>
            <Text style={styles.label}>Organization</Text>
            <Text style={styles.value}>Not provided</Text>
          </View>

          <View style={styles.separator} />

          <View style={styles.infoBlock}>
            <Text style={styles.label}>Member ID</Text>
            <Text style={styles.value}>Not available</Text>
          </View>
        </View>

        {/* Certifications & Documents */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Certifications & Documents
          </Text>

          <View style={styles.documentIntro}>
            <Text style={styles.documentIcon}>▤</Text>
            <Text style={styles.documentEmptyTitle}>
              Your professional documents
            </Text>
            <Text style={styles.documentEmptySubtitle}>
              Add your certificates and identity documents.
              Accepted formats: PDF and images.
            </Text>
          </View>

          {/* Certificates */}
          <View style={styles.documentSectionHeader}>
            <View style={styles.documentInfo}>
              <Text style={styles.documentName}>
                Professional Certificates
              </Text>
              <Text style={styles.documentDescription}>
                Qualification and skill certificates
              </Text>
            </View>

            <Pressable
              style={styles.addDocumentButton}
              disabled={uploading}
              onPress={() => uploadDocument('certificate')}
            >
              <Text style={styles.addDocumentButtonText}>
                + Add
              </Text>
            </Pressable>
          </View>

          {renderDocumentList(certificateDocuments)}

          <View style={styles.separator} />

          {/* Identity Documents */}
          <View style={styles.documentSectionHeader}>
            <View style={styles.documentInfo}>
              <Text style={styles.documentName}>
                Identity Documents
              </Text>
              <Text style={styles.documentDescription}>
                Identity verification documents
              </Text>
            </View>

            <Pressable
              style={styles.addDocumentButton}
              disabled={uploading}
              onPress={() => uploadDocument('identity')}
            >
              <Text style={styles.addDocumentButtonText}>
                + Add
              </Text>
            </Pressable>
          </View>

          {renderDocumentList(identityDocuments)}

          {uploading && (
            <View style={styles.uploadingContainer}>
              <ActivityIndicator color={QuickFixColors.primary} />
              <Text style={styles.uploadingText}>
                Adding document...
              </Text>
            </View>
          )}
        </View>

        {/* Account Information */}
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Account Information
            </Text>

            <Pressable onPress={openEditProfile}>
              <Text style={styles.editText}>Edit</Text>
            </Pressable>
          </View>

          <View style={styles.infoBlock}>
            <Text style={styles.label}>Email Address</Text>
            <Text style={styles.value}>
              {user?.email || 'Not available'}
            </Text>
          </View>

          <View style={styles.separator} />

          <View style={styles.infoBlock}>
            <Text style={styles.label}>Phone Number</Text>
            <Text style={styles.value}>
              {user?.phone || 'Not available'}
            </Text>
          </View>
        </View>

        {/* Logout */}
        <View style={styles.logoutContainer}>
          <LogoutButton />
          <Text style={styles.footerText}>
            QuickFix Worker Account
          </Text>
        </View>
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal
        visible={editVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setEditVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>
                  Edit Profile
                </Text>
                <Text style={styles.modalSubtitle}>
                  Update your professional information
                </Text>
              </View>

              <Pressable
                style={styles.closeButton}
                onPress={() => setEditVisible(false)}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={styles.inputLabel}>Full Name</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Enter your full name"
                placeholderTextColor="#9AA29C"
              />

              <Text style={styles.inputLabel}>Email Address</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="Enter your email"
                placeholderTextColor="#9AA29C"
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <Text style={styles.inputLabel}>Phone Number</Text>
              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={setPhone}
                placeholder="Enter your phone number"
                placeholderTextColor="#9AA29C"
                keyboardType="phone-pad"
              />

              <Text style={styles.inputLabel}>Trade / Profession</Text>
              <TextInput
                style={styles.input}
                value={category}
                onChangeText={setCategory}
                placeholder="e.g. Electrician, Plumber"
                placeholderTextColor="#9AA29C"
              />

              <Text style={styles.inputLabel}>
                Experience (years)
              </Text>
              <TextInput
                style={styles.input}
                value={experience}
                onChangeText={setExperience}
                placeholder="Enter years of experience"
                placeholderTextColor="#9AA29C"
                keyboardType="numeric"
              />

              <Text style={styles.inputLabel}>
                Service Address
              </Text>
              <TextInput
                style={[styles.input, styles.addressInput]}
                value={address}
                onChangeText={setAddress}
                placeholder="Enter your service address"
                placeholderTextColor="#9AA29C"
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />

              <Pressable
                style={[
                  styles.saveButton,
                  saving && styles.disabledButton,
                ]}
                onPress={saveProfile}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.saveButtonText}>
                    Save Changes
                  </Text>
                )}
              </Pressable>

              <Pressable
                style={styles.cancelButton}
                onPress={() => setEditVisible(false)}
                disabled={saving}
              >
                <Text style={styles.cancelButtonText}>
                  Cancel
                </Text>
              </Pressable>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6F3',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F4F6F3',
  },
  content: {
    paddingBottom: 30,
  },

  // Header
  hero: {
    backgroundColor: '#205B43',
    alignItems: 'center',
    paddingTop: 30,
    paddingBottom: 25,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  avatarContainer: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: '#E0F0E7',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  avatarText: {
    fontSize: 29,
    fontWeight: '800',
    color: '#205B43',
  },
  name: {
    fontSize: 23,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  category: {
    fontSize: 14,
    fontWeight: '600',
    color: '#E8C27A',
    marginTop: 6,
  },
  workerBadge: {
    marginTop: 14,
    paddingHorizontal: 14,
    paddingVertical: 7,
    backgroundColor: '#FFFFFF20',
    borderRadius: Radius.round,
  },
  workerBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  editProfileButton: {
    marginTop: 18,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 12,
  },
  editProfileButtonText: {
    color: '#205B43',
    fontSize: 13,
    fontWeight: '800',
  },

  // Cards
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 15,
    padding: 18,
    borderRadius: 18,
    elevation: 2,
    shadowColor: '#000000',
    shadowOpacity: 0.05,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 3 },
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#263B30',
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  editText: {
    color: '#205B43',
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 16,
  },
  separator: {
    height: 1,
    backgroundColor: '#EDF0ED',
  },

  // Verification
  statusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EAF6EF',
    borderColor: '#C8E9D4',
    borderWidth: 1,
    padding: 13,
    borderRadius: 13,
  },
  statusIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#205B43',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  statusIconText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  statusContent: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#205B43',
  },
  statusSubtitle: {
    fontSize: 11,
    color: '#688477',
    marginTop: 4,
  },

  // Details
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  label: {
    fontSize: 13,
    color: '#858D87',
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
    color: '#263B30',
    flexShrink: 1,
    textAlign: 'right',
    marginTop: 4,
  },
  infoBlock: {
    paddingVertical: 12,
  },

  // Membership
  membershipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  membershipIcon: {
    width: 45,
    height: 45,
    borderRadius: 13,
    backgroundColor: '#EAF5EF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  membershipIconText: {
    fontSize: 25,
    color: '#205B43',
  },
  membershipInfo: {
    flex: 1,
  },
  membershipName: {
    fontSize: 14,
    fontWeight: '800',
    color: '#263B30',
  },
  membershipSubtitle: {
    fontSize: 11,
    color: '#858D87',
    marginTop: 4,
  },
  membershipStatus: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFF4DE',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    marginBottom: 15,
  },
  membershipStatusText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#946B24',
  },

  // Documents
  documentIntro: {
    backgroundColor: '#F4F8F5',
    borderRadius: 13,
    padding: 18,
    alignItems: 'center',
    marginBottom: 18,
  },
  documentIcon: {
    fontSize: 28,
    color: '#205B43',
    marginBottom: 9,
  },
  documentEmptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#385B48',
  },
  documentEmptySubtitle: {
    fontSize: 12,
    color: '#858D87',
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 6,
  },
  documentSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 10,
  },
  documentInfo: {
    flex: 1,
  },
  documentName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#263B30',
  },
  documentDescription: {
    fontSize: 11,
    color: '#858D87',
    marginTop: 4,
  },
  addDocumentButton: {
    backgroundColor: '#205B43',
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 9,
  },
  addDocumentButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  noDocuments: {
    paddingBottom: 15,
  },
  noDocumentsText: {
    fontSize: 12,
    color: '#9AA29C',
  },
  uploadedDocument: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#EDF0ED',
    gap: 10,
  },
  fileIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#EAF5EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileIconText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#205B43',
  },
  removeButton: {
    paddingHorizontal: 9,
    paddingVertical: 7,
    backgroundColor: '#FFF0F0',
    borderRadius: 8,
  },
  removeButtonText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#C04444',
  },
  uploadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 12,
    gap: 9,
  },
  uploadingText: {
    fontSize: 12,
    color: '#688477',
  },

  // Logout
  logoutContainer: {
    marginHorizontal: 16,
    marginTop: 22,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 11,
    color: '#9AA29C',
    marginTop: 13,
  },

  // Edit Profile Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 30,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 22,
  },
  modalTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: '#263B30',
  },
  modalSubtitle: {
    fontSize: 12,
    color: '#858D87',
    marginTop: 5,
  },
  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F1F4F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    fontSize: 15,
    color: '#526057',
    fontWeight: '700',
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#526057',
    marginBottom: 7,
    marginTop: 13,
  },
  input: {
    backgroundColor: '#F7F9F7',
    borderWidth: 1,
    borderColor: '#E5EAE5',
    borderRadius: 11,
    paddingHorizontal: 13,
    paddingVertical: 12,
    fontSize: 14,
    color: '#263B30',
  },
  addressInput: {
    minHeight: 85,
  },
  saveButton: {
    backgroundColor: '#205B43',
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 25,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  disabledButton: {
    opacity: 0.6,
  },
  cancelButton: {
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 5,
  },
  cancelButtonText: {
    color: '#68766D',
    fontSize: 13,
    fontWeight: '700',
  },
});
