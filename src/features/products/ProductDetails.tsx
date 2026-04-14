import React from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  Dimensions,
  Image,
  StyleSheet,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import Carousel from 'react-native-reanimated-carousel';
import {Divider} from 'react-native-paper';

import {PageContainer} from '../../components/PageContainer';
import {BasicView} from '../../components/BasicView';
import {globalStyles} from '../../style/global';

type ProductImage = {
  img_url: string;
};

type ProductItem = {
  product: string;
  generic_name?: string;
  available_qty?: number | string;
  selling_price?: number | string;
  description?: string;
  images?: ProductImage[];
};

type PharmStackParamList = {
  ProductDetails: {
    product: ProductItem;
  };
};

type Props = NativeStackScreenProps<PharmStackParamList, 'ProductDetails'>;

const ProductDetails: React.FC<Props> = ({route}) => {
  const {product} = route.params;
  const width = Dimensions.get('window').width;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled">
        <PageContainer>
          <BasicView>
            <View style={styles.carouselContainer}>
              <Carousel
                loop
                width={width}
                height={width / 1.2}
                autoPlay
                data={product.images ?? []}
                scrollAnimationDuration={1000}
                renderItem={({item}: {item: ProductImage}) => (
                  <View style={styles.carouselItem}>
                    <Image
                      source={{uri: item.img_url}}
                      resizeMode="cover"
                      style={[
                        styles.productImage,
                        {
                          width,
                          height: width / 1.2,
                        },
                      ]}
                    />
                  </View>
                )}
              />
            </View>
          </BasicView>

          <Divider />

          <BasicView>
            <Text style={[globalStyles.mediumHeading, styles.heading]}>
              About the product
            </Text>

            <View style={styles.sectionBlock}>
              <Text>Name:</Text>
              <Text>{`${product.product} (${product.generic_name ?? ''})`}</Text>
            </View>

            <View style={styles.rowBetween}>
              <View>
                <Text>Quantity</Text>
                <Text>{product.available_qty}</Text>
              </View>

              <View>
                <Text>Price</Text>
                <Text>{product.selling_price}</Text>
              </View>
            </View>

            <View style={styles.sectionBlock}>
              <Text>Description</Text>
              <Text>{product.description}</Text>
            </View>
          </BasicView>
        </PageContainer>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  carouselContainer: {
    flex: 1,
  },
  carouselItem: {
    flex: 1,
    borderWidth: 1,
    justifyContent: 'center',
  },
  productImage: {
    borderRadius: 5,
  },
  heading: {
    fontSize: 21,
  },
  sectionBlock: {
    margin: 8,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    margin: 8,
  },
});

export default ProductDetails;