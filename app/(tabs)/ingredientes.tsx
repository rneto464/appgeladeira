import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppColors } from '../../constants/appColors';

export default function IngredientsScreen() {
  const router = useRouter();
  const [ingredients, setIngredients] = useState<string[]>(['ovos', 'queijo', 'tomate']); // Começamos com alguns exemplos
  const [text, setText] = useState('');

  const handleAddIngredient = () => {
    if (text.trim().length > 0) {
      setIngredients(prev => [...prev, text.trim().toLowerCase()]);
      setText(''); // Limpa o campo de texto
    }
  };

  const handleRemoveIngredient = (ingredientToRemove: string) => {
    setIngredients(prev => prev.filter(item => item !== ingredientToRemove));
  };

  const handleFindRecipes = () => {
    if (ingredients.length === 0) {
      Alert.alert("Lista Vazia", "Adicione pelo menos um ingrediente para buscar receitas.");
      return;
    }
    router.push({
      pathname: '/',
      params: { foundIngredients: JSON.stringify(ingredients) }
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Meus Ingredientes</Text>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          placeholder="Digite um ingrediente..."
          placeholderTextColor={AppColors.secondary}
          value={text}
          onChangeText={setText}
        />
        <TouchableOpacity style={styles.addButton} onPress={handleAddIngredient}>
          <Text style={styles.addButtonText}>Adicionar</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={ingredients}
        keyExtractor={(item, index) => item + index}
        renderItem={({ item }) => (
          <View style={styles.ingredientItem}>
            <Text style={styles.ingredientText}>{item}</Text>
            <TouchableOpacity onPress={() => handleRemoveIngredient(item)}>
              <MaterialCommunityIcons name="close-circle" size={24} color={AppColors.accent} />
            </TouchableOpacity>
          </View>
        )}
        style={styles.list}
      />

      <TouchableOpacity style={styles.mainCta} onPress={handleFindRecipes}>
        <Text style={styles.mainCtaText}>Encontrar Receitas</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.background,
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: AppColors.text,
    textAlign: 'center',
    marginBottom: 20,
  },
  inputContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  textInput: {
    flex: 1,
    height: 50,
    backgroundColor: AppColors.white,
    borderRadius: 10,
    paddingHorizontal: 15,
    fontSize: 16,
    color: AppColors.text,
    marginRight: 10,
  },
  addButton: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: AppColors.primary,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  addButtonText: {
    color: AppColors.white,
    fontWeight: 'bold',
    fontSize: 16,
  },
  list: {
    flex: 1,
  },
  ingredientItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: AppColors.white,
    borderRadius: 10,
    marginBottom: 10,
  },
  ingredientText: {
    fontSize: 18,
    color: AppColors.text,
    textTransform: 'capitalize',
  },
  mainCta: {
    backgroundColor: AppColors.primary,
    paddingVertical: 15,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  mainCtaText: {
    color: AppColors.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
});