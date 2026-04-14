import React from 'react';
import {Image} from 'react-native';
import {createDrawerNavigator} from '@react-navigation/drawer';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import {globalStyles} from '../style/global';
import BusinessBottomNavigator from './BusinessBottomNavigator';
import CustomDrawerContent from './CustomDrawerContent';
import Profile from '../features/profile/Profile';
import EditProfile from '../features/profile/EditProfile';

const BusinessDrawer = createDrawerNavigator();
const Stack = createNativeStackNavigator();

const screenOptions = {
  headerShown: false,
};

const ProfileStack = () => {
  return (
    <Stack.Navigator
      initialRouteName="ProfileScreen"
      screenOptions={screenOptions}>
      <Stack.Screen name="ProfileScreen" component={Profile} />
      <Stack.Screen name="EditProfile" component={EditProfile} />
    </Stack.Navigator>
  );
};

const HeaderLogo = () => {
  return (
    <Image
      source={require('./../../assets/images/logo-horiz.png')}
      style={globalStyles.horizontalLogo}
    />
  );
};

const renderDrawerContent = (props: any) => {
  return <CustomDrawerContent {...props} />;
};

const drawerNavOptions = {
  headerTitle: HeaderLogo,
  headerTitleAlign: 'center' as const,
};

const BusinessNavigator = () => {
  return (
    <BusinessDrawer.Navigator
      initialRouteName="Dashboard"
      screenOptions={drawerNavOptions}
      drawerContent={renderDrawerContent}>
      <BusinessDrawer.Screen
        name="Dashboard"
        component={BusinessBottomNavigator}
      />
      <BusinessDrawer.Screen name="Profile" component={ProfileStack} />
    </BusinessDrawer.Navigator>
  );
};

export default BusinessNavigator;