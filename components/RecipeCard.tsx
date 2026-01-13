// components/RecipeCard.tsx

import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { AppColors } from '../constants/appColors';

// Não precisamos mais do 'id' aqui, pois o clique será controlado pela tela Home
type RecipeCardProps = {
  title: string;
  match: string;
  time: string;
  ingredients: string;
  imageUri: string;
};

const RecipeCard = ({ title, match, time, ingredients, imageUri }: RecipeCardProps) => (
  // Agora é apenas uma View, sem o Link
  <View style={styles.card}>
    <Image source={{ uri: imageUri }} style={styles.cardImage} />
    <View style={styles.cardBadge}>
      <Text style={styles.cardBadgeText}>{match}% Match</Text>
    </View>
    <Text style={styles.cardTitle}>{title}</Text>
    <View style={styles.cardInfo}>
      <Text style={styles.cardInfoText}>{time}</Text>
      <Text style={styles.cardInfoText}>{ingredients}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: AppColors.white,
    borderRadius: 12,
    marginBottom: 20,
    elevation: 4,
    shadowColor: AppColors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  cardImage: {
    width: '100%',
    height: 180,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  cardBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: AppColors.primary,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  cardBadgeText: {
    color: AppColors.white,
    fontWeight: 'bold',
    fontSize: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    paddingVertical: 10,
    paddingHorizontal: 15,
    color: AppColors.text,
  },
  cardInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingBottom: 15,
  },
  cardInfoText: {
    fontSize: 14,
    color: AppColors.secondary,
  },
});

export default RecipeCard;