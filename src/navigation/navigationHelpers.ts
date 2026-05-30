import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from './MainNavigation';

export function goBackSafe(
  navigation: NativeStackNavigationProp<RootStackParamList>,
  fallback: keyof RootStackParamList = 'Root'
) {
  if (navigation.canGoBack()) {
    navigation.goBack();
  } else {
    navigation.navigate(fallback as never);
  }
}
