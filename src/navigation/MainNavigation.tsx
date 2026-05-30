import React, { useState, useEffect } from 'react';

import { View, ActivityIndicator } from 'react-native';

import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { NavigationContainer } from '@react-navigation/native';

import RootScreen from '../screens/RootScreen';

import LoginScreen from '../screens/LoginScreen';

import SignUpScreen from '../screens/SignUpScreen';

import VerificationScreen from '../screens/VerificationScreen';

import ResetPasswordScreen from '../screens/ResetPasswordScreen';

import CreateNewPasswordScreen from '../screens/CreateNewPasswordScreen';

import MovieDetailsScreen from '../screens/MovieDetailsScreen';

import ChangePasswordScreen from '../screens/ChangePasswordScreen';

import { TabNavigator } from './TabNavigator';

import { Colors } from '../theme/colors';

import { AppUser, validateStoredSession } from '../api/auth';



export type RootStackParamList = {

  Root: undefined;

  Login: undefined;

  SignUp: undefined;

  Verification: {
    email: string;
    type?: 'verify' | 'reset';
    nextScreen?: 'Login' | 'MainTabs';
    sendOnOpen?: boolean;
  };

  ResetPassword: undefined;

  CreateNewPassword: { email: string; code: string };

  ChangePassword: undefined;

  MovieDetails: { movie: any; user?: AppUser };

  MainTabs: { user: AppUser };

};



const Stack = createNativeStackNavigator<RootStackParamList>();



export default function AppNavigator() {

  const [isLoading, setIsLoading] = useState(true);

  const [userData, setUserData] = useState<AppUser | null>(null);



  useEffect(() => {

    const checkLoginStatus = async () => {

      try {

        const user = await validateStoredSession();

        setUserData(user);

      } catch (e) {

        console.log('Error reading session', e);

        setUserData(null);

      } finally {

        setTimeout(() => setIsLoading(false), 500);

      }

    };



    checkLoginStatus();

  }, []);



  if (isLoading) {

    return (

      <View style={{ flex: 1, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' }}>

        <ActivityIndicator size="large" color={Colors.primary} />

      </View>

    );

  }



  return (

    <NavigationContainer>

      <Stack.Navigator 

        initialRouteName={userData ? "MainTabs" : "Root"} 

        screenOptions={{

          headerShown: false,

          animation: 'slide_from_right',

        }}

      >

        <Stack.Screen 

          name="MainTabs" 

          component={TabNavigator} 

          initialParams={userData ? { user: userData } : undefined}

        />

        <Stack.Screen name="Root" component={RootScreen} />

        <Stack.Screen name="Login" component={LoginScreen} />

        <Stack.Screen name="SignUp" component={SignUpScreen} />

        <Stack.Screen name="Verification" component={VerificationScreen} />

        <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />

        <Stack.Screen name="CreateNewPassword" component={CreateNewPasswordScreen} />

        <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />

        <Stack.Screen name="MovieDetails" component={MovieDetailsScreen} />

      </Stack.Navigator>

    </NavigationContainer>

  );

}

