import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Colors } from '../theme/colors';
import { MainButton } from '../components/MainButton';
import { RootStackParamList } from '../navigation/MainNavigation';
import { goBackSafe } from '../navigation/navigationHelpers';
import { updatePassword } from '../api/auth';

const ChangePasswordScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [currentPassword, setCurrentPassword] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isloading, setIsLoading] = useState(false);

  const handleUpdate = async () => {
    if (!currentPassword || !password || !confirmPassword) {
      setError('Please fill all password fields');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    setError('');
    setIsLoading(true);

    try {
      await updatePassword({
        currentPassword,
        password,
      });
      Alert.alert('Success', 'Password updated', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Update password failed');
    } finally {
      setLoading(false);
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <TouchableOpacity style={[styles.backBtn, isloading && { opacity: 0.5 }]} onPress={() => goBackSafe(navigation, 'MainTabs')}
            disabled={isloading}>
            <Ionicons name="chevron-back" size={24} color="white" />
          </TouchableOpacity>

          <View style={styles.content}>
            <Text style={styles.title}>Change Password</Text>
            <Text style={styles.subText}>Enter your current and new password</Text>

            <PasswordInput
              label="Current Password"
              value={currentPassword}
              onChangeText={(text) => {
                setCurrentPassword(text);
                setError('');
              }}
              isVisible={showCurrent}
              onToggle={() => setShowCurrent(!showCurrent)}
              editable={!isloading}
            />
            <PasswordInput
              label="New Password"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                setError('');
              }}
              isVisible={showPassword}
              onToggle={() => setShowPassword(!showPassword)}
              editable={!isloading}
            />
            <PasswordInput
              label="Confirm Password"
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                setError('');
              }}
              isVisible={showConfirm}
              onToggle={() => setShowConfirm(!showConfirm)}
              editable={!isloading}
            />
            {error ? <Text style={styles.errorText}>{error}</Text> : null}
            <MainButton
              title={loading ? 'Updating...' : 'Update Password'}
              onPress={loading ? undefined : handleUpdate}
              isLoading={isloading}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

function PasswordInput({
  label,
  value,
  onChangeText,
  isVisible,
  onToggle,
  editable,
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  isVisible: boolean;
  onToggle: () => void;
  editable: boolean;
}): React.JSX.Element {
  return (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={!isVisible}
          placeholder="••••••••"
          placeholderTextColor="#666"
          editable={editable}
        />
        <TouchableOpacity onPress={onToggle}>
          <Ionicons
            name={isVisible ? 'eye-outline' : 'eye-off-outline'}
            size={20}
            color={isVisible ? Colors.primary : '#92929D'}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: 25,
  },
  backBtn: {
    backgroundColor: Colors.inputBg,
    padding: 10,
    borderRadius: 12,
    width: 44,
    marginTop: 10,
  },
  content: {
    marginTop: 60,
  },
  title: {
    color: 'white',
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  subText: {
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 10,
    fontSize: 16,
    marginBottom: 40,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    color: 'white',
    marginBottom: 10,
    fontSize: 14,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.inputBg,
    borderRadius: 15,
    height: 56,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  input: {
    flex: 1,
    color: 'white',
    fontSize: 16,
  },
  errorText: {
    color: Colors.error,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 5,
  },
});

export default ChangePasswordScreen;
