import React, {useEffect, useRef, useState, useCallback} from 'react';
import {
  View,
  FlatList,
  Dimensions,
  ScrollView,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';

import {useAppDispatch} from '../../app/store';
import {PageContainer} from '../../components/PageContainer';
import {BasicView} from '../../components/BasicView';
import TextView from '../../components/TextView';
import Card from '../../components/Card';
import {services} from '../../utils/app-services';
import {getPosts} from '../blog/blogSlice';

const width = Dimensions.get('window').width;
const CARD_WIDTH = width / 3 - 24;
const CARD_MARGIN = 8;
const ITEM_SIZE = CARD_WIDTH + CARD_MARGIN * 2;

type SolidIconName = Extract<
  React.ComponentProps<typeof FontAwesome5>,
  {iconStyle: 'solid'}
>['name'];

type ServiceItem = {
  key: string;
  name: string;
  icon: string;
  color: string;
};

const palette = {
  background: '#F6FAFF',
  white: '#FFFFFF',
  primaryBlue: '#1D4ED8',
  deepBlue: '#163EAA',
  lightBlue: '#EAF2FF',
  softBlue: '#F4F8FF',
  primaryOrange: '#F97316',
  softOrange: '#FFF7F2',
  textDark: '#102A43',
  textMuted: '#6B7A90',
  border: '#E6EDF7',
  success: '#10B981',
};

const getServiceKey = (item: ServiceItem, index: number) => {
  return `${item.key ?? 'service'}-${item.name ?? 'item'}-${index}`;
};

function Home({navigation}: any) {
  const dispatch = useAppDispatch();

  const flatListRef = useRef<FlatList<ServiceItem> | null>(null);
  const currentOffsetRef = useRef(0);

  const [refreshing, setRefreshing] = useState(false);

  const loadHomeData = useCallback(async () => {
    await dispatch(getPosts());
  }, [dispatch]);

  useEffect(() => {
    loadHomeData();
  }, [loadHomeData]);

  useEffect(() => {
    const data = services as ServiceItem[];

    if (!data || data.length <= 1) {
      return;
    }

    const maxOffset = Math.max(0, ITEM_SIZE * data.length - width);

    const interval = setInterval(() => {
      let nextOffset = currentOffsetRef.current + ITEM_SIZE;

      if (nextOffset > maxOffset) {
        nextOffset = 0;
      }

      flatListRef.current?.scrollToOffset({
        offset: nextOffset,
        animated: true,
      });

      currentOffsetRef.current = nextOffset;
    }, 2500);

    return () => {
      clearInterval(interval);
    };
  }, []);

  const onRefresh = useCallback(async () => {
    try {
      setRefreshing(true);
      await loadHomeData();
    } finally {
      setRefreshing(false);
    }
  }, [loadHomeData]);

  const renderServiceItem = ({
    item,
    index,
  }: {
    item: ServiceItem;
    index: number;
  }) => {
    const handlePress = () => {
      if (item.name === 'Pharm/Insurance/Dialysis') {
        navigation.navigate('PharmInsuaranceStack', {
          screen: 'PharmInsuarance',
          params: {
            currentService: {
              key: item.key,
              name: item.name,
            },
          },
        });

        return;
      }

      navigation.navigate('SearchStack', {
        screen: 'Search',
        params: {
          currentService: {
            key: item.key,
            name: item.name,
          },
        },
      });
    };

    return (
      <Card
        width={CARD_WIDTH}
        paddingHorizontal={2}
        marginHorizontal={CARD_MARGIN}
        marginVertical={18}
        onPress={handlePress}
        animationDelay={index * 120}>
        <View style={styles.serviceCardInner}>
          <View style={styles.iconBadge}>
            <FontAwesome5
              name={item.icon as SolidIconName}
              iconStyle="solid"
              color={item.color}
              size={24}
            />
          </View>

          <TextView
            style={styles.serviceTitle}
            color={palette.textDark}
            align="center">
            {item.name}
          </TextView>

          <TextView
            style={styles.serviceSubtitle}
            fontSize={11}
            color={palette.textMuted}
            align="center">
            Tap to explore
          </TextView>
        </View>
      </Card>
    );
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        contentInsetAdjustmentBehavior="never"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        <PageContainer>
          <BasicView style={styles.topSpacing}>
            <View style={styles.heroCard}>
              <View style={styles.heroBadge}>
                <View style={styles.heroBadgeDot} />
                <TextView
                  fontSize={12}
                  color={palette.primaryOrange}
                  type="semiBold">
                  Health Dashboard
                </TextView>
              </View>

              <TextView
                style={styles.heroTitle}
                color={palette.white}
                type="semiBold">
                Welcome Back
              </TextView>

              <TextView
                style={styles.heroSubtitle}
                fontSize={13}
                color="#DCE8FF">
                Access consultations, pharmacy support, insurance services, and
                dialysis resources in one place.
              </TextView>
            </View>
          </BasicView>

          <BasicView style={styles.quickInfoWrapper}>
            <View style={styles.quickInfoCard}>
              <View style={styles.quickInfoLeft}>
                <View style={styles.quickInfoIcon}>
                  <FontAwesome5
                    name="heartbeat"
                    iconStyle="solid"
                    size={16}
                    color={palette.primaryBlue}
                  />
                </View>

                <View style={styles.quickInfoTextWrap}>
                  <TextView
                    fontSize={14}
                    color={palette.textDark}
                    type="semiBold">
                    Your care services
                  </TextView>
                  <TextView fontSize={12} color={palette.textMuted}>
                    Choose a service below to continue
                  </TextView>
                </View>
              </View>

              <View style={styles.liveBadge}>
                <TextView
                  fontSize={11}
                  color={palette.success}
                  type="semiBold">
                  Active
                </TextView>
              </View>
            </View>
          </BasicView>

          <BasicView style={styles.sectionHeader}>
            <View>
              <TextView color={palette.textDark} type="tabHeading">
                Services Provided
              </TextView>
              <TextView fontSize={12} color={palette.textMuted}>
                Fast access to available health services
              </TextView>
            </View>
          </BasicView>

          <View style={styles.servicesCard}>
            <FlatList
              ref={flatListRef}
              data={services as ServiceItem[]}
              keyExtractor={getServiceKey}
              renderItem={renderServiceItem}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.flatListContent}
              scrollEnabled
            />
          </View>

          <View style={styles.bottomTipCard}>
            <View style={styles.bottomTipIcon}>
              <FontAwesome5
                name="notes-medical"
                iconStyle="solid"
                size={16}
                color={palette.primaryOrange}
              />
            </View>

            <View style={styles.bottomTipTextWrap}>
              <TextView
                fontSize={13}
                color={palette.textDark}
                type="semiBold">
                Simple and secure experience
              </TextView>
              <TextView fontSize={12} color={palette.textMuted}>
                Pull down anytime to refresh the latest dashboard content.
              </TextView>
            </View>
          </View>
        </PageContainer>
      </ScrollView>
    </View>
  );
}

