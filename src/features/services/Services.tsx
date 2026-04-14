import React, {useEffect, useState} from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import {useSelector} from 'react-redux';
import {RootState, useAppDispatch} from '../../app/store';

import {PageContainer} from '../../components/PageContainer';
import {BasicView} from '../../components/BasicView';
import TextView from '../../components/TextView';
import {colors} from '../../utils/colors';

import GooglePlacesInput from '../../components/GooglePlacesInput';
import {globalStyles} from '../../style/global';
import BlogSliderItem from '../../components/blog/BlogSliderItem';
import Button from '../../components/Button';
import {ButtonText} from '../../components/ButtonText';
import List from '../../components/list/List';
import {getPostsByCategoryId} from '../blog/blogSlice';
import {services} from '../../utils/app-services';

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

function Services({navigation}: any) {
  const dispatch = useAppDispatch();

  const {loading, categoryPosts} = useSelector((state: RootState) => state.blog);

  const [location, setLocation] = useState<any>(null);

  useEffect(() => {
    dispatch(getPostsByCategoryId({id: 2}));
  }, [dispatch]);

  const renderBlogItem = ({item}: {item: BlogPost}) => {
    return <BlogSliderItem item={item} />;
  };

  return (
    <SafeAreaView style={{flex: 1}}>
      <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled">
        <PageContainer>
          <BasicView style={globalStyles.marginTop30}>
            <TextView lineHeight={35} color={colors.darkGrey} type="tabHeading">
              Choose the{'\n'}
              <TextView
                type="semiBold"
                color={colors.primaryBlue}
                fontSize={30}>
                Doctor
              </TextView>{' '}
              you want
            </TextView>
          </BasicView>

          <BasicView style={globalStyles.marginTop20}>
            <GooglePlacesInput
              placeholder="What's your location?"
              setLocation={setLocation}
            />
          </BasicView>

          <BasicView style={globalStyles.marginTop20}>
            <TextView color={colors.darkGrey} type="pageSubHeading">
              Your next appointment
            </TextView>

            <List data={[]} renderItem={() => <View />} />

            <TextView
              color={colors.darkGrey}
              type="regular"
              fontSize={10}
              align="center">
              No appointment set. Set one now.
            </TextView>

            <Button
              loading={false}
              onPress={() => {
                navigation.navigate('SearchStack', {
                  screen: 'Search',
                  params: {
                    currentService: services[0],
                    location,
                  },
                });
              }}>
              <ButtonText>Browse Services</ButtonText>
            </Button>
          </BasicView>

          <BasicView style={globalStyles.marginTop20}>
            <TextView color={colors.darkGrey} type="pageSubHeading">
              Daktari TV
            </TextView>
          </BasicView>

          <View>
            {loading && (
              <BasicView style={globalStyles.marginTop30}>
                <ActivityIndicator size={30} color={colors.secondaryOrange} />
              </BasicView>
            )}

            {!!categoryPosts?.length && (
              <FlatList
                data={categoryPosts as BlogPost[]}
                keyExtractor={(item, index) =>
                  String(item?.id ?? `blog-${index}`)
                }
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{paddingRight: 16}}
                ItemSeparatorComponent={() => <View style={{width: 12}} />}
                renderItem={renderBlogItem}
              />
            )}
          </View>
        </PageContainer>
      </ScrollView>
    </SafeAreaView>
  );
}

export default Services;