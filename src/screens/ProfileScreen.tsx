  import React, { useState, useEffect } from 'react';
  import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, Alert, TextInput, Switch, Modal, FlatList, Platform, ActivityIndicator } from 'react-native';
  import { SafeAreaView } from 'react-native-safe-area-context';
  import { Ionicons } from '@expo/vector-icons';
  import { Colors } from '../theme/colors';
  import { useNavigation, useRoute, CommonActions } from '@react-navigation/native';
  import { logout, updateProfile, uploadProfilePhoto } from '../api/auth';
  import * as ImagePicker from 'expo-image-picker';

  const ProfileScreen = () => {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const user = route.params?.user || route.parent?.params?.user;

    const [isEditing, setIsEditing] = useState(false);

    const [firstName, setFirstName] = useState(user?.firstName || 'Guest');
    const [lastName, setLastName] = useState(user?.lastName || '');
    const [email, setEmail] = useState(user?.email || '');
    const [photoProfile, setPhotoProfile] = useState(user?.photoURL || '');

    const [notificationsEnabled, setNotificationsEnabled] = useState(true);
    const [selectedLanguage, setSelectedLanguage] = useState("English");
    const [selectedCountry, setSelectedCountry] = useState("USA");
    const [modalVisible, setModalVisible] = useState(false);
    const [modalType, setModalType] = useState<'Language' | 'Country'>('Language');
    const [logoutModalVisible, setLogoutModalVisible] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
      if (user?.firstName) setFirstName(user.firstName);
      if (user?.lastName) setLastName(user.lastName);
      if (user?.email) setEmail(user.email);
      if (user?.photoURL) setPhotoProfile(user.photoURL);
    }, [user?.firstName, user?.lastName, user?.email, user?.photoURL]);

    const handleselectProfile = async () => {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        setPhotoProfile(result.assets[0].uri);
      }
    };

    const handleSaveProfile = async () => {
      setIsEditing(false);
      if (!email) return;
      setIsLoading(true);
      try {
        let updatedUser = await updateProfile({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
        });

        const isLocalFile =
          photoProfile.startsWith('file://') ||
          photoProfile.startsWith('content://') ||
          photoProfile.startsWith('ph://');

        if (isLocalFile) {
          updatedUser = await uploadProfilePhoto(photoProfile);
          if (updatedUser.photoURL) {
            setPhotoProfile(updatedUser.photoURL);
          }
        }

        Alert.alert('Success', 'Profile saved successfully!');
      } catch (e) {
        Alert.alert('Update failed', e instanceof Error ? e.message : 'Could not save profile');
      } finally {
        setIsLoading(false);
      }
    };

    const options = {

      Language: ["English", "Spanish", "French", "Khmer", "Japanese", "Korean"],
      Country: ["USA", "Cambodia", "UK", "Canada", "France", "Japan"]

    };

    const confirmLogout = async () => {
      setLogoutModalVisible(false);
      try {
        setPhotoProfile('');

        await logout();
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: 'Root' }],
          })
        );
      } catch (e) {
        console.log('Error during logout', e);
      }
    };

    const openPicker = (type: 'Language' | 'Country') => {
      setModalType(type);
      setModalVisible(true);
    };

    const selectOption = (item: string) => {
      if (modalType === 'Language') setSelectedLanguage(item);
      else setSelectedCountry(item);
      setModalVisible(false);
    };

    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.headerTitle}>Profile</Text>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>

          <View style={styles.userHeader}>
            <TouchableOpacity
              disabled={!isEditing}
              onPress={handleselectProfile}
              activeOpacity={0.7}
              style={styles.profilePicWrapper}
            >
              <Image
                source={{ uri: photoProfile || `https://ui-avatars.com/api/?name=${firstName}+${lastName}&background=E50914&color=fff` }}
                style={styles.profilePic}
              />
              {isEditing && (
                <View style={styles.cameraOverlay}>
                  <Ionicons name="camera" size={20} color="white" />
                </View>
              )}
            </TouchableOpacity>

            <View style={styles.userInfo}>
              {isEditing ? (
                <View>
                  <TextInput
                    style={styles.nameInput}
                    value={firstName}
                    onChangeText={setFirstName}
                    placeholder="First Name"
                    placeholderTextColor={Colors.textMuted}
                    autoFocus
                    editable={!isLoading}
                  />
                  <TextInput
                    style={[styles.nameInput, { marginTop: 8 }]}
                    value={lastName}
                    onChangeText={setLastName}
                    placeholder="Last Name"
                    placeholderTextColor={Colors.textMuted}
                    editable={!isLoading}
                  />
                </View>
              ) : (
                <Text style={styles.userName}>{firstName} {lastName}</Text>
              )}
              <Text style={styles.userEmail}>{email || 'guest@example.com'}</Text>
            </View>
            <TouchableOpacity
              onPress={() => (isEditing ? handleSaveProfile() : setIsEditing(true))}
              style={styles.editCircle}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Ionicons name={isEditing ? "checkmark" : "pencil"} size={18} color="white" />
              )}
            </TouchableOpacity>
          </View>

          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.sectionCard}>
            <View style={styles.itemRow}>
              <View style={styles.itemLeft}>
                <Ionicons name="ribbon-outline" size={20} color={Colors.textSecondary} style={styles.iconMargin} />
                <Text style={styles.itemLabel}>Member Status</Text>
              </View>
              <Text style={styles.premiumText}>Premium</Text>
            </View>
            <TouchableOpacity
              style={[styles.itemRow, { borderBottomWidth: 0 }]}
              onPress={() => navigation.navigate('ChangePassword')}
              disabled={isLoading}
            >
              <View style={styles.itemLeft}>
                <Ionicons name="lock-closed-outline" size={20} color={Colors.textSecondary} style={styles.iconMargin}/>
                <Text style={styles.itemLabel}>Change Password</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Colors.primary} />

            </TouchableOpacity>
          </View>

          <Text style={styles.sectionTitle}>Settings</Text>
          <View style={styles.sectionCard}>
            <View style={styles.itemRow}>
              <View style={styles.itemLeft}>
                <Ionicons name="notifications-outline" size={20} color={Colors.textSecondary} style={styles.iconMargin} />
                <Text style={styles.itemLabel}>Notifications</Text>
              </View>
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                trackColor={{ false: Colors.surfaceMuted, true: Colors.primary }}
                disabled={isLoading}
              />
            </View>

            <TouchableOpacity style={styles.itemRow} onPress={() => openPicker('Language')} disabled={isLoading}>
              <View style={styles.itemLeft}>
                <Ionicons name="globe-outline" size={20} color={Colors.textSecondary} style={styles.iconMargin} />
                <Text style={styles.itemLabel}>Language</Text>
              </View>
              <View style={styles.itemRight}>
                <Text style={styles.valueText}>{selectedLanguage}</Text>
                <Ionicons name="chevron-forward" size={18} color={Colors.primary} />
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.itemRow, { borderBottomWidth: 0 }]} onPress={() => openPicker('Country')} disabled={isLoading}>
              <View style={styles.itemLeft}>
                <Ionicons name="flag-outline" size={20} color={Colors.textSecondary} style={styles.iconMargin} />
                <Text style={styles.itemLabel}>Country</Text>
              </View>
              <View style={styles.itemRight}>
                <Text style={styles.valueText}>{selectedCountry}</Text>
                <Ionicons name="chevron-forward" size={18} color={Colors.primary} />
              </View>
            </TouchableOpacity>
          </View>

          <Text style={styles.sectionTitle}>More</Text>
          <View style={styles.sectionCard}>
            <TouchableOpacity style={styles.itemRow} disabled={isLoading}>
              <View style={styles.itemLeft}>
                <Ionicons name="shield-checkmark-outline" size={20} color={Colors.textSecondary} style={styles.iconMargin} />
                <Text style={styles.itemLabel}>Legal and Policies</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Colors.primary} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.itemRow} disabled={isLoading}>
              <View style={styles.itemLeft}>
                <Ionicons name="help-circle-outline" size={20} color={Colors.textSecondary} style={styles.iconMargin} />
                <Text style={styles.itemLabel}>Help & Feedback</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Colors.primary} />
            </TouchableOpacity>

            <TouchableOpacity style={[styles.itemRow, { borderBottomWidth: 0 }]} disabled={isLoading}>
              <View style={styles.itemLeft}>
                <Ionicons name="information-circle-outline" size={20} color={Colors.textSecondary} style={styles.iconMargin} />
                <Text style={styles.itemLabel}>About Us</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Colors.primary} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.logoutButton} onPress={() => setLogoutModalVisible(true)} disabled={isLoading}>
            <Ionicons name="log-out-outline" size={20} color="#FF453A" style={{ marginRight: 10 }} />
            <Text style={styles.logoutText}>Log Out</Text>
          </TouchableOpacity>

        </ScrollView>

        {/* Picker Modal */}
        <Modal transparent visible={modalVisible} animationType="slide">
          <View style={styles.modalSelectionOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Select {modalType}</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)} disabled={isLoading}>
                  <Ionicons name="close-circle" size={24} color={Colors.textSecondary} />
                </TouchableOpacity>
              </View>
              <FlatList
                data={options[modalType]}
                keyExtractor={(item) => item}
                renderItem={({ item }) => (
                  <TouchableOpacity style={styles.optionItem} onPress={() => selectOption(item)} disabled={isLoading}>
                    <Text style={styles.optionText}>{item}</Text>
                    {(modalType === 'Language' ? selectedLanguage : selectedCountry) === item && (
                      <Ionicons name="checkmark" size={20} color={Colors.primary} />
                    )}
                  </TouchableOpacity>
                )}
              />
            </View>
          </View>
        </Modal>

        {/* Logout Modal */}
        <Modal transparent visible={logoutModalVisible} animationType="fade">
          <View style={styles.modalSelectionOverlay}>
            <View style={styles.customAlertCard}>
              <View style={styles.alertIconCircle}>
                <Ionicons name="log-out" size={28} color="#FF453A" />
              </View>
              <Text style={styles.customAlertTitle}>Logout</Text>
              <Text style={styles.customAlertMessage}>Are you sure you want to exit?</Text>
              <View style={styles.alertButtonGroup}>
                <TouchableOpacity
                  style={styles.cancelAlertButton}
                  onPress={() => setLogoutModalVisible(false)}
                >
                  <Text style={styles.cancelAlertText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.confirmAlertButton}
                  onPress={confirmLogout}
                  disabled={isLoading}
                >
                  <Text style={styles.confirmAlertText}>Log Out</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    );
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: Colors.background,
      paddingHorizontal: 20
    },
    headerTitle: {
      color: 'white',
      fontSize: 18,
      fontWeight: 'bold',
      textAlign: 'center',
      marginVertical: 15
    },
    userHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Colors.inputBg,
      padding: 20,
      borderRadius: 20,
      marginBottom: 10
    },
    profilePicWrapper: {
      width: 65,
      height: 65,
      borderRadius: 32.5,
      overflow: 'hidden',
      position: 'relative'
    },
    profilePic: {
      width: '100%',
      height: '100%',
      borderRadius: 32.5
    },
    cameraOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      alignItems: 'center'
    },
    userInfo: {
      flex: 1,
      marginLeft: 15
    },
    userName: {
      color: 'white',
      fontSize: 20,
      fontWeight: 'bold'
    },
    nameInput: {
      color: Colors.primary,
      fontSize: 18,
      fontWeight: 'bold',
      borderBottomWidth: 1,
      borderBottomColor: Colors.primary,
      paddingVertical: 2
    },
    userEmail: {
      color: Colors.textSecondary,
      fontSize: 14,
      marginTop: 4
    },
    editCircle: {
      backgroundColor: Colors.surfaceMuted,
      padding: 8,
      borderRadius: 20
    },
    sectionTitle: {
      color: 'white',
      fontSize: 16,
      fontWeight: 'bold',
      marginTop: 25,
      marginBottom: 10
    },
    sectionCard: {
      backgroundColor: Colors.inputBg,
      borderRadius: 20,
      paddingHorizontal: 15
    },
    itemRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 16,
      borderBottomWidth: 0.5,
      borderBottomColor: Colors.surfaceMuted
    },
    itemLeft: {
      flexDirection: 'row',
      alignItems: 'center'
    },
    itemRight: {
      flexDirection: 'row',
      alignItems: 'center'
    },
    iconMargin: {
      marginRight: 15
    },
    itemLabel: {
      color: 'white',
      fontSize: 15
    },
    valueText: {
      color: Colors.textSecondary,
      fontSize: 14,
      marginRight: 10
    },
    premiumText: {
      color: '#FFAD14',
      fontWeight: 'bold'
    },
    logoutButton: {
      flexDirection: 'row',
      backgroundColor: 'rgba(158, 37, 31, 0.1)',
      borderRadius: 15,
      paddingVertical: 15,
      marginTop: 40,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: 'rgba(255, 69, 58, 0.3)'
    },
    logoutText: {
      color: '#FF453A',
      fontWeight: 'bold',
      fontSize: 16
    },
    modalSelectionOverlay: {
      ...StyleSheet.absoluteFillObject,
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.7)',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 30
    },
    modalContent: {
      backgroundColor: Colors.inputBg,
      borderTopLeftRadius: 30,
      borderTopRightRadius: 30,
      padding: 25,
      maxHeight: '50%',
      width: '100%',
      position: 'absolute',
      bottom: 0
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 20
    },
    modalTitle: {
      color: 'white',
      fontSize: 20,
      fontWeight: 'bold'
    },
    optionItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 18,
      borderBottomWidth: 0.5,
      borderBottomColor: Colors.surfaceMuted
    },
    optionText: {
      color: 'white',
      fontSize: 16
    },
    customAlertCard: {
      backgroundColor: Colors.inputBg,
      borderRadius: 24,
      padding: 25,
      width: '100%',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: 'rgba(255, 69, 58, 0.15)'
    },
    alertIconCircle: {
      backgroundColor: 'rgba(255, 69, 58, 0.1)',
      width: 60,
      height: 60,
      borderRadius: 30,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 15
    },
    customAlertTitle: {
      color: 'white',
      fontSize: 20,
      fontWeight: 'bold',
      marginBottom: 8
    },
    customAlertMessage: {
      color: Colors.textSecondary,
      fontSize: 15,
      textAlign: 'center',
      marginBottom: 25
    },
    alertButtonGroup: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      width: '100%'
    },
    cancelAlertButton: {
      flex: 1,
      backgroundColor: Colors.surfaceMuted || '#2F333E',
      borderRadius: 14,
      paddingVertical: 14,
      alignItems: 'center',
      marginRight: 10
    },
    cancelAlertText: {
      color: 'white',
      fontWeight: '600',
      fontSize: 15
    },
    confirmAlertButton: {
      flex: 1,
      backgroundColor: 'rgba(158, 37, 31, 0.2)',
      borderRadius: 14,
      paddingVertical: 14,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: 'rgba(255, 69, 58, 0.4)',
      marginLeft: 10
    },
    confirmAlertText: {
      color: '#FF453A',
      fontWeight: 'bold',
      fontSize: 15
    },
  });

  export default ProfileScreen;