import React from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet } from 'react-native';
import AdBanner from '../components/AdBanner';

const productsData = [
    { id: '1', name: 'Premium Coffee Beans', price: '$15', company: 'JavaCorp', image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e' },
    { id: '2', name: 'Wireless Headphones', price: '$89', company: 'TechSolutions', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e' },
    { id: '3', name: 'E-Book: Growth Hacks', price: '$9', company: 'MarketingPros', image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c' },
];

const MarketplaceScreen = () => {
    return (
        <View style={styles.container}>
            <Text style={styles.header}>Featured Marketplace</Text>
            
            <AdBanner 
                imageUrl="https://images.unsplash.com/photo-1496181133206-80ce9b88a853"
                title="NextGen Laptops"
                description="Upgrade your workflow with 50% discount for hospitals."
            />

            <FlatList
                data={productsData}
                numColumns={2}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <TouchableOpacity style={styles.card}>
                        <Image source={{uri: item.image}} style={styles.image} />
                        <View style={styles.info}>
                            <Text style={styles.name}>{item.name}</Text>
                            <Text style={styles.company}>{item.company}</Text>
                            <Text style={styles.price}>{item.price}</Text>
                        </View>
                    </TouchableOpacity>
                )}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, padding: 15, backgroundColor: '#fff' },
    header: { fontSize: 24, fontWeight: '800', marginBottom: 20, color: '#1c1e21' },
    card: { flex: 0.5, margin: 8, backgroundColor: '#fff', borderRadius: 15, overflow: 'hidden', elevation: 3 },
    image: { width: '100%', height: 120 },
    info: { padding: 12 },
    name: { fontWeight: '600', fontSize: 14 },
    company: { color: '#65676b', fontSize: 12, marginVertical: 4 },
    price: { color: '#0084ff', fontWeight: '800', fontSize: 16 }
});

export default MarketplaceScreen;
