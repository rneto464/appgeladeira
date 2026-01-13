// app/(tabs)/geladeira.tsx

import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppColors } from '../../constants/appColors';

// Vamos criar dados de exemplo para simular os ingredientes na geladeira
const myIngredients = [
  { id: '1', name: 'Ovos', quantity: '6 unidades' },
  { id: '2', name: 'Leite', quantity: '500 ml' },
  { id: '3', name: 'Queijo Mussarela', quantity: '150g' },
  { id: '4', name: 'Tomate', quantity: '3 unidades' },
  { id: '5', name: 'Manteiga', quantity: '1 pote' },
  { id: '6', name: 'Pão de Forma', quantity: '1 pacote' },
];

export default function GeladeiraScreen() {
  // Esta função define como cada item da lista será renderizado
  const renderIngredient = ({ item }: { item: typeof myIngredients[0] }) => (
    <View style={styles.ingredientItem}>
      <MaterialCommunityIcons name="food-variant" size={24} color={AppColors.primary} />
      <View style={styles.ingredientTextContainer}>
        <Text style={styles.ingredientName}>{item.name}</Text>
        <Text style={styles.ingredientQuantity}>{item.quantity}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>Itens na sua Geladeira</Text>
        <FlatList
          data={myIngredients}
          renderItem={renderIngredient}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    marginTop: 50,
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    color: AppColors.text,
  },
  listContent: {
    paddingBottom: 20,
  },
  ingredientItem: {
    backgroundColor: AppColors.white,
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: AppColors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  ingredientTextContainer: {
    marginLeft: 15,
  },
  ingredientName: {
    fontSize: 18,
    fontWeight: '600',
    color: AppColors.text,
  },
  ingredientQuantity: {
    fontSize: 14,
    color: AppColors.secondary,
    marginTop: 2,
  },
});