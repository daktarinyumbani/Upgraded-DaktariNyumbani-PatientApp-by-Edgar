import React from 'react';
import {View, Dimensions, StyleSheet} from 'react-native';
import {
  useNavigation,
  NavigationProp,
  NavigatorScreenParams,
} from '@react-navigation/native';

import TextView from '../../components/TextView';
import {colors} from '../../utils/colors';
import Card from '../../components/Card';
import {stripHtml, truncate} from '../../utils/utilts';
import {BlogImage} from './BlogImage';
import {RowView} from '../../components/Views';

const width = Dimensions.get('window').width;

type BlogStackParamList = {
  BlogPage: undefined;
  ViewBlog: {id: number};
};

type RootTabParamList = {
  Home: undefined;
  Blog: NavigatorScreenParams<BlogStackParamList>;
  Consultations: undefined;
  Account: undefined;
};

type BlogPost = {
  id: number;
  title: {
    rendered: string;
  };
  excerpt: {
    rendered: string;
  };
  _embedded?: {
    'wp:featuredmedia'?: Array<{
      source_url?: string;
    }>;
  };
};

type BlogSliderItemProps = {
  item: BlogPost;
};

const BlogSliderItem = ({item}: BlogSliderItemProps) => {
  const navigation = useNavigation<NavigationProp<RootTabParamList>>();

  const title = truncate(item.title.rendered, 45);
  const excerpt = truncate(stripHtml(item.excerpt.rendered), 150);
  const imageUrl = item._embedded?.['wp:featuredmedia']?.[0]?.source_url;

  const handlePress = () => {
    navigation.navigate('Blog', {
      screen: 'ViewBlog',
      params: {id: item.id},
    });
  };

  return (
    <Card
      width={width - 48}
      height={160}
      borderRadius={6}
      elevation={5}
      paddingVertical={0}
      paddingHorizontal={0}
      onPress={handlePress}>
      <RowView>
        <View style={styles.imageContainer}>
          {imageUrl ? (
            <BlogImage
              style={styles.image}
              source={{uri: imageUrl}}
              resizeMode="cover"
            />
          ) : (
            <BlogImage
              style={styles.image}
              source={require('../../../assets/images/blog-default.png')}
              resizeMode="cover"
            />
          )}
        </View>

        <View style={styles.contentContainer}>
          <TextView color={colors.darkGrey} type="pageSubHeading">
            {title}
          </TextView>

          <TextView color={colors.darkGrey} type="regular" fontSize={12}>
            {excerpt}
          </TextView>
        </View>
      </RowView>
    </Card>
  );
};

const styles = StyleSheet.create({
  imageContainer: {
    flex: 0.4,
  },
  image: {
    width: '100%',
    height: 160,
    borderRadius: 6,
  },
  contentContainer: {
    flex: 0.6,
    paddingVertical: 5,
    paddingHorizontal: 8,
    alignItems: 'flex-start',
  },
});

export default BlogSliderItem;