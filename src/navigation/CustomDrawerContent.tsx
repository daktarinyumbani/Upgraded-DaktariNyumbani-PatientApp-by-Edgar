import * as React from 'react';
import {
  DrawerContentScrollView,
  DrawerContentComponentProps,
} from '@react-navigation/drawer';
import {Alert, Image, View, StyleSheet} from 'react-native';
import styled from 'styled-components/native';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';
import {useSelector} from 'react-redux';

import {RootState, useAppDispatch} from '../app/store';
import {userLogout} from '../features/auth/userSlice';
import {globalStyles} from '../style/global';
import {colors} from '../utils/colors';
import TextView from '../components/TextView';
import {services} from '../utils/app-services';

const DrawerHeader = styled.View`
  height: 120px;
  align-items: flex-start;
  justify-content: center;
  margin-left: 10px;
  padding-top: 35px;
`;

const DrawerRow = styled.TouchableOpacity`
  flex-direction: row;
  padding-vertical: 2px;
  align-items: center;
`;

const DrawerIconContainer = styled.View`
  padding: 15px;
  padding-right: 20px;
  width: 75px;
`;

const DrawerRowsContainer = styled.View`
  margin-top: 10px;
`;

type SolidIconName = Extract<
  React.ComponentProps<typeof FontAwesome5>,
  {iconStyle: 'solid'}
>['name'];

type DrawerItem = {
  name: string;
  icon: SolidIconName;
  screen: string;
  options: Record<string, any>;
};

const CustomDrawerContent = (props: DrawerContentComponentProps) => {
  const dispatch = useAppDispatch();
  const {user} = useSelector((state: RootState) => state.user);

  const drawerItems: DrawerItem[] =
    user?.business == null
      ? [
          {
            name: 'Dashboard',
            icon: 'shield-alt',
            screen: 'Dashboard',
            options: {
              screen: 'Dashboard',
            },
          },
          {
            name: 'Home Visit',
            icon: 'home',
            screen: 'SearchStack',
            options: {
              screen: 'Search',
              params: {
                currentService: services[0],
              },
            },
          },
          {
            name: 'Hospital Appointments',
            icon: 'hospital-user',
            screen: 'SearchStack',
            options: {
              screen: 'Search',
              params: {
                currentService: services[1],
              },
            },
          },
          {
            name: 'Orders',
            icon: 'dolly',
            screen: 'PatientOrders',
            options: {},
          },
          {
            name: 'Family Dr. / Abroad Hospitals',
            icon: 'user-md',
            screen: 'SearchStack',
            options: {
              screen: 'Search',
              params: {
                currentService: services[2],
              },
            },
          },
          {
            name: 'Ambulance',
            icon: 'ambulance',
            screen: 'AmbulanceStack',
            options: {screen: 'AmbulancePage'},
          },
          {
            name: 'Requests & Consultations',
            icon: 'stethoscope',
            screen: 'ConsultationsStack',
            options: {},
          },
          {
            name: 'Ambulance Requests',
            icon: 'ambulance',
            screen: 'AmbulanceRequestsStack',
            options: {
              screen: 'AmbulanceRequests',
            },
          },
          {
            name: 'Pharm/Insurance',
            icon: 'capsules',
            screen: 'PharmInsuaranceStack',
            options: {
              params: {
                currentService: services[5],
              },
            },
          },
          {
            name: 'Account',
            icon: 'user-circle',
            screen: 'Account',
            options: {},
          },
          {
            name: 'Contact Us',
            icon: 'phone',
            screen: 'Contact',
            options: {},
          },
        ]
      : [
          {
            name: 'Dashboard',
            icon: 'shield-alt',
            screen: 'Dashboard',
            options: {
              screen: 'Dashboard',
            },
          },
          {
            name: 'Profile',
            icon: 'user-circle',
            screen: 'Profile',
            options: {
              screen: 'Profile',
            },
          },
        ];

  const confirmLogout = () =>
    Alert.alert('Logout', 'Are you sure you want to log out?', [
      {
        text: 'Cancel',
        onPress: () => console.log('Cancel Logout'),
        style: 'cancel',
      },
      {
        text: 'OK',
        onPress: () => {
          dispatch(userLogout());
        },
      },
    ]);

  return (
    <DrawerContentScrollView {...props}>
      <DrawerHeader>
        <Image
          source={require('../../assets/images/logo-horiz.png')}
          style={styles.logo}
        />

        <View style={globalStyles.marginTop20}>
          <TextView
            fontSize={11}
            color={colors.primaryBlue}
            type="regular"
            align="left">
            Kiula Version
          </TextView>
        </View>
      </DrawerHeader>

      <DrawerRowsContainer>
        {drawerItems.map((item, index) => (
          <DrawerRow
            key={`${item.screen}-${index}`}
            onPress={() => {
              props.navigation.navigate(item.screen as any, item.options as any);
            }}>
            <DrawerIconContainer>
              <FontAwesome5
                iconStyle="solid"
                name={item.icon}
                color={colors.alsoGrey}
                size={25}
              />
            </DrawerIconContainer>

            <TextView
              fontSize={14}
              color={colors.alsoGrey}
              type="regular"
              align="center">
              {item.name}
            </TextView>
          </DrawerRow>
        ))}

        <DrawerRow onPress={confirmLogout}>
          <DrawerIconContainer>
            <FontAwesome5
              iconStyle="solid"
              name="sign-out-alt"
              color={colors.alsoGrey}
              size={25}
            />
          </DrawerIconContainer>

          <TextView
            fontSize={14}
            color={colors.alsoGrey}
            type="regular"
            align="center">
            Logout
          </TextView>
        </DrawerRow>
      </DrawerRowsContainer>
    </DrawerContentScrollView>
  );
};

const styles = StyleSheet.create({
  logo: {
    width: '90%',
    height: 82,
  },
});

export default CustomDrawerContent;