import { Stack, useLocalSearchParams } from 'expo-router';
import { doc, getDoc } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Recipe } from '../(tabs)';
import { db } from '../../src/config/firebase';
import { AppColors } from '../../constants/appColors';

export default function RecipeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    const fetchRecipe = async () => {
      setIsLoading(true);
      try {
        const recipeDocRef = doc(db, 'recipes', id);
        const docSnap = await getDoc(recipeDocRef);

        if (docSnap.exists()) {
          setRecipe(docSnap.data() as Recipe);
        } else {
          console.log("Nenhum documento encontrado com esse ID!");
        }
      } catch (error) {
        console.error("Erro ao buscar a receita:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecipe();
  }, [id]);

  if (isLoading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={AppColors.primary} />
      </View>
    );
  }

  if (!recipe) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.errorText}>Receita não encontrada.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Stack.Screen options={{ title: recipe.title ?? 'Receita' }} />
      <Image source={{ uri: recipe.imageUri }} style={styles.image} />
      
      <View style={styles.detailsContainer}>
        <Text style={styles.title}>{recipe.title}</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoText}>Tempo: {recipe.time}</Text>
          <Text style={styles.infoText}>Match: {recipe.match}%</Text>
        </View>

        <Text style={styles.ingredientsTitle}>Ingredientes Necessários</Text>
        {recipe.requiredIngredients.map((ingredient, index) => (
          <View key={index} style={styles.ingredientItem}>
            <Text style={styles.ingredientName}>{ingredient.name}</Text>
            <Text style={styles.ingredientQuantity}>{ingredient.quantity}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

// ESTILOS CORRIGIDOS ABAIXO
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: 300,
  },
  detailsContainer: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: AppColors.text,
    marginBottom: 10,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  infoText: {
    fontSize: 16,
    color: AppColors.secondary,
  },
  ingredientsTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: AppColors.text,
    marginBottom: 15,
    borderTopWidth: 1,
    borderTopColor: AppColors.secondary,
    paddingTop: 15,
  },
  ingredientItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.lightGrey,
  },
  ingredientName: {
    flex: 1,
    marginRight: 8,
    fontSize: 18,
    color: AppColors.text,
    textTransform: 'capitalize',
  },
  ingredientQuantity: {
    fontSize: 18,
    color: AppColors.secondary,
  },
  errorText: {
    fontSize: 18,
    color: AppColors.accent,
  },
});