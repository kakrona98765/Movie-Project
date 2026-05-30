import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp, CommonActions } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Colors } from '../theme/colors';
import { MainButton } from '../components/MainButton';
import { RootStackParamList } from '../navigation/MainNavigation';
import {
  checkEmailVerificationCode,
  getCurrentUser,
  sendEmailVerificationCode,
  sendPasswordResetCode,
} from '../api/auth';
import { goBackSafe } from '../navigation/navigationHelpers';

const CODE_LENGTH = 6;
const RESEND_TIME = 300; // 5 minutes in seconds

const VerificationScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'Verification'>>();
  const {
    email,
    type = 'verify',
    nextScreen = 'Login',
    sendOnOpen = false,
  } = route.params;

  const [digits, setDigits] = useState<string[]>(Array(CODE_LENGTH).fill(''));
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendTime, setResendTime] = useState(RESEND_TIME);
  const isLoading = loading || resending;

  const inputRefs = useRef<(TextInput | null)[]>([]);
  const code = digits.join('');

  const sendCode = async () => {
    if (type === 'reset') {
      await sendPasswordResetCode(email);
    } else {
      await sendEmailVerificationCode();
    }
  };

  useEffect(() => {
    if (!sendOnOpen) {
      return;
    }

    sendCode().catch((e) => {
      setError(e instanceof Error ? e.message : 'Could not send code');
    });
  }, []);

  useEffect(() => {
    if (resendTime === 0) {
      return;
    }

    const timer = setInterval(() => {
      setResendTime((oldTime) => oldTime - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [resendTime]);

  const formatTime = (time: number) => {
    const minute = Math.floor(time / 60);
    const second = time % 60;
    return `${minute}:${second.toString().padStart(2, '0')}`;
  };

  const handleDigitChange = (value: string, index: number) => {
    const cleaned = value.replace(/\D/g, '');

    if (cleaned.length > 1) {
      const next = [...digits];
      const numbers = cleaned.slice(0, CODE_LENGTH).split('');

      numbers.forEach((number, numberIndex) => {
        const targetIndex = index + numberIndex;
        if (targetIndex < CODE_LENGTH) {
          next[targetIndex] = number;
        }
      });

      setDigits(next);
      setError('');
      const nextIndex = Math.min(index + numbers.length, CODE_LENGTH - 1);
      inputRefs.current[nextIndex]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = cleaned.slice(-1);
    setDigits(next);
    setError('');

    if (cleaned && index < CODE_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    if (code.length !== CODE_LENGTH) {
      setError('Enter the 6-digit code');
      return;
    }

    setLoading(true);
    setError('');

    try {
      if (type === 'reset') {
        navigation.navigate('CreateNewPassword', { email, code });
        return;
      }

      await checkEmailVerificationCode(code);

      if (nextScreen === 'MainTabs') {
        const user = await getCurrentUser();
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: 'MainTabs', params: { user } }],
          })
        );
        return;
      }

      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        })
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid code');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendTime > 0 || resending) {
      return;
    }

    setResending(true);
    setError('');

    try {
      await sendCode();
      setDigits(Array(CODE_LENGTH).fill(''));
      inputRefs.current[0]?.focus();
      setResendTime(RESEND_TIME);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not resend code');
    } finally {
      setResending(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={[styles.backBtn, isLoading && { opacity: 0.5 }]} onPress={() => goBackSafe(navigation, type === 'reset' ? 'ResetPassword' : 'SignUp')}>
        <Ionicons name="chevron-back" size={24} color="white" />
      </TouchableOpacity>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <View style={styles.content}>
          <Text style={styles.title}>Verifying Your Account</Text>
          <Text style={styles.subText}>
            We sent a 6-digit code to{' '}
            <Text style={styles.emailHighlight}>{email}</Text>
          </Text>

          <View style={styles.codeRow}>
            {digits.map((digit, index) => (
              <TextInput
                key={index}
                ref={(ref) => {
                  inputRefs.current[index] = ref;
                }}
                style={[styles.codeBox, digit ? styles.codeBoxFilled : null]}
                value={digit}
                onChangeText={(val) => handleDigitChange(val, index)}
                onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, index)}
                keyboardType="number-pad"
                maxLength={CODE_LENGTH}
                selectTextOnFocus
              />
            ))}
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <MainButton
            title={loading ? 'Verifying...' : 'Continue'}
            onPress={loading ? undefined : handleVerify}
          />

          <TouchableOpacity
            onPress={handleResend}
            disabled={resendTime > 0 || resending}
            style={styles.resendRow}
          >
            <Text style={styles.resendText}>
              Didn't receive code?{' '}
              <Text style={[
                styles.resendLink,
                (resendTime > 0 || resending) && styles.resendDisabled,
              ]}>
                {resending ? 'Sending...' : 'Resend'}
              </Text>
              {resendTime > 0 ? <Text> {formatTime(resendTime)}</Text> : null}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: 25,
  },
  flex: {
    flex: 1,
  },
  backBtn: {
    backgroundColor: Colors.inputBg,
    padding: 10,
    borderRadius: 12,
    width: 44,
    marginTop: 10,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 40,
  },
  title: {
    color: Colors.textMain,
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
  },
  subText: {
    color: Colors.textSecondary,
    textAlign: 'center',
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 32,
  },
  emailHighlight: {
    color: Colors.textMain,
    fontWeight: '600',
  },
  codeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  codeBox: {
    width: 48,
    height: 56,
    borderRadius: 16,
    backgroundColor: Colors.inputBg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    color: Colors.textMain,
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  codeBoxFilled: {
    borderColor: Colors.primary,
  },
  errorText: {
    color: Colors.error,
    textAlign: 'center',
    marginTop: 12,
    fontSize: 13,
  },
  resendRow: {
    marginTop: 24,
    alignItems: 'center',
  },
  resendText: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
  resendLink: {
    color: Colors.primary,
    fontWeight: '600',
  },
  resendDisabled: {
    color: Colors.textMuted,
  },
});

export default VerificationScreen;
