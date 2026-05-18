import React, {useEffect, useRef, useState} from 'react';
import {
  View,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import styled from 'styled-components/native';
import Modal from 'react-native-modal';
import {RadioButton} from 'react-native-paper';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';
import {Picker} from '@react-native-picker/picker';

import {colors} from '../../../../utils/colors';
import {BasicView} from '../../../../components/BasicView';
import {globalStyles} from '../../../../style/global';
import GooglePlacesInput from '../../../../components/GooglePlacesInput';
import TextView from '../../../../components/TextView';
import Card from '../../../../components/Card';
import {services} from '../../../../utils/app-services';

const width = Dimensions.get('window').width;
const height = Dimensions.get('window').height;

export const ModalView = styled(SafeAreaView)`
  flex: 1;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
`;

export const Container = styled.View`
  width: ${width}px;
  height: ${height * 0.72}px;
  background-color: ${colors.white};
  border-top-left-radius: 8px;
  border-top-right-radius: 8px;
  padding-top: 10px;
`;

export const ModalHandle = styled.View`
  width: 100px;
  height: 7px;
  background-color: ${colors.primaryBlue};
  border-radius: 10px;
  align-self: center;
`;

export const ModalFooter = styled.View`
  width: ${width}px;
  height: 80px;
  background-color: ${colors.white};
  padding-vertical: 10px;
`;

type SolidIconName = Extract<
  React.ComponentProps<typeof FontAwesome5>,
  {iconStyle: 'solid'}
>['name'];

type CategoryItem = {
  id?: string | number;
  key: string;
  name: string;
  [key: string]: any;
};

type SpecialtyItem = {
  id?: string | number;
  name: string;
  icon?: SolidIconName;
  [key: string]: any;
};

type ServiceItem = {
  key: string;
  name: string;
  [key: string]: any;
};

type RadioButtonCardProps = {
  item: CategoryItem;
  selectedCategory: string;
  onSelectCategory: (item: CategoryItem) => void;
};

type IconCardProps = {
  item: SpecialtyItem;
  onSelectSpecialty: (item: SpecialtyItem) => void;
};

type FilterModalProps = {
  categories: CategoryItem[];
  specialties: SpecialtyItem[];
  service: string;
  visible: boolean;
  cancel: () => void;
  selectSpecialty: (item: SpecialtyItem) => void;
  selectCategory: (item: CategoryItem) => void;
  selectService: (item: ServiceItem | undefined) => void;
  selectLocation: (location: {lat: number; lng: number} | undefined) => void;
};

const getCategoryKey = (item: CategoryItem, index: number) => {
  return `${item.id ?? item.key ?? 'category'}-${item.name ?? 'item'}-${index}`;
};

const getSpecialtyKey = (item: SpecialtyItem, index: number) => {
  return `${item.id ?? item.name ?? 'specialty'}-${index}`;
};

const getServicePickerKey = (item: ServiceItem, index: number) => {
  return `${item.key ?? 'service'}-${item.name ?? 'item'}-${index}`;
};

const RadioButtonCard = ({
  item,
  selectedCategory,
  onSelectCategory,
}: RadioButtonCardProps) => {
  return (
    <Card
      width={(width - 64) / 4}
      paddingHorizontal={2}
      paddingVertical={0}
      marginVertical={20}
      borderRadius={8}
      elevation={4}
      height={70}>
      <RadioButton.Item
        style={styles.radioButtonItem}
        label={item.name}
        labelStyle={globalStyles.radioButtonLabel}
        color={colors.secondaryOrange}
        position="trailing"
        value={item.key}
        status={selectedCategory === item.key ? 'checked' : 'unchecked'}
        onPress={() => onSelectCategory(item)}
      />
    </Card>
  );
};

const IconCard = ({item, onSelectSpecialty}: IconCardProps) => {
  const iconName: SolidIconName = item.icon ?? 'user-md';

  return (
    <Card
      width={(width - 64) / 4}
      paddingHorizontal={2}
      paddingVertical={0}
      marginHorizontal={4}
      marginVertical={10}
      borderRadius={8}
      elevation={4}
      height={70}
      onPress={() => onSelectSpecialty(item)}>
      <FontAwesome5
        iconStyle="solid"
        name={iconName}
        color={colors.primaryBlue}
        size={30}
      />

      <TextView color={colors.darkGrey} type="cardTitle" align="center">
        {item.name}
      </TextView>
    </Card>
  );
};

function FilterModal({
  categories,
  specialties,
  service,
  visible,
  cancel,
  selectSpecialty,
  selectCategory,
  selectService,
  selectLocation,
}: FilterModalProps) {
  const [category, setCategory] = useState('');
  const [selectedService, setSelectedService] = useState(service);
  const scrollViewRef = useRef<ScrollView | null>(null);
  const [scrollOffset, setScrollOffset] = useState(0);

  useEffect(() => {
    setSelectedService(service);
  }, [service]);

  const handleOnScroll = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    setScrollOffset(event.nativeEvent.contentOffset.y);
  };

  const handleScrollTo = (params: {
    x?: number;
    y?: number;
    animated?: boolean;
  }) => {
    scrollViewRef.current?.scrollTo(params);
  };

  const handleSelectCategory = (item: CategoryItem) => {
    setCategory(item.key);
    selectCategory(item);
  };

  const handleSelectService = (itemValue: string) => {
    setSelectedService(itemValue);

    const serviceFind = services.find(
      serviceItem => serviceItem.key === itemValue,
    );

    selectService(serviceFind as ServiceItem | undefined);
  };

  return (
    <View style={styles.root}>
      <Modal
        style={styles.modal}
        isVisible={visible}
        swipeDirection="up"
        useNativeDriver={false}
        onBackdropPress={cancel}
        hideModalContentWhileAnimating
        scrollTo={handleScrollTo}
        scrollOffset={scrollOffset}
        scrollOffsetMax={100}
        propagateSwipe>
        <ModalView edges={['bottom']}>
          <Container>
            <ModalHandle />

            <BasicView style={globalStyles.marginTop30}>
              <TextView
                type="semiBold"
                color={colors.primaryBlue}
                fontSize={30}>
                Filter doctors
              </TextView>
            </BasicView>

            <BasicView>
              <Picker
                style={globalStyles.pickerInput}
                selectedValue={selectedService}
                onValueChange={handleSelectService}>
                <Picker.Item label="-- Select Service --" value="" />

                {services.map((serviceItem, index) => (
                  <Picker.Item
                    key={getServicePickerKey(serviceItem as ServiceItem, index)}
                    label={serviceItem.name}
                    value={serviceItem.key}
                  />
                ))}
              </Picker>
            </BasicView>

            <View style={styles.locationSection}>
              <GooglePlacesInput
                placeholder="Enter location"
                setLocation={selectLocation}
              />
            </View>

            <ScrollView
              ref={scrollViewRef}
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled
              onScroll={handleOnScroll}
              scrollEventThrottle={16}
              contentContainerStyle={styles.scrollContent}>
              <BasicView
                style={[globalStyles.marginTop10, styles.categoriesRow]}>
                {categories.map((categoryItem, index) => (
                  <RadioButtonCard
                    key={getCategoryKey(categoryItem, index)}
                    item={categoryItem}
                    selectedCategory={category}
                    onSelectCategory={handleSelectCategory}
                  />
                ))}
              </BasicView>

              <BasicView>
                {specialties.length > 0 ? (
                  <TextView
                    type="semiBold"
                    color={colors.secondaryOrange}
                    fontSize={20}>
                    Select specialty
                  </TextView>
                ) : null}
              </BasicView>

              <BasicView
                style={[globalStyles.marginTop10, styles.specialtiesRow]}>
                {specialties.map((specialtyItem, index) => (
                  <IconCard
                    key={getSpecialtyKey(specialtyItem, index)}
                    item={specialtyItem}
                    onSelectSpecialty={selectSpecialty}
                  />
                ))}
              </BasicView>
            </ScrollView>
          </Container>

          <ModalFooter>
            <BasicView>
              <TouchableOpacity
                onPress={cancel}
                style={globalStyles.smallTransparentButton}>
                <TextView
                  type="semiBold"
                  fontSize={16}
                  color={colors.dangerRed}>
                  Cancel
                </TextView>
              </TouchableOpacity>
            </BasicView>
          </ModalFooter>
        </ModalView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  modal: {
    margin: 0,
    padding: 0,
    justifyContent: 'flex-end',
  },
  locationSection: {
    zIndex: 3000,
    elevation: 3000,
    paddingHorizontal: 16,
    marginTop: 20,
    marginBottom: 10,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  radioButtonItem: {
    borderRadius: 8,
    width: '100%',
    flexDirection: 'column-reverse',
  },
  categoriesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
  },
  specialtiesRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
  },
});

export default FilterModal;