export default Home;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollView: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: palette.background,
    paddingTop: 0,
    paddingBottom: 18,
  },
  topSpacing: {
    marginTop: 0,
  },
  heroCard: {
    backgroundColor: palette.primaryBlue,
    borderRadius: 24,
    paddingVertical: 22,
    paddingHorizontal: 18,
    shadowColor: '#0F172A',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
  heroBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.softOrange,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 14,
  },
  heroBadgeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: palette.primaryOrange,
    marginRight: 8,
  },
  heroTitle: {
    fontSize: 26,
    marginBottom: 8,
  },
  heroSubtitle: {
    lineHeight: 20,
  },
  quickInfoWrapper: {
    marginTop: 18,
  },
  quickInfoCard: {
    backgroundColor: palette.softOrange,
    borderWidth: 1,
    borderColor: '#FFD9BF',
    borderRadius: 18,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quickInfoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 10,
  },
  quickInfoIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: palette.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  quickInfoTextWrap: {
    flex: 1,
  },
  liveBadge: {
    backgroundColor: '#ECFDF5',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  sectionHeader: {
    marginTop: 24,
    marginBottom: 8,
  },
  servicesCard: {
    backgroundColor: palette.lightBlue,
    borderWidth: 1,
    borderColor: '#D7E7FF',
    borderRadius: 22,
    paddingVertical: 10,
  },
  flatListContent: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  serviceCardInner: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  iconBadge: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: palette.softOrange,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  serviceTitle: {
    fontSize: 13,
    lineHeight: 18,
    minHeight: 36,
  },
  serviceSubtitle: {
    marginTop: 6,
  },
  bottomTipCard: {
    marginTop: 22,
    marginBottom: 18,
    backgroundColor: palette.white,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 18,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  bottomTipIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFF4EC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  bottomTipTextWrap: {
    flex: 1,
  },
});