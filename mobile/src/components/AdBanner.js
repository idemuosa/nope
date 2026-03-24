import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';

const AdBanner = ({ imageUrl, title, description }) => {
    return (
        <TouchableOpacity style={styles.container}>
            <Image source={{ uri: imageUrl }} style={styles.image} />
            <View style={styles.overlay}>
                <Text style={styles.badge}>SPONSORED</Text>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.desc}>{description}</Text>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: { height: 180, margin: 15, borderRadius: 15, overflow: 'hidden', elevation: 5 },
    image: { width: '100%', height: '100%', position: 'absolute' },
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', padding: 15, justifyContent: 'flex-end' },
    badge: { color: '#fff', fontSize: 10, fontWeight: '800', marginBottom: 5 },
    title: { color: '#fff', fontSize: 20, fontWeight: '800' },
    desc: { color: '#fff', fontSize: 12, opacity: 0.8 }
});

export default AdBanner;
