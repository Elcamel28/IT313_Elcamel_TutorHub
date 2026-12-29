import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  NavigationContainer,
  useNavigation,
} from '@react-navigation/native';
import type {
  CompositeNavigationProp,
} from '@react-navigation/native';
import {
  createNativeStackNavigator,
} from '@react-navigation/native-stack';
import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';
import {
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import type {
  BottomTabNavigationProp,
} from '@react-navigation/bottom-tabs';

import AuthScreen from './src/screens/AuthScreen';
import HomeScreen from './src/screens/HomeScreen';
import TutorDetailsScreen from './src/screens/TutorDetailsScreen';
import BookingsScreen from './src/screens/BookingsScreen';
import ProfilePhoto from './src/components/ProfilePhoto';
import ErrorBoundary from './src/components/ErrorBoundary';
import QueryProvider from './src/providers/QueryProvider';
import {
  AuthProvider,
  useAuth,
} from './src/context/AuthContext';

import type { Tutor } from './src/types';
import type {
  RootStackParamList,
  TabParamList,
} from './src/navigation/types';

const Stack =
  createNativeStackNavigator<RootStackParamList>();

const Tab =
  createBottomTabNavigator<TabParamList>();

type HomeNavigation = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList, 'Home'>,
  NativeStackNavigationProp<RootStackParamList>
>;

function HomeTab() {
  const navigation = useNavigation<HomeNavigation>();

  const selectTutor = (tutor: Tutor) => {
    navigation.navigate('TutorDetails', { tutor });
  };

  return (
    <HomeScreen onSelectTutor={selectTutor} />
  );
}

function BookingsTab() {
  const navigation =
    useNavigation<
      BottomTabNavigationProp<
        TabParamList,
        'Bookings'
      >
    >();

  return (
    <BookingsScreen
      onBack={() => navigation.navigate('Home')}
    />
  );
}

type DetailsProps = NativeStackScreenProps<
  RootStackParamList,
  'TutorDetails'
>;

function DetailsRoute({
  route,
  navigation,
}: DetailsProps) {
  return (
    <TutorDetailsScreen
      tutor={route.params.tutor}
      onBack={() => navigation.goBack()}
      onBooked={() =>
        navigation.replace('MainTabs', {
          screen: 'Bookings',
        })
      }
    />
  );
}

type MainTabsProps = NativeStackScreenProps<
  RootStackParamList,
  'MainTabs'
>;

function MainTabs({ route }: MainTabsProps) {
  return (
    <Tab.Navigator
      initialRouteName={
        route.params?.screen ?? 'Home'
      }
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#8156B5',
        tabBarInactiveTintColor: '#674A85',
        tabBarStyle: {
          backgroundColor: '#F8F4FF',
          borderTopColor: '#DACAF4',
          paddingBottom: 5,
          height: 65,
        },
        tabBarLabelStyle: {
          fontSize: 13,
          fontWeight: 'bold',
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeTab}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color }) => (
            <Text style={{ color, fontSize: 22 }}>
              ⌂
            </Text>
          ),
        }}
      />

      <Tab.Screen
        name="Bookings"
        component={BookingsTab}
        options={{
          tabBarLabel: 'My Bookings',
          tabBarIcon: ({ color }) => (
            <Text style={{ color, fontSize: 22 }}>
              ▤
            </Text>
          ),
        }}
      />
    </Tab.Navigator>
  );
}

function AppContent() {
  const { session, loading, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to log out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            void logout().catch(() => {
              Alert.alert(
                'Error',
                'Could not log out. Please try again.'
              );
            });
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color="#8156B5"
        />

        <Text style={styles.loadingText}>
          Loading TutorHub...
        </Text>
      </View>
    );
  }

  if (!session) {
    return (
      <>
        <StatusBar style="dark" />
        <AuthScreen />
      </>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <ProfilePhoto
          key={session.user.id}
          userId={session.user.id}
        />

        <Text
          style={styles.welcome}
          numberOfLines={1}
        >
          Welcome, {session.user.email}
        </Text>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Text style={styles.logout}>
            Logout
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.navigation}>
        <NavigationContainer>
          <Stack.Navigator
            screenOptions={{
              headerShown: false,
              contentStyle: {
                backgroundColor: '#DACAF4',
              },
            }}
          >
            <Stack.Screen
              name="MainTabs"
              component={MainTabs}
            />

            <Stack.Screen
              name="TutorDetails"
              component={DetailsRoute}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </View>
    </View>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <QueryProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </QueryProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#DACAF4',
  },
  navigation: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#DACAF4',
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#674A85',
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#DACAF4',
  },
  welcome: {
    flex: 1,
    fontSize: 15,
    fontWeight: 'bold',
    color: '#5B3785',
  },
  logoutButton: {
    backgroundColor: '#F8F4FF',
    paddingVertical: 9,
    paddingHorizontal: 15,
    borderRadius: 12,
    marginLeft: 10,
  },
  logout: {
    color: '#8156B5',
    fontWeight: 'bold',
  },
});