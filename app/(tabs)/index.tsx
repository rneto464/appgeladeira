import { MaterialCommunityIcons } from '@expo/vector-icons';
import { launchImageLibraryAsync, requestMediaLibraryPermissionsAsync } from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ImageBackground, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import RecipeCard from '../../components/RecipeCard';
import { AppColors } from '../../constants/appColors';

import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../src/config/firebase';
// Usando TheMealDB (gratuita, sem autenticação)
// Para usar Edamam, descomente a linha abaixo e comente esta
import { setTempImage } from '@/src/services/tempImageStore';
import { getRandomRecipes, searchRecipesByIngredient, searchRecipesByName } from '../../src/services/recipeApiTheMealDB';
// import { searchRecipesByQuery, searchRecipesByIngredients, getRandomRecipes } from '../../src/services/recipeApi';

export type Recipe = {
  id: string;
  title: string;
  match: string;
  time: string;
  ingredients?: string; 
  imageUri: string;
  requiredIngredients: { name: string; quantity: string }[];
};

export default function HomeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ foundIngredients?: string }>();
  
  const [isLoading, setIsLoading] = useState(true);
  const [allRecipes, setAllRecipes] = useState<Recipe[]>([]);
  const [searchText, setSearchText] = useState('');
  const [filteredRecipes, setFilteredRecipes] = useState<Recipe[]>([]);

  useEffect(() => {
    const fetchRecipes = async () => {
      setIsLoading(true);
      try {
        // Primeiro tenta buscar do Firebase
        const recipesCollection = collection(db, 'recipes');
        const recipeSnapshot = await getDocs(recipesCollection);
        let recipesList = recipeSnapshot.docs.map(doc => ({
          ...(doc.data() as Omit<Recipe, 'id'>), 
          id: doc.id,
        }));
        
        // Se não houver receitas no Firebase, busca da API
        if (recipesList.length === 0) {
          console.log('Nenhuma receita no Firebase, buscando da API...');
          const apiRecipes = await getRandomRecipes(10);
          recipesList = apiRecipes;
        }
        
        setAllRecipes(recipesList);
        setFilteredRecipes(recipesList);
        
      } catch (error) {
        console.error("Erro ao buscar receitas: ", error);
        // Em caso de erro, tenta buscar da API como fallback
        try {
          const apiRecipes = await getRandomRecipes(10);
          setAllRecipes(apiRecipes);
          setFilteredRecipes(apiRecipes);
        } catch (apiError) {
          console.error("Erro ao buscar receitas da API: ", apiError);
          alert("Não foi possível carregar as receitas.");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecipes();
  }, []);

  useEffect(() => {
    const filterRecipes = async () => {
      if (!params.foundIngredients) {
        const recipesWithoutMatch = allRecipes.map(recipe => ({ ...recipe, ingredients: '' }));
        if (searchText === '') {
          setFilteredRecipes(recipesWithoutMatch);
        } else {
          // Primeiro filtra as receitas locais
          const normalizedSearchText = searchText.toLowerCase();
          const textFiltered = recipesWithoutMatch.filter(recipe => {
            const titleMatch = recipe.title.toLowerCase().includes(normalizedSearchText);
            const ingredientMatch = recipe.requiredIngredients.some(ing =>
              ing.name.toLowerCase().includes(normalizedSearchText)
            );
            return titleMatch || ingredientMatch;
          });
          
          // Se houver poucos resultados, busca na API
          if (textFiltered.length < 5 && searchText.length > 2) {
            setIsLoading(true);
            try {
              const apiRecipes = await searchRecipesByName(searchText);
              const apiRecipesFormatted = apiRecipes.map(recipe => ({ ...recipe, ingredients: '' }));
              setFilteredRecipes([...textFiltered, ...apiRecipesFormatted]);
            } catch (error) {
              console.error('Erro ao buscar receitas da API:', error);
              setFilteredRecipes(textFiltered);
            } finally {
              setIsLoading(false);
            }
          } else {
            setFilteredRecipes(textFiltered);
          }
        }
        return;
      }

      const userIngredients: string[] = JSON.parse(params.foundIngredients);
      
      // Primeiro filtra receitas locais
      const possibleRecipes = allRecipes.filter(recipe => {
        return recipe.requiredIngredients.every(required =>
          userIngredients.some(owned => owned.toLowerCase().includes(required.name.toLowerCase()))
        );
      });

      const recipesWithMatchString = possibleRecipes.map(recipe => {
        const totalRequired = recipe.requiredIngredients.length;
        let userHasCount = 0;
        recipe.requiredIngredients.forEach(required => {
          if (userIngredients.some(owned => owned.toLowerCase().includes(required.name.toLowerCase()))) {
            userHasCount++;
          }
        });
        
        return {
          ...recipe,
          ingredients: `Usa ${userHasCount} / ${totalRequired} ingredientes`
        };
      });

      // Se houver poucos resultados, busca na API com os ingredientes
      if (recipesWithMatchString.length < 5 && userIngredients.length > 0) {
        setIsLoading(true);
        try {
          // Busca receitas para cada ingrediente e combina resultados
          const apiRecipesPromises = userIngredients.slice(0, 3).map(ing => 
            searchRecipesByIngredient(ing)
          );
          const apiRecipesArrays = await Promise.all(apiRecipesPromises);
          const apiRecipes = apiRecipesArrays.flat();
          
          // Remove duplicatas
          const uniqueApiRecipes = apiRecipes.filter((recipe, index, self) =>
            index === self.findIndex(r => r.id === recipe.id)
          );
          
          const apiRecipesWithMatch = uniqueApiRecipes.map(recipe => {
            const totalRequired = recipe.requiredIngredients.length;
            let userHasCount = 0;
            recipe.requiredIngredients.forEach(required => {
              if (userIngredients.some(owned => owned.toLowerCase().includes(required.name.toLowerCase()))) {
                userHasCount++;
              }
            });
            
            return {
              ...recipe,
              ingredients: `Usa ${userHasCount} / ${totalRequired} ingredientes`
            };
          });
          setFilteredRecipes([...recipesWithMatchString, ...apiRecipesWithMatch]);
        } catch (error) {
          console.error('Erro ao buscar receitas da API:', error);
          setFilteredRecipes(recipesWithMatchString);
        } finally {
          setIsLoading(false);
        }
      } else {
        setFilteredRecipes(recipesWithMatchString);
      }
    };

    filterRecipes();
  }, [searchText, params.foundIngredients, allRecipes]);

  const handleScanPress = async () => {
    const { status } = await requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      alert('Desculpe, precisamos da permissão da galeria para isso funcionar!');
      return;
    }

    const result = await launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled) {
      const asset = result.assets[0];
      setTempImage({ uri: asset.uri, base64: asset.base64 });
      console.log('Imagem selecionada com sucesso:', asset.uri);
      router.push('/scan');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.scrollView}>
        <ImageBackground source={{ uri: 'https://images.unsplash.com/photo-1579954115545-a95591f28bfc?q=80&w=2940&auto=format&fit=crop' }} style={styles.heroSection}>
          <View style={styles.heroOverlay} />
          <Text style={styles.heroTitle}>Fotografe sua geladeira → Receba receitas agora</Text>
          <TouchableOpacity style={styles.mainCta} onPress={handleScanPress}>
            <Text style={styles.mainCtaText}>📷 Iniciar Scan</Text>
          </TouchableOpacity>
        </ImageBackground>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Como Funciona?</Text>
          <View style={styles.howItWorksBox}>
            <Text style={styles.howItWorksText}>1. Escaneie seus ingredientes</Text>
            <Text style={styles.howItWorksText}>2. Nossa IA analisa tudo</Text>
            <Text style={styles.howItWorksText}>3. Receba receitas deliciosas!</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.searchContainer}>
            <MaterialCommunityIcons name="magnify" size={24} color={AppColors.grey} style={styles.searchIcon} />
            <TextInput style={styles.searchInput} placeholder="Buscar por nome ou ingrediente..." placeholderTextColor={AppColors.grey} value={searchText} onChangeText={setSearchText} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sugestões Para Você</Text>
          {isLoading ? (
            <ActivityIndicator size="large" color={AppColors.primary} style={{ marginTop: 20 }}/>
          ) : filteredRecipes.length > 0 ? (
            filteredRecipes.map(recipe => (
              <TouchableOpacity
                key={recipe.id}
                onPress={() => router.push({
                  pathname: '/recipe/[id]',
                  params: { id: recipe.id, title: recipe.title, imageUri: recipe.imageUri }
                })}
              >
                <RecipeCard
                  title={recipe.title}
                  match={recipe.match}
                  time={recipe.time}
                  ingredients={recipe.ingredients ?? ''}
                  imageUri={recipe.imageUri}
                />
              </TouchableOpacity>
            ))
          ) : (
            <Text style={styles.noResultsText}>Nenhuma receita encontrada.</Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: AppColors.background },
  scrollView: { flex: 1 },
  heroSection: { height: 350, justifyContent: 'center', alignItems: 'center' },
  heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0, 0, 0, 0.5)' },
  heroTitle: { fontSize: 32, fontWeight: 'bold', color: AppColors.white, textAlign: 'center', paddingHorizontal: 20 },
  mainCta: { 
    backgroundColor: AppColors.primary,
    paddingVertical: 15, 
    paddingHorizontal: 35, 
    borderRadius: 30, 
    marginTop: 25, 
    elevation: 3 
  },
  mainCtaText: { color: AppColors.white, fontSize: 18, fontWeight: 'bold' },
  section: { paddingHorizontal: 20, paddingTop: 20 },
  sectionTitle: { 
    fontSize: 22, 
    fontWeight: 'bold', 
    color: AppColors.text,
    marginBottom: 15, 
  },
  howItWorksBox: { 
    backgroundColor: AppColors.white,
    padding: 20, 
    borderRadius: 12, 
    elevation: 2, 
  },
  howItWorksText: { 
    fontSize: 16, 
    color: AppColors.text,
    marginBottom: 10, 
  },
  searchContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: AppColors.white, 
    borderRadius: 12, 
    paddingHorizontal: 15, 
    elevation: 2, 
    shadowColor: AppColors.black, 
    shadowOffset: { width: 0, height: 1 }, 
    shadowOpacity: 0.1, 
    shadowRadius: 2, 
  },
  searchIcon: { marginRight: 10 },
  searchInput: { 
    flex: 1, 
    height: 50, 
    fontSize: 16, 
    color: AppColors.text, 
  },
  noResultsText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    color: AppColors.secondary,
  }
});