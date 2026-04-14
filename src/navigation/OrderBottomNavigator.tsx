import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';

import {colors} from '../utils/colors';
import NewOrders from '../features/orders/patients/NewOrders';
import OrderDetails from '../features/orders/OrderDetails';
import PastOrders from '../features/orders/patients/PastOrders';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

type SolidTabIconName = Extract<
  React.ComponentProps<typeof FontAwesome5>,
  {iconStyle: 'solid'}
>['name'];

const screenOptions = {
  headerShown: false,
};

const getTabIconName = (routeName: string): SolidTabIconName => {
  switch (routeName) {
    case 'New orders':
      return 'shopping-basket';
    case 'Past orders':
      return 'history';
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

const NewOrderStack = () => {
  return (
    <Stack.Navigator initialRouteName="NewOrders" screenOptions={screenOptions}>
      <Stack.Screen name="NewOrders" component={NewOrders} />
      <Stack.Screen name="Order Details" component={OrderDetails} />
    </Stack.Navigator>
  );
};

const PastOrderStack = () => {
  return (
    <Stack.Navigator initialRouteName="PastOrders" screenOptions={screenOptions}>
      <Stack.Screen name="PastOrders" component={PastOrders} />
      <Stack.Screen name="Order Details" component={OrderDetails} />
    </Stack.Navigator>
  );
};

const OrderBottomNavigator = () => {
  return (
    <Tab.Navigator screenOptions={tabNavScreenOptions}>
      <Tab.Screen name="New orders" component={NewOrderStack} />
      <Tab.Screen name="Past orders" component={PastOrderStack} />
    </Tab.Navigator>
  );
};

export default OrderBottomNavigator;