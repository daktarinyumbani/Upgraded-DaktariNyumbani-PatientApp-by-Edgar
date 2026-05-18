import React, {useEffect, useState, useCallback} from 'react';
import {
  SafeAreaView,
  View,
  Dimensions,
  ActivityIndicator,
  FlatList,
  StyleSheet,
} from 'react-native';
import {useSelector} from 'react-redux';

import {useAppDispatch, RootState} from '../../app/store';
import {PageContainer} from '../../components/PageContainer';
import {BasicView} from '../../components/BasicView';
import TextView from '../../components/TextView';
import {colors} from '../../utils/colors';
import {globalStyles} from '../../style/global';
import Card from '../../components/Card';
import {BlogImage} from '../../components/blog/BlogImage';
import {getPosts} from './blogSlice';
import {stripHtml, truncate} from '../../utils/utilts';

const width = Dimensions.get('window').width;

interface BlogPost {
  id: number | string;
  title?: {
    rendered?: string;
  };
  excerpt?: {
    rendered?: string;
  };
  _embedded?: {
    ['wp:featuredmedia']?: Array<{
      source_url?: string;
    }>;
  };
}

function Blog({navigation}: any) {
  const dispatch = useAppDispatch();

  const {loading, posts} = useSelector((state: RootState) => state.blog);
  const [refreshing, setRefreshing] = useState(false);

  const loadPosts = useCallback(async () => {
    await dispatch(getPosts());
  }, [dispatch]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const onRefresh = useCallback(async () => {
    try {
      setRefreshing(true);
      await loadPosts();
    } finally {
      setRefreshing(false);
    }
  }, [loadPosts]);

  const renderBlogPostItem = ({item}: {item: BlogPost}) => {
    const title = truncate(item?.title?.rendered || '', 30);
    const excerpt = truncate(stripHtml(item?.excerpt?.rendered || ''), 120);
    const imageUri = item?._embedded?.['wp:featuredmedia']?.[0]?.source_url;

    return (
      <Card
        width={(width - 32) / 2}
        height={180}
        paddingHorizontal={0}
        paddingVertical={0}
        marginVertical={10}
        marginHorizontal={8}
        borderRadius={8}
        elevation={8}
        justifyContent="flex-start"
        onPress={() => {
          navigation.navigate('ViewBlog', {id: item.id});
        }}>
        <BlogImage
          style={styles.blogImage}
          source={{
            uri: imageUri,
          }}
          resizeMode="cover"
        />

        <View style={styles.blogContent}>
          <TextView color={colors.darkGrey} type="pageSubHeading">
            {title}
          </TextView>

          <TextView color={colors.darkGrey} type="regular" fontSize={12}>
            {excerpt}
          </TextView>
        </View>
      </Card>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <PageContainer>
        <BasicView style={globalStyles.marginTop30}>
          <TextView type="semiBold" color={colors.primaryBlue} fontSize={30}>
            Blog
          </TextView>
        </BasicView>

        {loading && !refreshing ? (
          <BasicView style={globalStyles.marginTop30}>
            <ActivityIndicator size={30} color={colors.secondaryOrange} />
          </BasicView>
        ) : null}

        <FlatList
          style={styles.list}
          contentContainerStyle={styles.listContent}
          data={posts as BlogPost[]}
          keyExtractor={item => String(item.id)}
          renderItem={renderBlogPostItem}
          horizontal={false}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={onRefresh}
        />
      </PageContainer>
    </SafeAreaView>
  );
}

export default Blog;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  list: {
    width,
  },
  listContent: {
    paddingBottom: 20,
  },
  blogImage: {
    width: '100%',
    height: 160,
    borderRadius: 6,
  },
  blogContent: {
    width: '100%',
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
});