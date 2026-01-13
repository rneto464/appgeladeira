# Configuração da API de Receitas

Esta aplicação está configurada para usar a **TheMealDB API** (gratuita, sem autenticação) por padrão.

## TheMealDB (Padrão - Sem Configuração Necessária)

A aplicação já está configurada para usar a TheMealDB, que é:
- ✅ **100% Gratuita**
- ✅ **Sem necessidade de autenticação**
- ✅ **Sem limites de requisições**
- ✅ **Pronta para usar imediatamente**

A API já está funcionando! Não é necessário fazer nenhuma configuração.

### Funcionalidades Disponíveis:
- Buscar receitas por nome
- Buscar receitas por ingrediente
- Obter receitas aleatórias
- Buscar por categoria
- Ver instruções completas de preparo

---

## Alternativa: Edamam Recipe Search API

Se preferir usar a **Edamam API** (que oferece mais informações nutricionais), siga os passos abaixo:

### Como obter as credenciais da API

1. Acesse [https://www.edamam.com/](https://www.edamam.com/)
2. Crie uma conta gratuita
3. Vá para o Dashboard e crie uma nova aplicação
4. Copie o **Application ID** e o **Application Key**

### Configuração

1. Abra o arquivo `app/(tabs)/index.tsx`
2. Comente a linha do TheMealDB e descomente a linha do Edamam:
```typescript
// Comente esta linha:
// import { searchRecipesByName, searchRecipesByIngredient, getRandomRecipes } from '../../src/services/recipeApiTheMealDB';

// Descomente esta linha:
import { searchRecipesByQuery, searchRecipesByIngredients, getRandomRecipes } from '../../src/services/recipeApi';
```

3. Abra o arquivo `src/services/recipeApi.ts`
4. Substitua as credenciais:
```typescript
const EDAMAM_APP_ID = 'seu-app-id-aqui';
const EDAMAM_APP_KEY = 'sua-app-key-aqui';
```

Ou use variáveis de ambiente:
```typescript
const EDAMAM_APP_ID = process.env.EXPO_PUBLIC_EDAMAM_APP_ID || 'YOUR_APP_ID';
const EDAMAM_APP_KEY = process.env.EXPO_PUBLIC_EDAMAM_APP_KEY || 'YOUR_APP_KEY';
```

### Limites do Plano Gratuito Edamam

- Até 5.000 requisições por mês
- 10 receitas por requisição

---

## Outras Alternativas

Se preferir usar outra API, você pode criar um novo serviço em `src/services/` baseado nos exemplos existentes:
- **Spoonacular API** (https://spoonacular.com/food-api)
- **Recipe Puppy** (http://www.recipepuppy.com/about/api/) - Gratuita, sem autenticação

