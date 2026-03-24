import React, { useEffect } from 'react';
import { SafeAreaView, StatusBar, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import ChatScreen from './src/screens/ChatScreen';
import MarketplaceScreen from './src/screens/MarketplaceScreen';
import CallScreen from './src/screens/CallScreen';
import WebViewScreen from './src/screens/WebViewScreen';
import { connectSocket } from './src/services/socket';
import { registerForPushNotifications } from './src/services/notifications';

const Tab = createBottomTabNavigator();

const App = () => {
    useEffect(() => {
        // Mock connection setup
        // In a real app, these values come from Auth state
        const companyId = 'hospital_A'; 
        const userId = 'dr_john_doe';
        connectSocket(companyId, userId);
        registerForPushNotifications(userId);
    }, []);

    return (
        <SafeAreaView style={{ flex: 1 }}>
            <StatusBar barStyle="dark-content" />
            <NavigationContainer>
                <Tab.Navigator screenOptions={{ tabBarActiveTintColor: '#0084ff' }}>
                    <Tab.Screen 
                        name="Chat" 
                        component={ChatScreen} 
                        initialParams={{ 
                            targetUser: { id: 'patient_001', name: 'Jane Doe' },
                            currentUser: { id: 'dr_john_doe', name: 'Dr. John' }
                        }}
                    />
                    <Tab.Screen name="Marketplace" component={MarketplaceScreen} />
                    <Tab.Screen 
                        name="Call" 
                        component={CallScreen} 
                        initialParams={{ targetUser: { id: 'patient_001', name: 'Jane Doe' } }}
                    />
                    <Tab.Screen name="Feed" component={WebViewScreen} />
                </Tab.Navigator>
            </NavigationContainer>
        </SafeAreaView>
    );
};

export default App;
