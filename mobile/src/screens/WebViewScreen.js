import React from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';

const DJANGO_APP_URL = 'http://localhost:8000'; // Replace with your deployed Django URL

const WebViewScreen = () => {
    return (
        <View style={styles.container}>
            <WebView 
                source={{ uri: DJANGO_APP_URL }}
                startInLoadingState={true}
                renderLoading={() => (
                    <ActivityIndicator 
                        color="#0084ff" 
                        size="large" 
                        style={styles.loader} 
                    />
                )}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    loader: { position: 'absolute', top: '50%', left: '45%' }
});

export default WebViewScreen;
