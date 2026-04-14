import React, {useEffect, useRef} from 'react';
import {SafeAreaView, View, FlatList, Dimensions} from 'react-native';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';

import {useAppDispatch} from '../../app/store';
import {PageContainer} from '../../components/PageContainer';
import {BasicView} from '../../components/BasicView';
import TextView from '../../components/TextView';
import {colors} from '../../utils/colors';
import Card from '../../components/Card';
import {globalStyles} from '../../style/global';
import {services} from '../../utils/app-services';
import {getPosts} from '../blog/blogSlice';

const width = Dimensions.get('window').width;
const CARD_WIDTH = width / 3 - 24;
const CARD_MARGIN = 8;
const ITEM_SIZE = CARD_WIDTH + CARD_MARGIN * 2;

type ServiceItem = {
  key: string;
  name: string;
  icon: string;
  color: string;
};

function Home({navigation}: any) {
  const dispatch = useAppDispatch();
  const flatListRef = useRef<FlatList<ServiceItem> | null>(null);
  const currentOffsetRef = useRef(0);

  useEffect(() => {
    dispatch(getPosts());
  }, [dispatch]);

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
      } else {
        navigation.navigate('SearchStack', {
          screen: 'Search',
          params: {
            currentService: {
              key: item.key,
              name: item.name,
            },
          },
        });
      }
    };

    return (
      <Card
        width={CARD_WIDTH}
        paddingHorizontal={2}
        marginHorizontal={CARD_MARGIN}
        marginVertical={30}
        onPress={handlePress}
        animationDelay={index * 120}>
        <FontAwesome5
          name={item.icon as any}
          iconStyle="solid"
          color={item.color}
          size={30}
        />
        <TextView color={colors.darkGrey} type="cardTitle" align="center">
          {item.name}
        </TextView>
      </Card>
    );
  };

  return (
    <SafeAreaView style={{flex: 1}}>
      <PageContainer>
        <BasicView style={globalStyles.marginTop30}>
          <TextView color={colors.darkGrey} type="tabHeading">
            Services Provided
          </TextView>
        </BasicView>

        <View>
          <FlatList
            ref={flatListRef}
            data={services as ServiceItem[]}
            keyExtractor={(item, index) => item.key || `service-${index}`}
            renderItem={renderServiceItem}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{paddingHorizontal: 8}}
          />
        </View>

        <View>{/* <RequestStatusView /> */}</View>
      </PageContainer>
    </SafeAreaView>
  );
}

export default Home;