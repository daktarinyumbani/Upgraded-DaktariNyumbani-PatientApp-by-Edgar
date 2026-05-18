import React from 'react';
import {Image, StyleSheet, TouchableOpacity, View} from 'react-native';
import {createDrawerNavigator} from '@react-navigation/drawer';
import {DrawerActions} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {Feather as Icon} from '@react-native-vector-icons/feather';

import BusinessBottomNavigator from './BusinessBottomNavigator';
import CustomDrawerContent from './CustomDrawerContent';
import Profile from '../features/profile/Profile';
import EditProfile from '../features/profile/EditProfile';

const BusinessDrawer = createDrawerNavigator();
const Stack = createNativeStackNavigator();

const palette = {
  primary: '#1D4ED8',
  primaryDark: '#163EAA',
  primarySoft: '#EAF2FF',
  orange: '#F97316',
  orangeSoft: '#FFF1E8',
  background: '#F7FAFF',
  white: '#FFFFFF',
  text: '#102A43',
  muted: '#6B7A90',
  border: '#E6EDF7',
};

const ProfileStack = () => {
  return (
    <Stack.Navigator
      initialRouteName="ProfileScreen"
      screenOptions={{
        headerShown: false,
      }}>
      <Stack.Screen name="ProfileScreen" component={Profile} />
      <Stack.Screen name="EditProfile" component={EditProfile} />
    </Stack.Navigator>
  );
};

const HeaderLogo = () => {
  return (
    <Image
      source={require('./../../assets/images/logo-horiz.png')}
      style={styles.logo}
      resizeMode="contain"
    />
  );
};

const renderDrawerContent = (props: any) => {
  return <CustomDrawerContent {...props} />;
};

const BusinessNavigator = () => {
  return (
    <BusinessDrawer.Navigator
      initialRouteName="Dashboard"
      drawerContent={renderDrawerContent}
      screenOptions={({navigation}) => ({
        headerShown: true,
        headerTitle: () => <HeaderLogo />,
        headerTitleAlign: 'center',
        headerStyle: styles.header,
        headerShadowVisible: false,
        headerTintColor: palette.primary,
        sceneContainerStyle: styles.sceneContainer,

        drawerType: 'front',
        drawerStyle: styles.drawer,
        drawerActiveTintColor: palette.primary,
        drawerInactiveTintColor: palette.muted,
        drawerActiveBackgroundColor: palette.primarySoft,
        drawerLabelStyle: styles.drawerLabel,

        headerLeft: () => (
          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.menuButton}
            onPress={() => navigation.dispatch(DrawerActions.toggleDrawer())}>
            <Icon name="menu" size={24} color={palette.primary} />
          </TouchableOpacity>
        ),

        headerRight: () => (
          <View style={styles.headerRightIcon}>
            <Icon name="activity" size={18} color={palette.orange} />
          </View>
        ),
      })}>
      <BusinessDrawer.Screen
        name="Dashboard"
        component={BusinessBottomNavigator}
        options={{
          drawerLabel: 'Dashboard',
          drawerIcon: ({color, size}) => (
            <View style={styles.drawerIconWrap}>
              <Icon name="grid" size={size} color={color} />
            </View>
          ),
        }}
      />

      <BusinessDrawer.Screen
        name="Profile"
        component={ProfileStack}
        options={{
          drawerLabel: 'Profile',
          drawerIcon: ({color, size}) => (
            <View style={styles.drawerIconWrap}>
              <Icon name="user" size={size} color={color} />
            </View>
          ),
        }}
      />
    </BusinessDrawer.Navigator>
  );
};

export default BusinessNavigator;

const styles = StyleSheet.create({
  header: {
    backgroundColor: palette.white,
    elevation: 0,
  },

  logo: {
    width: 165,
    height: 42,
  },

  sceneContainer: {
    backgroundColor: palette.background,
  },

  menuButton: {
    marginLeft: 16,
    width: 42,
    height: 42,
    borderRadius: 18,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: palette.border,
  },

  headerRightIcon: {
    marginRight: 16,
    width: 38,
    height: 38,
    borderRadius: 17,
    backgroundColor: palette.orangeSoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FED7AA',
  },

  drawer: {
    width: 295,
    backgroundColor: palette.white,
  },

  drawerLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: palette.text,
    marginLeft: -8,
  },

  drawerIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 14,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});