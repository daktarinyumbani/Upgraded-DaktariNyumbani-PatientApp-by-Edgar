import * as React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import Home from '../features/home/Home';
import Services from '../features/services/Services';
import Ambulance from '../features/ambulance/Ambulance';
import Blog from '../features/blog/Blog';
import ViewBlog from '../features/blog/ViewBlog';
import {colors} from '../utils/colors';
import ViewAmbulance from '../features/ambulance/ViewAmbulance';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

type SolidTabIconName = Extract<
  React.ComponentProps<typeof FontAwesome5>,
  {iconStyle: 'solid'}
>['name'];

const screenOptions = {
  headerShown: false,
};

const BlogStack = () => {
  return (
    <Stack.Navigator initialRouteName="BlogPage" screenOptions={screenOptions}>
      <Stack.Screen name="BlogPage" component={Blog} />
      <Stack.Screen name="ViewBlog" component={ViewBlog} />
    </Stack.Navigator>
  );
};

const AmbulanceStack = () => {
  return (
    <Stack.Navigator
      initialRouteName="AmbulancePage"
      screenOptions={screenOptions}>
      <Stack.Screen name="AmbulancePage" component={Ambulance} />
      <Stack.Screen name="ViewAmbulance" component={ViewAmbulance} />
    </Stack.Navigator>
  );
};

const getTabIconName = (routeName: string): SolidTabIconName => {
  switch (routeName) {
    case 'Home':
      return 'home';
    case 'Services':
      return 'stethoscope';
    case 'Ambulance':
      return 'ambulance';
    case 'Blog':
      return 'book-open';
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

export default function BottomTabNavigator() {
  return (
    <Tab.Navigator screenOptions={tabNavScreenOptions}>
      <Tab.Screen name="Home" component={Home} />
      <Tab.Screen name="Services" component={Services} />
      <Tab.Screen name="Ambulance" component={AmbulanceStack} />
      <Tab.Screen name="Blog" component={BlogStack} />
    </Tab.Navigator>
  );
}