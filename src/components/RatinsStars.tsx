import React from 'react';
import {View, StyleSheet} from 'react-native';
import {FontAwesome5} from '@react-native-vector-icons/fontawesome5';
import {colors} from '../utils/colors';

type RatingStarsProps = {
  rating: number;
};

type StarProps = {
  currentIndex: number;
  rating: number;
};

const Star = ({currentIndex, rating}: StarProps) => {
  const isFilled = rating >= currentIndex;

  return (
    <FontAwesome5
      name="star"
      iconStyle={isFilled ? 'solid' : 'regular'}
      color={colors.gold}
      size={15}
      style={styles.star}
    />
  );
};

const RatingStars = ({rating}: RatingStarsProps) => {
  let safeRating = Number(rating || 0);

  if (safeRating > 5) {
    safeRating = 5;
  }

  if (safeRating < 0) {
    safeRating = 0;
  }

  return (
    <View style={styles.container}>
      {[...Array(5)].map((_, i) => (
        <Star key={i} currentIndex={i + 1} rating={safeRating} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignSelf: 'baseline',
  },
  star: {
    marginRight: 2,
  },
});

export default RatingStars;