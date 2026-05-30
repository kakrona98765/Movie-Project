import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Colors } from '../theme/colors';

interface Props {
  title: string;
  onPress?: () => void;
  isLoading?: boolean;
}

export const MainButton: React.FC<Props> = ({ title, onPress, isLoading }) => (
  <TouchableOpacity 
    style={[styles.button, isLoading && { opacity: 0.7 }]} 
    onPress={onPress} 
    activeOpacity={0.8}
    disabled={isLoading} 
  >
    {isLoading ? (
      <ActivityIndicator color="#FFFFFF" size="small" />
    ) : (
      <Text style={styles.text}>{title}</Text>
    )}
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  button: {
    backgroundColor: Colors.primary,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    width: '100%',
  },
  text: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});