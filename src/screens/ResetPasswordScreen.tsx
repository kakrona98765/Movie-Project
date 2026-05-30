import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';
import { MainButton } from '../components/MainButton';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/MainNavigation';
import { goBackSafe } from '../navigation/navigationHelpers';
import { sendPasswordResetCode } from '../api/auth';
import { API_BASE_URL } from '../api/config';

const ResetPasswordScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleVerifyEmail = async () => {
    if (!email) {
      setError("Email address is required");
      return;
    }

    if (!email.includes("@")) {
      setError("Please enter a valid email address");
      return;
    }

    setIsLoading(true);
    try {
      await sendPasswordResetCode(email.trim());
      navigation.navigate('Verification', {
        email: email.trim(),
        type: 'reset',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Request failed';
      setError(
        message.includes('Network')
          ? `Cannot reach API at ${API_BASE_URL}`
          : message
      );
    }finally {
      setIsLoading(false);
      }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
          
          <TouchableOpacity style={[styles.backBtn, isLoading && { opacity: 0.5 }]} onPress={() => goBackSafe(navigation, 'Login')}>
            <Ionicons name="chevron-back" size={24} color="white" />
          </TouchableOpacity>

          <View style={styles.content}>
            <Text style={styles.title}>Reset Password</Text>
            <Text style={styles.subText}>Recover your account password</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email Address</Text>
              <View style={[styles.inputContainer, error ? styles.inputError : null]}>
                <TextInput 
                  style={styles.input} 
                  value={email}
                  onChangeText={(val) => {
                    setEmail(val);
                    setError(''); 
                  }}
                  placeholder="Enter your email"
                  placeholderTextColor="#666"
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
              </View>
              {error ? <Text style={styles.errorText}>{error}</Text> : null}
            </View>

            <MainButton title="Continue" onPress={handleVerifyEmail} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
    marginTop: 60 
  },
  title: { 
    color: 'white', 
    fontSize: 32, 
    fontWeight: 'bold', 
    textAlign: 'center' 
  },
  subText: { 
    color: Colors.textSecondary, 
    textAlign: 'center', 
    marginTop: 10, 
    fontSize: 16 
  },
  inputGroup: { 
    marginVertical: 40 
  },
  label: { 
    color: 'white', 
    marginBottom: 8 
  },
  inputContainer: { 
    backgroundColor: Colors.inputBg, 
    borderRadius: 15, 
    height: 56, 
    paddingHorizontal: 15, 
    justifyContent: 'center', 
    borderWidth: 1, 
    borderColor: Colors.border 
  },
  inputError: {
    borderColor: '#FF4D4D',
    borderWidth: 1.5
  },
  input: { 
    color: 'white' 
  },
  errorText: {
    color: '#FF4D4D',
    fontSize: 12,
    marginTop: 8,
    marginLeft: 5,
  },
});

export default ResetPasswordScreen;
