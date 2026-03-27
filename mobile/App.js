import React, { useEffect } from 'react';
import { SafeAreaView, StatusBar, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import ChatScreen from './src/screens/ChatScreen';
import MarketplaceScreen from './src/screens/MarketplaceScreen';
import CallScreen from './src/screens/CallScreen';
import WebViewScreen from './src/screens/WebViewScreen';
import InsightsScreen from './src/screens/InsightsScreen';
import FeedScreen from './src/screens/FeedScreen';
import LoginScreen from './src/screens/LoginScreen';
import AnalyticsScreen from './src/screens/AnalyticsScreen';
import { connectSocket } from './src/services/socket';
import { registerForPushNotifications } from './src/services/notifications';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const MainTabs = () => {
    return (
        <Tab.Navigator screenOptions={{ tabBarActiveTintColor: '#0084ff', headerShown: false }}>
            <Tab.Screen name="Social" component={FeedScreen} />
            <Tab.Screen 
                name="Chat" 
                component={ChatScreen} 
                initialParams={{ 
                    targetUser: { id: 'patient_001', name: 'Jane Doe' },
                    currentUser: { id: 'dr_john_doe', name: 'Dr. John' }
                }}
            />
            <Tab.Screen name="Marketplace" component={MarketplaceScreen} />
            <Tab.Screen name="Feed" component={WebViewScreen} />
            <Tab.Screen name="Insights" component={InsightsScreen} />
        </Tab.Navigator>
    );
};

const App = () => {
    useEffect(() => {
        const companyId = 'hospital_A'; 
        const userId = 'dr_john_doe';
        connectSocket(companyId, userId);
        registerForPushNotifications(userId);
    }, []);

    return (
        <SafeAreaView style={{ flex: 1 }}>
            <StatusBar barStyle="dark-content" />
            <NavigationContainer>
                <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
                    <Stack.Screen name="Login" component={LoginScreen} />
                    <Stack.Screen name="MainTabs" component={MainTabs} />
                    <Stack.Screen name="Call" component={CallScreen} />
                </Stack.Navigator>
            </NavigationContainer>
        </SafeAreaView>
    );
};

export default App;
