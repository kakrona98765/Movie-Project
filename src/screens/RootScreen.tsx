import React,{useState} from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';
import { MainButton } from '../components/MainButton';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/MainNavigation';


const RootScreen: React.FC = () => {

  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [isLoading, setIsLoading] = useState(false);

  const handleSignUp = () => {
    setIsLoading(true);
    navigation.navigate('SignUp');
    setTimeout(() => setIsLoading(false), 500);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        
        <View style={styles.logoContainer}>
          <Ionicons name="tv-outline" size={80} color={Colors.primary} />
          <Text style={styles.brandName}>One2Watch</Text>
          <Text style={styles.subtitle}>Enter your registered{"\n"}Phone Number to Sign Up</Text>
        </View>

        <View style={styles.footer}>
          <MainButton title="Sign Up" onPress={() => 
            navigation.navigate('SignUp')}
            isLoading={isLoading}
          />
          
          <View style={styles.loginRow}>
            <Text style={styles.grayText}>I already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')} disabled={isLoading}>
              <Text style={styles.loginLink}>Login</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.orText}>Or Sign up with</Text>

          <View style={styles.socialRow}>
              <View style={styles.socialIcon}><Ionicons name="logo-google" size={24} color="red" /></View>
              <View style={styles.socialIcon}><Ionicons name="logo-apple" size={24} color="black" /></View>
              <View style={styles.socialIcon}><Ionicons name="logo-facebook" size={24} color="#1877F2" /></View>
          </View>
        </View>

      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: Colors.background 
    },
  content: { 
    flex: 1, 
    paddingHorizontal: 30, 
    justifyContent: 'space-around' 
    },
  logoContainer: { 
    alignItems: 'center', 
    marginTop: 40 
    },
  brandName: { 
    color: '#FFF', 
    fontSize: 32, 
    fontWeight: 'bold', 
    marginTop: 10, 
    letterSpacing: 2 
    },
  subtitle: { 
    color: Colors.textSecondary, 
    textAlign: 'center', 
    marginTop: 15, 
    fontSize: 16, 
    lineHeight: 24 
    },
  footer: { 
    width: '100%', 
    alignItems: 'center'
    },
  loginRow: { 
    flexDirection: 'row', 
    marginTop: 20 
    },
  grayText: { 
    color: Colors.textSecondary 
    },
  loginLink: { 
    color: Colors.primary, 
    fontWeight: 'bold' 
    },
  orText: { 
    color: Colors.textSecondary, 
    marginVertical: 30 
    },
  socialRow: { 
    flexDirection: 'row', 
    gap: 20 
  },
  socialIcon: { 
    width: 60, 
    height: 60, 
    borderRadius: 30, 
    backgroundColor: '#FFF', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
});

export default RootScreen;