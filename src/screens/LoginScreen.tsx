import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';
import { MainButton } from '../components/MainButton';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/MainNavigation';
import { login, sendEmailVerificationCode } from '../api/auth';
import { API_BASE_URL } from '../api/config';
import { goBackSafe } from '../navigation/navigationHelpers';

const LoginScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; server?: string }>({});

  const handleNavigateToVerification = async (emailAddress: string) => {
    try {
      await sendEmailVerificationCode();
    } catch (e) {
    }
    navigation.navigate('Verification', {
      email: emailAddress,
      type: 'verify',
      nextScreen: 'MainTabs',
      sendOnOpen: true,
    });
  };

  const handleLogin = async () => {
    let newErrors: { email?: string; password?: string } = {};

    if (!email) {
      newErrors.email = "Email address is required";
    } else if (!email.includes("@")) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!password) {
      newErrors.password = "Password is required";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const trimmedEmail = email.trim();
    setIsLoading(true);
    try {
      const { user, isVerify } = await login(trimmedEmail, password);

      if (!isVerify) {
        await handleNavigateToVerification(trimmedEmail);
        return;
      }

      navigation.navigate('MainTabs', { user });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login failed';

      if (message.toLowerCase().includes('verify') || message.toLowerCase().includes('verification')) {
        await handleNavigateToVerification(trimmedEmail);
        return;
      }

      const lower = message.toLowerCase();
      let userMessage = message;

      if (lower.includes('credentials') || lower.includes('do not match') || lower.includes('match our records')) {
        userMessage = 'Incorrect email or password';
      }

      setErrors({
        server: message.includes('Network')
          ? `Cannot reach API at ${API_BASE_URL}`
          : userMessage,
      });
    }
    finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={[styles.backBtn, isLoading && { opacity: 0.5 }]} onPress={() => goBackSafe(navigation, 'Root')}>
          <Ionicons name="chevron-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Login</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="always"
        >
          <View style={styles.content}>
            <Text style={styles.welcomeText}>Welcome Back</Text>
            <Text style={styles.subText}>Please enter{"\n"}your details.</Text>

            <View style={styles.inputSection}>
              <Text style={styles.label}>Email Address</Text>
              <View style={[styles.inputContainer, errors.email ? styles.inputError : null]}>
                <TextInput
                  placeholder="you@example.com"
                  placeholderTextColor="#666"
                  style={styles.input}
                  value={email}
                  onChangeText={(val) => { setEmail(val); setErrors({ ...errors, email: '', server: '' }); }}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  editable={!isLoading}
                />
              </View>
              {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}

              <Text style={[styles.label, { marginTop: 20 }]}>Password</Text>
              <View style={[styles.inputContainer, errors.password ? styles.inputError : null]}>
                <TextInput
                  secureTextEntry={!isPasswordVisible}
                  placeholder="••••••••••••••••"
                  placeholderTextColor="#666"
                  style={styles.input}
                  value={password}
                  onChangeText={(val) => { setPassword(val); setErrors({ ...errors, password: '', server: '' }); }}
                  editable={!isLoading}
                />
                <TouchableOpacity onPress={() => setIsPasswordVisible(!isPasswordVisible)}>
                  <Ionicons
                    name={isPasswordVisible ? "eye-outline" : "eye-off-outline"}
                    size={20}
                    color={isPasswordVisible ? Colors.primary : "#666"}
                  />
                </TouchableOpacity>
              </View>
              {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}

              {errors.server && <Text style={[styles.errorText, { textAlign: 'center', marginTop: 15 }]}>{errors.server}</Text>}

              <TouchableOpacity style={styles.forgotBtn} onPress={() => navigation.navigate('ResetPassword')}>
                <Text style={styles.forgotText}>Forgot Password?</Text>
              </TouchableOpacity>
            </View>

            <View style={{ marginTop: 20, marginBottom: 40, zIndex: 1 }}>
              <MainButton
                title="Login"
                onPress={handleLogin}
                isLoading={isLoading}
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 10
  },
  backBtn: {
    backgroundColor: Colors.inputBg,
    padding: 10,
    borderRadius: 12
  },
  headerTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600'
  },
  content: {
    paddingHorizontal: 25,
    marginTop: 40
  },
  welcomeText: {
    color: 'white',
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center'
  },
  subText: {
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 22
  },
  inputSection: {
    marginVertical: 40
  },
  label: {
    color: 'white',
    marginBottom: 8,
    fontSize: 14
  },
  inputContainer: {
    backgroundColor: Colors.inputBg,
    borderRadius: 15,
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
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
  forgotBtn: {
    alignSelf: 'flex-end',
    marginTop: 15
  },
  forgotText: {
    color: Colors.primary,
    fontWeight: '500'
  }
});

export default LoginScreen;