import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {useSelector} from 'react-redux';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';

import {RootState} from '../app/store';
import BussinessCharts from '../features/charts/Bussiness';
import Orders from '../features/orders/Orders';
import Products from '../features/products/Products';
import AddProduct from '../features/products/AddProduct';
import PastOrders from '../features/orders/PastOrders';
import OrderDetails from '../features/orders/OrderDetails';
import ProductStockDetails from '../features/products/ProductStockDetails';
import NewApplication from '../features/pharmInsuarance/providerInsurance/NewApplication';
import Verification from '../features/pharmInsuarance/providerInsurance/Verification';
import ApproveInsurance from '../features/pharmInsuarance/providerInsurance/ApproveInsurance';
import {colors} from '../utils/colors';

const BusinessTab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
const TopTab = createMaterialTopTabNavigator();

type SolidTabIconName = Extract<
  React.ComponentProps<typeof FontAwesome5>,
  {iconStyle: 'solid'}
>['name'];

type LocalUserState = {
  user: {
    business?: {
      business_type?: string;
      [key: string]: any;
    } | null;
    [key: string]: any;
  } | null;
};

const screenOptions = {
  headerShown: false,
};

const BussinessChartsStack = () => {
  return (
    <Stack.Navigator
      initialRouteName="ChartsScreen"
      screenOptions={screenOptions}>
      <Stack.Screen name="ChartsScreen" component={BussinessCharts} />
    </Stack.Navigator>
  );
};

const ProductsStack = () => {
  return (
    <Stack.Navigator
      initialRouteName="ProductsScreen"
      screenOptions={screenOptions}>
      <Stack.Screen name="ProductsScreen" component={Products} />
      <Stack.Screen name="Add product" component={AddProduct} />
      <Stack.Screen name="Product stocks" component={ProductStockDetails} />
    </Stack.Navigator>
  );
};

const OrdersStack = () => {
  return (
    <Stack.Navigator
      initialRouteName="ordersScreen"
      screenOptions={screenOptions}>
      <Stack.Screen name="ordersScreen" component={Orders} />
      <Stack.Screen name="Past orders" component={PastOrders} />
      <Stack.Screen name="Order Details" component={OrderDetails} />
    </Stack.Navigator>
  );
};

const NewStack = () => {
  return (
    <Stack.Navigator
      initialRouteName="New Application"
      screenOptions={screenOptions}>
      <Stack.Screen name="New Application" component={NewApplication} />
    </Stack.Navigator>
  );
};

const VerificationStack = () => {
  return (
    <Stack.Navigator
      initialRouteName="Verifications"
      screenOptions={screenOptions}>
      <Stack.Screen name="Verifications" component={Verification} />
    </Stack.Navigator>
  );
};

const PastMembershipStack = () => {
  return (
    <Stack.Navigator
      initialRouteName="ApproveInsurance"
      screenOptions={screenOptions}>
      <Stack.Screen name="ApproveInsurance" component={ApproveInsurance} />
    </Stack.Navigator>
  );
};

const InsuranceServiceStack = () => {
  return (
    <Stack.Navigator
      initialRouteName="MembershipScreen"
      screenOptions={screenOptions}>
      <Stack.Screen name="MembershipScreen" component={Orders} />
      <Stack.Screen name="Past" component={PastOrders} />
      <Stack.Screen name="Membership Details" component={OrderDetails} />
    </Stack.Navigator>
  );
};

const MembershipNavigator = () => {
  return (
    <TopTab.Navigator>
      <TopTab.Screen name="Packages" component={NewStack} />
      <TopTab.Screen name="New Application" component={VerificationStack} />
      <TopTab.Screen name="Approve Service" component={PastMembershipStack} />
    </TopTab.Navigator>
  );
};

const getTabIconName = (routeName: string): SolidTabIconName => {
  switch (routeName) {
    case 'Charts':
      return 'chart-bar';
    case 'Products':
      return 'box-open';
    case 'Orders':
      return 'truck';
    case 'Membership':
      return 'address-card';
    case 'Service requests':
      return 'truck';
    case 'Payments':
      return 'credit-card';
    case 'Requests':
      return 'inbox';
    default:
      return 'circle';
  }
};

const tabNavScreenOptions = ({route}: any) => ({
  headerShown: false,
  tabBarIcon: ({color, size}: any) => {
    const iconName = getTabIconName(route.name);

    return (
      <FontAwesome5
        iconStyle="solid"
        name={iconName}
        size={size}
        color={color}
      />
    );
  },
  tabBarActiveTintColor: colors.secondaryOrange,
  tabBarInactiveTintColor: 'gray',
});

const BusinessBottomNavigator = () => {
  const {user} = useSelector(
    (state: RootState) => state.user as LocalUserState,
  );

  const businessType = user?.business?.business_type;

  return (
    <BusinessTab.Navigator screenOptions={tabNavScreenOptions}>
      {businessType === 'retailer' || businessType === 'wholesaler' ? (
        <>
          <BusinessTab.Screen name="Charts" component={BussinessChartsStack} />
          <BusinessTab.Screen name="Products" component={ProductsStack} />
          <BusinessTab.Screen name="Orders" component={OrdersStack} />
        </>
      ) : businessType === 'insuarance' ? (
        <>
          <BusinessTab.Screen
            name="Membership"
            component={MembershipNavigator}
          />
          <BusinessTab.Screen
            name="Service requests"
            component={InsuranceServiceStack}
          />
          <BusinessTab.Screen
            name="Payments"
            component={BussinessChartsStack}
          />
        </>
      ) : (
        <BusinessTab.Screen
          name="Requests"
          component={BussinessChartsStack}
        />
      )}
    </BusinessTab.Navigator>
  );
};

export default BusinessBottomNavigator;