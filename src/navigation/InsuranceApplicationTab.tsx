import * as React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';

import {colors} from '../utils/colors';
import Applications from '../features/pharmInsuarance/insurance/Applications';
import InsuranceService from '../features/pharmInsuarance/insurance/InsuranceService';

const Tab = createBottomTabNavigator();

type SolidTabIconName = Extract<
  React.ComponentProps<typeof FontAwesome5>,
  {iconStyle: 'solid'}
>['name'];

const getTabIconName = (routeName: string): SolidTabIconName => {
  switch (routeName) {
    case 'Applications':
      return 'check-circle';
    case 'Insurance Services':
      return 'briefcase-medical';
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

export default function InsuranceApplicationStack() {
  return (
    <Tab.Navigator screenOptions={tabNavScreenOptions}>
      <Tab.Screen name="Applications" component={Applications} />
      <Tab.Screen name="Insurance Services" component={InsuranceService} />
    </Tab.Navigator>
  );
}