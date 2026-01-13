// Serviço para buscar receitas da API Edamam
// Você pode obter uma API key gratuita em: https://www.edamam.com/
// 
// ALTERNATIVA: Use src/services/recipeApiTheMealDB.ts para uma API gratuita sem autenticação

const EDAMAM_APP_ID = process.env.EXPO_PUBLIC_EDAMAM_APP_ID || 'YOUR_APP_ID'; // Substitua pela sua App ID
const EDAMAM_APP_KEY = process.env.EXPO_PUBLIC_EDAMAM_APP_KEY || 'YOUR_APP_KEY'; // Substitua pela sua App Key
const EDAMAM_BASE_URL = 'https://api.edamam.com/api/recipes/v2';

export interface RecipeApiResponse {
  hits: {
    recipe: {
      uri: string;
      label: string;
      image: string;
      source: string;
      url: string;
      shareAs: string;
      yield: number;
      dietLabels: string[];
      healthLabels: string[];
      cautions: string[];
      ingredientLines: string[];
      ingredients: {
        text: string;
        quantity: number;
        measure: string;
        food: string;
        weight: number;
        foodCategory: string;
        foodId: string;
        image: string;
      }[];
      calories: number;
      totalWeight: number;
      totalTime: number;
      cuisineType: string[];
      mealType: string[];
      dishType: string[];
    };
  }[];
  _links: {
    next?: {
      href: string;
      title: string;
    };
  };
}

export interface Recipe {
  id: string;
  title: string;
  imageUri: string;
  time: string;
  match: string;
  ingredients?: string;
  requiredIngredients: { name: string; quantity: string }[];
  sourceUrl?: string;
  calories?: number;
  servings?: number;
}

// Converte ingredientes da API para o formato da aplicação
const parseIngredients = (ingredientLines: string[]): { name: string; quantity: string }[] => {
  return ingredientLines.map(ing => {
    // Tenta extrair nome e quantidade do ingrediente
    const parts = ing.split(',');
    const firstPart = parts[0].trim();
    const match = firstPart.match(/^([\d\s\/\.]+)?\s*(.+)$/);
    
    if (match) {
      const quantity = match[1]?.trim() || '1';
      const name = match[2]?.trim() || firstPart;
      return { name, quantity };
    }
    
    return { name: firstPart, quantity: '1' };
  });
};

// Converte receita da API para o formato da aplicação
const convertApiRecipeToAppRecipe = (apiRecipe: RecipeApiResponse['hits'][0]['recipe'], index: number): Recipe => {
  const ingredients = parseIngredients(apiRecipe.ingredientLines);
  
  return {
    id: `edamam_${apiRecipe.uri.split('#recipe_')[1] || index}`,
    title: apiRecipe.label,
    imageUri: apiRecipe.image || 'https://via.placeholder.com/400x300?text=No+Image',
    time: apiRecipe.totalTime > 0 ? `${apiRecipe.totalTime} min` : 'N/A',
    match: '100', // API não fornece match, então usamos 100%
    requiredIngredients: ingredients,
    sourceUrl: apiRecipe.url,
    calories: Math.round(apiRecipe.calories),
    servings: apiRecipe.yield,
  };
};

// Busca receitas por ingredientes
export const searchRecipesByIngredients = async (ingredients: string[]): Promise<Recipe[]> => {
  if (!EDAMAM_APP_ID || EDAMAM_APP_ID === 'YOUR_APP_ID') {
    console.warn('Edamam API credentials not configured. Please set EDAMAM_APP_ID and EDAMAM_APP_KEY');
    return [];
  }

  try {
    const query = ingredients.join(',');
    const url = `${EDAMAM_BASE_URL}?type=public&q=${encodeURIComponent(query)}&app_id=${EDAMAM_APP_ID}&app_key=${EDAMAM_APP_KEY}&to=20`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }
    
    const data: RecipeApiResponse = await response.json();
    
    return data.hits.map((hit, index) => convertApiRecipeToAppRecipe(hit.recipe, index));
  } catch (error) {
    console.error('Erro ao buscar receitas da API:', error);
    return [];
  }
};

// Busca receitas por termo de busca
export const searchRecipesByQuery = async (query: string): Promise<Recipe[]> => {
  if (!EDAMAM_APP_ID || EDAMAM_APP_ID === 'YOUR_APP_ID') {
    console.warn('Edamam API credentials not configured. Please set EDAMAM_APP_ID and EDAMAM_APP_KEY');
    return [];
  }

  try {
    const url = `${EDAMAM_BASE_URL}?type=public&q=${encodeURIComponent(query)}&app_id=${EDAMAM_APP_ID}&app_key=${EDAMAM_APP_KEY}&to=20`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }
    
    const data: RecipeApiResponse = await response.json();
    
    return data.hits.map((hit, index) => convertApiRecipeToAppRecipe(hit.recipe, index));
  } catch (error) {
    console.error('Erro ao buscar receitas da API:', error);
    return [];
  }
};

// Busca receitas aleatórias
export const getRandomRecipes = async (count: number = 10): Promise<Recipe[]> => {
  if (!EDAMAM_APP_ID || EDAMAM_APP_ID === 'YOUR_APP_ID') {
    console.warn('Edamam API credentials not configured. Please set EDAMAM_APP_ID and EDAMAM_APP_KEY');
    return [];
  }

  try {
    // Busca por termos comuns para obter receitas variadas
    const randomTerms = ['chicken', 'pasta', 'salad', 'dessert', 'soup', 'bread', 'cake', 'pizza'];
    const randomTerm = randomTerms[Math.floor(Math.random() * randomTerms.length)];
    
    const url = `${EDAMAM_BASE_URL}?type=public&q=${randomTerm}&app_id=${EDAMAM_APP_ID}&app_key=${EDAMAM_APP_KEY}&to=${count}`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }
    
    const data: RecipeApiResponse = await response.json();
    
    return data.hits.map((hit, index) => convertApiRecipeToAppRecipe(hit.recipe, index));
  } catch (error) {
    console.error('Erro ao buscar receitas aleatórias da API:', error);
    return [];
  }
};

