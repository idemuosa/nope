import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';

const CallScreen = ({ route, navigation }) => {
    const { targetUser } = route.params;
    const [isMuted, setIsMuted] = useState(false);

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Image source={{ uri: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2' }} style={styles.avatar} />
                <Text style={styles.name}>{targetUser.name}</Text>
                <Text style={styles.status}>Calling...</Text>
            </View>

            <View style={styles.controls}>
                <TouchableOpacity onPress={() => setIsMuted(!isMuted)} style={[styles.btn, isMuted && styles.btnActive]}>
                    <Text style={styles.btnText}>{isMuted ? 'Unmute' : 'Mute'}</Text>
                </TouchableOpacity>
                
                <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.btn, styles.btnHangup]}>
                    <Text style={styles.btnText}>Hang Up</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.btn}>
                    <Text style={styles.btnText}>Speaker</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#1c1e21', justifyContent: 'space-between', padding: 50 },
    header: { alignItems: 'center' },
    avatar: { width: 120, height: 120, borderRadius: 60, marginBottom: 20 },
    name: { color: '#fff', fontSize: 28, fontWeight: '800' },
    status: { color: '#65676b', fontSize: 16, marginTop: 10 },
    controls: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
    btn: { width: 70, height: 70, borderRadius: 35, backgroundColor: '#3a3b3c', justifyContent: 'center', alignItems: 'center' },
    btnActive: { backgroundColor: '#0084ff' },
    btnHangup: { backgroundColor: '#ff3b30', width: 80, height: 80, borderRadius: 40 },
    btnText: { color: '#fff', fontSize: 12, fontWeight: '600' }
});

export default CallScreen;
