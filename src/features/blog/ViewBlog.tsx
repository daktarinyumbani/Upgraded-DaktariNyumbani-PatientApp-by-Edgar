import React, {useEffect, useState, useCallback} from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  View,
  useWindowDimensions,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import RenderHTML from 'react-native-render-html';
import IframeRenderer, {iframeModel} from '@native-html/iframe-plugin';
import WebView from 'react-native-webview';
import {useSelector} from 'react-redux';

import {useAppDispatch, RootState} from '../../app/store';
import {PageContainer} from '../../components/PageContainer';
import {BasicView} from '../../components/BasicView';
import TextView from '../../components/TextView';
import {colors} from '../../utils/colors';
import {globalStyles} from '../../style/global';
import {BlogImage} from '../../components/blog/BlogImage';
import {getPost} from './blogSlice';

const renderers = {
  iframe: IframeRenderer,
};

const customHTMLElementModels = {
  iframe: iframeModel,
};

function ViewBlog({route}: any) {
  const dispatch = useAppDispatch();
  const {id} = route.params;
  const {width} = useWindowDimensions();

  const {loading, post} = useSelector((state: RootState) => state.blog);
  const [refreshing, setRefreshing] = useState(false);

  const loadPost = useCallback(async () => {
    await dispatch(getPost({id}));
  }, [dispatch, id]);

  useEffect(() => {
    loadPost();
  }, [loadPost]);

  const onRefresh = useCallback(async () => {
    try {
      setRefreshing(true);
      await loadPost();
    } finally {
      setRefreshing(false);
    }
  }, [loadPost]);

  const blogPicture =
    post?._embedded?.['wp:featuredmedia']?.[0]?.source_url || '';

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        <PageContainer>
          {loading && !refreshing ? (
            <BasicView style={globalStyles.marginTop30}>
              <ActivityIndicator size={30} color={colors.secondaryOrange} />
            </BasicView>
          ) : null}

          {post ? (
            <>
              <BlogImage
                style={styles.blogImage}
                source={{uri: blogPicture}}
                resizeMode="cover"
              />

              <BasicView>
                <View style={styles.contentWrapper}>
                  <TextView color={colors.primaryBlue} type="pageSubHeading">
                    {post?.title?.rendered}
                  </TextView>

                  {post?.content?.rendered ? (
                    <View style={globalStyles.marginTop20}>
                      <RenderHTML
                        renderers={renderers}
                        WebView={WebView}
                        customHTMLElementModels={customHTMLElementModels}
                        renderersProps={{
                          iframe: {
                            scalesPageToFit: true,
                            webViewProps: {},
                          },
                        }}
                        contentWidth={width}
                        source={{html: post.content.rendered}}
                      />
                    </View>
                  ) : null}
                </View>
              </BasicView>
            </>
          ) : null}
        </PageContainer>
      </ScrollView>
    </SafeAreaView>
  );
}

export default ViewBlog;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  blogImage: {
    width: '100%',
    height: 200,
    borderRadius: 4,
  },
  contentWrapper: {
    width: '100%',
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
});