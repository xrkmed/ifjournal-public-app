import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { MainTabParamList, RootStackParamList } from '../types';

import { EventDetailScreen } from '../screens/EventDetailScreen';
import { EventsScreen } from '../screens/EventsScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { NewsDetailScreen } from '../screens/NewsDetailScreen';
import { NotificationsScreen } from '../screens/NotificationsScreen';
import { ProfileScreen } from '../screens/ProfileScreen';

import { Calendar, Home, PersonStanding, User } from 'lucide-react-native';
import { CommunityScreen } from '../screens/CommunityScreen';
import { CreatePostScreen } from '../screens/CreatePostScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { PostDetailScreen } from '../screens/PostDetailScreen';
import { RegisterScreen } from '../screens/RegisterScreen';

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

import { useAuth } from '../context/AuthContext';

function MainTabs() {
    const { policies } = useAuth();

    const canReadCommunity = policies?.includes('Community.Read');
    const canReadEvents = policies?.includes('Events.Read');

    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: '#2596be',
                tabBarInactiveTintColor: '#9da3b4',
                tabBarStyle: {
                    borderTopWidth: 0,
                    elevation: 0,
                    height: 90,
                    paddingTop: 10,
                },
                tabBarLabelStyle: {
                    fontSize: 12,
                    fontWeight: '600',
                    marginBottom: 10
                }
            }}
        >
            <Tab.Screen
                name="Home"
                component={HomeScreen}
                options={{
                    tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
                    tabBarLabel: 'Início'
                }}
            />
            {canReadCommunity && (
                <Tab.Screen
                    name="Community"
                    component={CommunityScreen}
                    options={{
                        tabBarIcon: ({ color, size }) => <PersonStanding color={color} size={size} />,
                        tabBarLabel: 'Comunidade'
                    }}
                />
            )}
            {canReadEvents && (
                <Tab.Screen
                    name="Events"
                    component={EventsScreen}
                    options={{
                        tabBarIcon: ({ color, size }) => <Calendar color={color} size={size} />,
                        tabBarLabel: 'Eventos'
                    }}
                />
            )}
            <Tab.Screen
                name="Profile"
                component={ProfileScreen}
                options={{
                    tabBarIcon: ({ color, size }) => <User color={color} size={size} />,
                    tabBarLabel: 'Perfil'
                }}
            />
        </Tab.Navigator>
    );
}

interface AppNavigatorProps {
    initialRouteName: 'MainTabs' | 'Login';
}

export function AppNavigator({ initialRouteName }: AppNavigatorProps) {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName={initialRouteName}>
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ presentation: 'modal' }} />
            <Stack.Screen name="NewsDetail" component={NewsDetailScreen} options={{ presentation: 'card' }} />
            <Stack.Screen name="CreatePost" component={CreatePostScreen} options={{ presentation: 'modal' }} />
            <Stack.Screen name="PostDetail" component={PostDetailScreen} />
            <Stack.Screen name="EventDetail" component={EventDetailScreen} options={{ presentation: 'modal' }} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
        </Stack.Navigator>
    );
}
