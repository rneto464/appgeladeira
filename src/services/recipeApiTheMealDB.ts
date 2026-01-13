// Serviço alternativo usando TheMealDB API (gratuita, sem autenticação)
// Documentação: https://www.themealdb.com/api.php

const THEMEALDB_BASE_URL = 'https://www.themealdb.com/api/json/v1/1';

export interface Recipe {
  id: string;
  title: string;
  imageUri: string;
  time: string;
  match: string;
  ingredients?: string;
  requiredIngredients: { name: string; quantity: string }[];
  sourceUrl?: string;
  instructions?: string;
  category?: string;
  area?: string;
}

interface TheMealDBResponse {
  meals: {
    idMeal: string;
    strMeal: string;
    strDrinkAlternate: string | null;
    strCategory: string;
    strArea: string;
    strInstructions: string;
    strMealThumb: string;
    strTags: string | null;
    strYoutube: string | null;
    strIngredient1: string | null;
    strIngredient2: string | null;
    strIngredient3: string | null;
    strIngredient4: string | null;
    strIngredient5: string | null;
    strIngredient6: string | null;
    strIngredient7: string | null;
    strIngredient8: string | null;
    strIngredient9: string | null;
    strIngredient10: string | null;
    strIngredient11: string | null;
    strIngredient12: string | null;
    strIngredient13: string | null;
    strIngredient14: string | null;
    strIngredient15: string | null;
    strIngredient16: string | null;
    strIngredient17: string | null;
    strIngredient18: string | null;
    strIngredient19: string | null;
    strIngredient20: string | null;
    strMeasure1: string | null;
    strMeasure2: string | null;
    strMeasure3: string | null;
    strMeasure4: string | null;
    strMeasure5: string | null;
    strMeasure6: string | null;
    strMeasure7: string | null;
    strMeasure8: string | null;
    strMeasure9: string | null;
    strMeasure10: string | null;
    strMeasure11: string | null;
    strMeasure12: string | null;
    strMeasure13: string | null;
    strMeasure14: string | null;
    strMeasure15: string | null;
    strMeasure16: string | null;
    strMeasure17: string | null;
    strMeasure18: string | null;
    strMeasure19: string | null;
    strMeasure20: string | null;
    strSource: string | null;
  }[];
}

// Converte receita da API para o formato da aplicação
const convertMealToRecipe = (meal: TheMealDBResponse['meals'][0]): Recipe => {
  const ingredients: { name: string; quantity: string }[] = [];
  
  // Extrai ingredientes e medidas
  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}` as keyof typeof meal] as string | null;
    const measure = meal[`strMeasure${i}` as keyof typeof meal] as string | null;
    
    if (ingredient && ingredient.trim()) {
      ingredients.push({
        name: ingredient.trim(),
        quantity: (measure && measure.trim()) || '1'
      });
    }
  }
  
  return {
    id: `themealdb_${meal.idMeal}`,
    title: meal.strMeal,
    imageUri: meal.strMealThumb || 'https://via.placeholder.com/400x300?text=No+Image',
    time: 'N/A', // TheMealDB não fornece tempo
    match: '100',
    requiredIngredients: ingredients,
    sourceUrl: meal.strSource || undefined,
    instructions: meal.strInstructions,
    category: meal.strCategory,
    area: meal.strArea,
  };
};

// Busca receitas por nome
export const searchRecipesByName = async (name: string): Promise<Recipe[]> => {
  try {
    const url = `${THEMEALDB_BASE_URL}/search.php?s=${encodeURIComponent(name)}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }
    
    const data: TheMealDBResponse = await response.json();
    
    if (!data.meals) {
      return [];
    }
    
    return data.meals.map(convertMealToRecipe);
  } catch (error) {
    console.error('Erro ao buscar receitas:', error);
    return [];
  }
};

// Busca receitas por ingrediente
export const searchRecipesByIngredient = async (ingredient: string): Promise<Recipe[]> => {
  try {
    const url = `${THEMEALDB_BASE_URL}/filter.php?i=${encodeURIComponent(ingredient)}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (!data.meals) {
      return [];
    }
    
    // A API retorna apenas IDs e informações básicas, precisamos buscar detalhes
    const recipePromises = data.meals.slice(0, 10).map((meal: { idMeal: string }) =>
      fetch(`${THEMEALDB_BASE_URL}/lookup.php?i=${meal.idMeal}`)
        .then(res => res.json())
        .then((detailData: TheMealDBResponse) => detailData.meals?.[0])
    );
    
    const recipeDetails = await Promise.all(recipePromises);
    return recipeDetails.filter(Boolean).map(convertMealToRecipe);
  } catch (error) {
    console.error('Erro ao buscar receitas por ingrediente:', error);
    return [];
  }
};

// Busca receitas aleatórias
export const getRandomRecipes = async (count: number = 10): Promise<Recipe[]> => {
  try {
    // TheMealDB retorna apenas 1 receita aleatória por vez
    const promises = Array.from({ length: Math.min(count, 10) }, () =>
      fetch(`${THEMEALDB_BASE_URL}/random.php`)
        .then(res => res.json())
        .then((data: TheMealDBResponse) => data.meals?.[0])
    );
    
    const meals = await Promise.all(promises);
    return meals.filter(Boolean).map(convertMealToRecipe);
  } catch (error) {
    console.error('Erro ao buscar receitas aleatórias:', error);
    return [];
  }
};

// Busca receitas por categoria
export const searchRecipesByCategory = async (category: string): Promise<Recipe[]> => {
  try {
    const url = `${THEMEALDB_BASE_URL}/filter.php?c=${encodeURIComponent(category)}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (!data.meals) {
      return [];
    }
    
    // Busca detalhes das primeiras 10 receitas
    const recipePromises = data.meals.slice(0, 10).map((meal: { idMeal: string }) =>
      fetch(`${THEMEALDB_BASE_URL}/lookup.php?i=${meal.idMeal}`)
        .then(res => res.json())
        .then((detailData: TheMealDBResponse) => detailData.meals?.[0])
    );
    
    const recipeDetails = await Promise.all(recipePromises);
    return recipeDetails.filter(Boolean).map(convertMealToRecipe);
  } catch (error) {
    console.error('Erro ao buscar receitas por categoria:', error);
    return [];
  }
};


