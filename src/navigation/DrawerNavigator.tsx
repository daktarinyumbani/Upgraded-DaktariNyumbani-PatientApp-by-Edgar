import React from 'react';
import {Image, Pressable, Text} from 'react-native';
import {
  createDrawerNavigator,
  DrawerContentComponentProps,
} from '@react-navigation/drawer';
import {DrawerActions} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import BottomTabNavigator from './BottomTabNavigator';
import OrderBottomNavigator from './OrderBottomNavigator';
import CustomDrawerContent from './CustomDrawerContent';

import Consultations from '../features/consultations/Consultations';
import ViewConsultation from '../features/consultations/ViewConsultation';
import AmbulancePage from '../features/ambulance/Ambulance';
import ViewAmbulance from '../features/ambulance/ViewAmbulance';
import AmbulanceRequests from '../features/ambulance-requests/AmbulanceRequests';
import ViewAmbulanceRequest from '../features/ambulance-requests/ViewAmbulanceRequest';
import Search from '../features/services/request/Search';
import Profile from '../features/services/profile/Profile';
import Contact from '../features/contact/Contact';
import PharmInsuarance from '../features/pharmInsuarance/PharmInsuarance';
import Account from '../features/account/Account';
import PharmShop from '../features/pharmInsuarance/PharmShop';
import CartDetails from '../features/pharmInsuarance/CartDetails';
import DeliveryInfo from '../features/payments/DeliveryInfo';
import PaymentScreen from '../features/payments/PaymentScreen';

import {colors} from '../utils/colors';

type ConsultationStackParamList = {
  Consultations: undefined;
  ViewConsultation: {id: string | number};
};

type AmbulanceStackParamList = {
  AmbulancePage: undefined;
  ViewAmbulance: {id?: string | number};
};

type AmbulanceRequestsStackParamList = {
  AmbulanceRequests: undefined;
  ViewAmbulanceRequest: {id?: string | number};
};

type SearchStackParamList = {
  Search: {currentService?: any} | undefined;
  Profile: {id: string | number; service?: any};
};

type PharmInsuaranceStackParamList = {
  PharmInsuarance: undefined;
  PharmShop: {shop: any};
  CartDetails: undefined;
  DeliveryInfo: undefined;
  PaymentScreen: {data: any};
};

type DrawerParamList = {
  Dashboard: undefined;
  PatientOrders: undefined;
  ConsultationsStack: undefined;
  AmbulanceStack: undefined;
  AmbulanceRequestsStack: undefined;
  SearchStack: undefined;
  Contact: undefined;
  PharmInsuaranceStack: undefined;
  Account: undefined;
};

const ConsultationStackNav =
  createNativeStackNavigator<ConsultationStackParamList>();
const AmbulanceStackNav = createNativeStackNavigator<AmbulanceStackParamList>();
const AmbulanceRequestsStackNav =
  createNativeStackNavigator<AmbulanceRequestsStackParamList>();
const SearchStackNav = createNativeStackNavigator<SearchStackParamList>();
const PharmInsuaranceStackNav =
  createNativeStackNavigator<PharmInsuaranceStackParamList>();
const Drawer = createDrawerNavigator<DrawerParamList>();

const stackOptions = {
  headerShown: false,
};

const HeaderLogo = () => (
  <Image
    source={require('../../assets/images/logo-horiz.png')}
    style={{width: 120, height: 36}}
    resizeMode="contain"
  />
);

const DrawerHeaderTitle = () => <HeaderLogo />;

const DrawerHeaderLeft = ({navigation}: {navigation: any}) => {
  return (
    <Pressable
      onPress={() => navigation.dispatch(DrawerActions.toggleDrawer())}
      style={{
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 8,
      }}
      hitSlop={10}>
      <Text
        style={{
          fontSize: 28,
          lineHeight: 30,
          fontWeight: '700',
          color: colors.black,
        }}>
        ☰
      </Text>
    </Pressable>
  );
};

