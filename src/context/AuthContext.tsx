import AsyncStorage from '@react-native-async-storage/async-storage';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import axios from 'axios';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { api, registerLogoutCallback } from '../services/api';
import { AuthResponse, UserProfile } from '../types/api.types';

interface AuthContextData {
    user: UserProfile | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    policies: string[];
    loginWithGoogle: () => Promise<AuthResponse | undefined>;
    logout: () => Promise<void>;
    completeRegistration: (data: any) => Promise<void>;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<UserProfile | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [policies, setPolicies] = useState<string[]>([]);

    useEffect(() => {
        loadStorageData();

        registerLogoutCallback(async () => {
            await logout();
        });
    }, []);

    const loadStorageData = async () => {
        try {
            const token = await AsyncStorage.getItem('access_token');
            const userJson = await AsyncStorage.getItem('user_profile');
            const policiesJson = await AsyncStorage.getItem('user_policies');

            if (token && userJson) {
                setUser(JSON.parse(userJson));
                if (policiesJson) {
                    setPolicies(JSON.parse(policiesJson));
                }
                setIsAuthenticated(true);
            }
        } catch (error) {
            console.error('Failed to load auth data', error);
        } finally {
            setIsLoading(false);
        }
    };

    const loginWithGoogle = async () => {
        try {
            console.log('Login with Google');
            GoogleSignin.configure({
                // use environment variable
                webClientId: process.env.GOOGLE_WEB_CLIENT_ID,
                scopes: ['profile', 'email'],
                hostedDomain: 'aluno.ifsc.edu.br',
                offlineAccess: true,
            });
            await GoogleSignin.hasPlayServices();
            const userInfo = await GoogleSignin.signIn();

            if (userInfo.data?.idToken) {
                const { data } = await api.post<AuthResponse>('/auth/google-login', {
                    idToken: userInfo.data.idToken
                });

                console.log('Backend Response:', data); // Debug response

                if (data && data.accessToken) {
                    await AsyncStorage.setItem('access_token', data.accessToken);
                    if (data.refreshToken) {
                        await AsyncStorage.setItem('refresh_token', data.refreshToken);
                    }
                    if (data.profile) {
                        await AsyncStorage.setItem('user_profile', JSON.stringify(data.profile));
                        setUser(data.profile);
                    }
                    if (data.policies) {
                        await AsyncStorage.setItem('user_policies', JSON.stringify(data.policies));
                        setPolicies(data.policies);
                    }
                    if (data.googleSubjectId) {
                        await AsyncStorage.setItem('google_subject_id', data.googleSubjectId);
                    }
                    setIsAuthenticated(true);
                    data.idToken = userInfo.data.idToken;
                    return data;
                } else if (data && data.googleSubjectId) {
                    await AsyncStorage.setItem('google_subject_id', data.googleSubjectId);
                    data.idToken = userInfo.data.idToken;
                    return data;
                } else {
                    // Failed to login
                    Alert.alert('Login failed', 'Failed to login');
                    return;
                }
            }
        } catch (error: any) {
            console.log('Login Error Details:');
            console.log('Error Message:', error.message);
            console.log('Error Code:', error.code);
            if (axios.isAxiosError(error)) {
                console.log('Axios Error Config:', error.config);
                if (error.response) {
                    console.log('Response Status:', error.response.status);
                    console.log('Response Data:', error.response.data);
                    console.log('Response Headers:', error.response.headers);
                } else if (error.request) {
                    console.log('No Response Received. Request:', error.request);
                    // In React Native, error.request is usually an XMLHttpRequest instance
                }
            } else {
                console.log('Full Error Object:', JSON.stringify(error, null, 2));
            }

            Alert.alert('Google Sign-In Error', error.message);
            if (error.code === statusCodes.SIGN_IN_CANCELLED) {
                Alert.alert('User cancelled the login flow');
            } else if (error.code === statusCodes.IN_PROGRESS) {
                Alert.alert('Signin in progress');
            } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
                Alert.alert('Play services not available or outdated');
            } else {
                Alert.alert('Google Sign-In Error', error.message);
                throw error;
            }
        }
    };

    const logout = async () => {
        try {
            await AsyncStorage.multiRemove(['access_token', 'refresh_token', 'user_profile', 'user_policies']);
            setUser(null);
            setPolicies([]);
            setIsAuthenticated(false);
        } catch (error) {
            console.error(error);
        }
    };

    const completeRegistration = async (data: any) => {
        try {
            console.log('Completing registration with:', data);

            // Call backend API
            const response = await api.post<AuthResponse>('/auth/complete-registration', {
                IdToken: data.idToken,
                InviteCode: data.inviteCode,
                InstitutionId: data.institutionId,
                CampusId: data.campusId,
                CourseId: data.courseId,
            });

            const responseData = response.data;
            console.log('Registration Response:', responseData);

            if (responseData && responseData.accessToken) {
                await AsyncStorage.setItem('access_token', responseData.accessToken);
                if (responseData.refreshToken) {
                    await AsyncStorage.setItem('refresh_token', responseData.refreshToken);
                }
                if (responseData.profile) {
                    await AsyncStorage.setItem('user_profile', JSON.stringify(responseData.profile));
                    setUser(responseData.profile);
                }
                if (responseData.policies) {
                    await AsyncStorage.setItem('user_policies', JSON.stringify(responseData.policies));
                    setPolicies(responseData.policies);
                }
                setIsAuthenticated(true);
            } else {
                throw new Error('Registration failed: No access token received');
            }

        } catch (error) {
            console.error('Registration error:', error);
            throw error;
        }
    };

    return (
        <AuthContext.Provider value={{ user, isAuthenticated, isLoading, policies, loginWithGoogle, logout, completeRegistration }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
