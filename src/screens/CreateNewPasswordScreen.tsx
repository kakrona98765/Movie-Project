import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';
import { MainButton } from '../components/MainButton';
import { useNavigation, useRoute, CommonActions } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/MainNavigation';
import { goBackSafe } from '../navigation/navigationHelpers';
import { resetPassword } from '../api/auth';
import { API_BASE_URL } from '../api/config';

const CreateNewPasswordScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<any>();

  const { email, code } = route.params || {};

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<{ password?: string; confirmPassword?: string; server?: string }>({});
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const handleReset = async () => {
    let newErrors: { password?: string; confirmPassword?: string } = {};

    if (!password) {
      newErrors.password = "New password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setIsLoading(true);
    try {
      await resetPassword({
        email,
        code,
        password,
      });
      setSuccessModalVisible(true);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Request failed';
      setErrors({
        server: message.includes('Network')
          ? `Cannot reach API at ${API_BASE_URL}`
          : message,
      });
    }
      finally { setIsLoading(false); }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>

          <TouchableOpacity style={[styles.backBtn, isLoading && { opacity: 0.5 }]} onPress={() => goBackSafe(navigation, 'ResetPassword')}
            disabled={isLoading}>
            <Ionicons name="chevron-back" size={24} color="white" />

          </TouchableOpacity>

          <View style={styles.content}>
            <Text style={styles.title}>New Password</Text>

            <Text style={styles.subText}>
              Enter your new password
            </Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>New Password</Text>
              <View style={[styles.inputContainer, errors.password ? styles.inputError : null]}>
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  placeholderTextColor="#666"
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={(val) => { setPassword(val); setErrors({ ...errors, password: '', server: '' }); }}
                  editable={!isLoading}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <Ionicons
                    name={showPassword ? "eye-outline" : "eye-off-outline"}
                    size={20}
                    color={showPassword ? Colors.primary : "#92929D"}
                  />
                </TouchableOpacity>
              </View>
              {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Confirm Password</Text>
              <View style={[styles.inputContainer, errors.confirmPassword ? styles.inputError : null]}>
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  placeholderTextColor="#666"
                  secureTextEntry={!showConfirmPassword}
                  value={confirmPassword}
                  onChangeText={(val) => { setConfirmPassword(val); setErrors({ ...errors, confirmPassword: '', server: '' }); }}
                  editable={!isLoading}
                />
                <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                  <Ionicons
                    name={showConfirmPassword ? "eye-outline" : "eye-off-outline"}
                    size={20}
                    color={showConfirmPassword ? Colors.primary : "#92929D"}
                  />
                </TouchableOpacity>
              </View>
              {errors.confirmPassword && <Text style={styles.errorText}>{errors.confirmPassword}</Text>}
            </View>

            {errors.server && <Text style={[styles.errorText, { textAlign: 'center', marginVertical: 10 }]}>{errors.server}</Text>}

            <View style={{ marginTop: 20, marginBottom: 40 }}>
              <MainButton title="Update Password"
                onPress={handleReset}
                isLoading={isLoading} 
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <Modal transparent visible={successModalVisible} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.customAlertCard}>
            <View style={[styles.alertIconCircle, { backgroundColor: 'rgba(52, 199, 89, 0.1)' }]}>
              <Ionicons name="checkmark-circle" size={32} color="#34C759" />
            </View>
            <Text style={styles.customAlertTitle}>Success</Text>
            <Text style={styles.customAlertMessage}>Password changed successfully!</Text>
            <TouchableOpacity
              style={[styles.confirmAlertButton, { width: '100%' }]}
              onPress={() => {
                setSuccessModalVisible(false);
                navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'Login' }] }));
              }}
            >
              <Text style={styles.confirmAlertText}>Login</Text>
            </TouchableOpacity>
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
    paddingHorizontal: 25
  },
  backBtn: {
    backgroundColor: Colors.inputBg,
    padding: 10,
    borderRadius: 12,
    width: 44,
    marginTop: 10
  },
  content: {
    marginTop: 30
  },
  title: {
    color: 'white',
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center'
  },
  subText: {
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 15,
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 30
  },
  inputGroup: {
    marginBottom: 20
  },
  label: {
    color: 'white',
    marginBottom: 10,
    fontSize: 14
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.inputBg,
    borderRadius: 15,
    height: 56,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: Colors.border
  },
  inputError: {
    borderColor: '#FF4D4D',
    borderWidth: 1.5
  },
  input: {
    flex: 1,
    color: 'white',
    fontSize: 16
  },
  errorText: {
    color: '#FF4D4D',
    fontSize: 12,
    marginTop: 5,
    marginLeft: 5
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30
  },
  customAlertCard: {
    backgroundColor: Colors.inputBg,
    borderRadius: 24,
    padding: 25,
    width: '100%',
    alignItems: 'center',
  },
  alertIconCircle: {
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
  confirmAlertButton: {
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  confirmAlertText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16
  }
});

export default CreateNewPasswordScreen;