const renderDrawerContent = (props: DrawerContentComponentProps) => (
  <CustomDrawerContent {...props} />
);

const getDrawerScreenOptions = ({navigation}: {navigation: any}) => ({
  headerShown: true,
  headerTitle: DrawerHeaderTitle,
  headerTitleAlign: 'center' as const,
  headerTintColor: colors.black,
  headerStyle: {
    backgroundColor: colors.white,
  },
  headerTitleContainerStyle: {
    left: 60,
    right: 60,
  },
  headerLeft: () => <DrawerHeaderLeft navigation={navigation} />,
});

const ConsultationStack = () => {
  return (
    <ConsultationStackNav.Navigator screenOptions={stackOptions}>
      <ConsultationStackNav.Screen
        name="Consultations"
        component={Consultations}
      />
      <ConsultationStackNav.Screen
        name="ViewConsultation"
        component={ViewConsultation}
      />
    </ConsultationStackNav.Navigator>
  );
};

const AmbulanceStack = () => {
  return (
    <AmbulanceStackNav.Navigator
      screenOptions={stackOptions}
      initialRouteName="AmbulancePage">
      <AmbulanceStackNav.Screen
        name="AmbulancePage"
        component={AmbulancePage}
      />
      <AmbulanceStackNav.Screen
        name="ViewAmbulance"
        component={ViewAmbulance}
      />
    </AmbulanceStackNav.Navigator>
  );
};

const AmbulanceRequestsStack = () => {
  return (
    <AmbulanceRequestsStackNav.Navigator screenOptions={stackOptions}>
      <AmbulanceRequestsStackNav.Screen
        name="AmbulanceRequests"
        component={AmbulanceRequests}
      />
      <AmbulanceRequestsStackNav.Screen
        name="ViewAmbulanceRequest"
        component={ViewAmbulanceRequest}
      />
    </AmbulanceRequestsStackNav.Navigator>
  );
};

const SearchStack = () => {
  return (
    <SearchStackNav.Navigator screenOptions={stackOptions}>
      <SearchStackNav.Screen name="Search" component={Search} />
      <SearchStackNav.Screen name="Profile" component={Profile} />
    </SearchStackNav.Navigator>
  );
};

const PharmInsuaranceStack = () => {
  return (
    <PharmInsuaranceStackNav.Navigator screenOptions={stackOptions}>
      <PharmInsuaranceStackNav.Screen
        name="PharmInsuarance"
        component={PharmInsuarance}
      />
      <PharmInsuaranceStackNav.Screen
        name="PharmShop"
        component={PharmShop}
      />
      <PharmInsuaranceStackNav.Screen
        name="CartDetails"
        component={CartDetails}
      />
      <PharmInsuaranceStackNav.Screen
        name="DeliveryInfo"
        component={DeliveryInfo}
      />
      <PharmInsuaranceStackNav.Screen
        name="PaymentScreen"
        component={PaymentScreen}
      />
    </PharmInsuaranceStackNav.Navigator>
  );
};

const DrawerNavigator = () => {
  return (
    <Drawer.Navigator
      initialRouteName="Dashboard"
      drawerContent={renderDrawerContent}
      screenOptions={getDrawerScreenOptions}>
      <Drawer.Screen name="Dashboard" component={BottomTabNavigator} />
      <Drawer.Screen name="PatientOrders" component={OrderBottomNavigator} />
      <Drawer.Screen
        name="ConsultationsStack"
        component={ConsultationStack}
      />
      <Drawer.Screen name="AmbulanceStack" component={AmbulanceStack} />
      <Drawer.Screen
        name="AmbulanceRequestsStack"
        component={AmbulanceRequestsStack}
      />
      <Drawer.Screen name="SearchStack" component={SearchStack} />
      <Drawer.Screen name="Contact" component={Contact} />
      <Drawer.Screen
        name="PharmInsuaranceStack"
        component={PharmInsuaranceStack}
      />
      <Drawer.Screen name="Account" component={Account} />
    </Drawer.Navigator>
  );
};

export default DrawerNavigator;