import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet } from 'react-native';
import { getSocket, sendMessage } from '../services/socket';

const ChatScreen = ({ route }) => {
    const { targetUser, currentUser } = route.params;
    const [messages, setMessages] = useState([]);
    const [inputText, setInputText] = useState('');

    useEffect(() => {
        const socket = getSocket();
        
        socket.on('message', (msg) => {
            setMessages(prev => [...prev, msg]);
        });

        return () => socket.off('message');
    }, []);

    const handleSend = () => {
        if (!inputText.trim()) return;
        sendMessage(targetUser.id, inputText);
        
        const newMsg = {
            from: currentUser.id,
            text: inputText,
            timestamp: new Date().toISOString()
        };
        setMessages(prev => [...prev, newMsg]);
        setInputText('');
    };

    return (
        <View style={styles.container}>
            <FlatList
                data={messages}
                keyExtractor={(item, index) => index.toString()}
                renderItem={({ item }) => (
                    <View style={[
                        styles.bubble, 
                        item.from === currentUser.id ? styles.sent : styles.received
                    ]}>
                        <Text style={styles.text}>{item.text}</Text>
                        <Text style={styles.time}>{new Date(item.timestamp).toLocaleTimeString()}</Text>
                    </View>
                )}
            />
            <View style={styles.inputArea}>
                <TextInput
                    style={styles.input}
                    value={inputText}
                    onChangeText={setInputText}
                    placeholder="Aa"
                />
                <TouchableOpacity onPress={handleSend} style={styles.sendBtn}>
                    <Text style={{color: '#fff'}}>Send</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f0f2f5' },
    bubble: { padding: 12, margin: 8, borderRadius: 15, maxWidth: '80%' },
    sent: { alignSelf: 'flex-end', backgroundColor: '#0084ff' },
    received: { alignSelf: 'flex-start', backgroundColor: '#e4e6eb' },
    text: { fontSize: 16 },
    time: { fontSize: 10, alignSelf: 'flex-end', opacity: 0.5 },
    inputArea: { flexDirection: 'row', padding: 15, backgroundColor: '#fff' },
    input: { flex: 1, backgroundColor: '#f0f2f5', borderRadius: 20, paddingHorizontal: 15 },
    sendBtn: { marginLeft: 10, padding: 10, backgroundColor: '#0084ff', borderRadius: 20 }
});

export default ChatScreen;
