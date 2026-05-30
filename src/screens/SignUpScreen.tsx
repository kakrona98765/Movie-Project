import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';
import { MainButton } from '../components/MainButton';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/MainNavigation';
import { register } from '../api/auth';
import { API_BASE_URL } from '../api/config';
import { goBackSafe } from '../navigation/navigationHelpers';

const SignUpScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  

  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const handleSignUp = async () => {
    let newErrors: { [key: string]: string } = {};

    if (!agreed) newErrors.terms = "You must agree to the terms";
    if (!firstName) newErrors.firstName = "First name is required";
    if (!lastName) newErrors.lastName = "Last name is required";

    if (!email) {
      newErrors.email = "Email is required";
    } else if (!email.includes("@")) {
      newErrors.email = "Enter a valid email address";
    }

    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;
    setIsLoading(true);
    try {
      await register({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        password,
      });

      navigation.navigate('Verification', {
        email: email.trim(),
        type: 'verify',
        nextScreen: 'Login',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Registration failed';
      setErrors({
        server: message.includes('Network')
          ? `Cannot reach API at ${API_BASE_URL}`
          : message,
      });
    }
    setIsLoading(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => goBackSafe(navigation, 'Root')}>
          <Ionicons name="chevron-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Sign Up</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <Text style={styles.titleText}>Let's get started</Text>
            <Text style={styles.subText}>The latest movies and series are here</Text>

            <View style={styles.form}>
              <Text style={styles.label}>First Name</Text>
              <View style={[styles.inputContainer, errors.firstName ? styles.inputError : null]}>
                <TextInput 
                    style={styles.input} 
                    value={firstName} 
                    onChangeText={(val) => {setFirstName(val); setErrors({...errors, firstName: ''})}} 
                    editable={!isLoading}
                />
              </View>
              {errors.firstName && <Text style={styles.errorText}>{errors.firstName}</Text>}

              <Text style={[styles.label, { marginTop: 15 }]}>Last Name</Text>
              <View style={[styles.inputContainer, errors.lastName ? styles.inputError : null]}>
                <TextInput 
                    style={styles.input} 
                    value={lastName} 
                    onChangeText={(val) => {setLastName(val); setErrors({...errors, lastName: ''})}} 
                    editable={!isLoading} 
                />
              </View>
              {errors.lastName && <Text style={styles.errorText}>{errors.lastName}</Text>}

              <Text style={[styles.label, { marginTop: 15 }]}>Email Address</Text>
              <View style={[styles.inputContainer, errors.email ? styles.inputError : null]}>
                <TextInput 
                  style={styles.input} 
                  value={email} 
                  onChangeText={(val) => {setEmail(val); setErrors({...errors, email: ''})}}
                  keyboardType="email-address" 
                  autoCapitalize="none" 
                  editable={!isLoading}
                 />
              </View>
              {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}

              <Text style={[styles.label, { marginTop: 15 }]}>Password</Text>
              <View style={[styles.inputContainer, errors.password ? styles.inputError : null]}>
                <TextInput 
                  secureTextEntry={!isPasswordVisible} 
                  placeholder="••••••••••••••••" 
                  placeholderTextColor="#666" 
                  style={styles.input} 
                  value={password} 
                  onChangeText={(val) => {setPassword(val); setErrors({...errors, password: ''})}} 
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

              <TouchableOpacity 
                style={styles.termsRow} 
                onPress={() => {
                  if (isLoading) return;
                  setAgreed(!agreed);
                  setErrors({...errors, terms: ''}); 
                }}
                disabled={isLoading}
                activeOpacity={0.8}
              >
                <View style={[
                  styles.checkbox, 
                  agreed && { backgroundColor: Colors.primary, borderColor: Colors.primary },
                  errors.terms && { borderColor: '#FF4D4D', borderWidth: 1.5 } 
                ]}>
                  {agreed && <Ionicons name="checkmark" size={14} color="white" />}
                </View>
                <Text style={styles.termsText}>
                  I agree to the <Text style={styles.link}>Terms and Services</Text> and <Text style={styles.link}>Privacy Policy</Text>
                </Text>
              </TouchableOpacity>
              {errors.terms && <Text style={styles.errorText}>{errors.terms}</Text>}

              {errors.server && <Text style={[styles.errorText, { textAlign: 'center', marginTop: 10 }]}>{errors.server}</Text>}

            </View>

            <MainButton title="Sign Up" onPress={handleSignUp} 
              isLoading={isLoading}/>
            <View style={{ height: 40 }} />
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
  headerTitle: { 
    color: 'white', 
    fontSize: 18, 
    fontWeight: '600' 
  },
  content: { 
    paddingHorizontal: 25, 
    marginTop: 30 
  },
  titleText: { 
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
  form: { 
    marginVertical: 30 
  },
  label: { 
    color: 'white', 
    marginBottom: 8, 
    fontSize: 14 
  },
  inputContainer: { 
    backgroundColor: Colors.inputBg, 
    borderRadius: 15, 
    height: 56, 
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
    color: 'white' 
  },
  errorText: { 
    color: '#FF4D4D', 
    fontSize: 12, 
    marginTop: 5, 
    marginLeft: 5 
  },
  termsRow: { 
    flexDirection: 'row', 
    marginTop: 20, 
    alignItems: 'center' 
  },
  checkbox: { 
    width: 22, 
    height: 22, 
    borderRadius: 6, 
    borderWidth: 1.5, 
    borderColor: Colors.border, 
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent'
  },
  termsText: { 
    color: Colors.textSecondary, 
    flex: 1, 
    fontSize: 13 
  },
  link: { 
    color: Colors.primary 
  }
});

export default SignUpScreen;
