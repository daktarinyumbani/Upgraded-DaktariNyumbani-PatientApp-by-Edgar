import React, {useMemo} from 'react';
import {
  Alert,
  Image,
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  ScrollView,
} from 'react-native';
import {DrawerContentComponentProps} from '@react-navigation/drawer';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';
import {useSelector} from 'react-redux';

import {RootState, useAppDispatch} from '../app/store';
import {userLogout} from '../features/auth/userSlice';
import {services} from '../utils/app-services';

type SolidIconName = Extract<
  React.ComponentProps<typeof FontAwesome5>,
  {iconStyle: 'solid'}
>['name'];

type DrawerItem = {
  name: string;
  icon: SolidIconName;
  screen: string;
  options: Record<string, any>;
  badge?: string;
};

const palette = {
  background: '#F6FAFF',
  white: '#FFFFFF',
  primaryBlue: '#1D4ED8',
  deepBlue: '#123B8C',
  lightBlue: '#EAF2FF',
  softBlue: '#F3F8FF',
  primaryOrange: '#F97316',
  softOrange: '#FFF4EC',
  green: '#10B981',
  softGreen: '#ECFDF5',
  red: '#EF4444',
  softRed: '#FEF2F2',
  textDark: '#102A43',
  textMuted: '#6B7A90',
  border: '#E6EDF7',
};

const patientIcon = 'user-injured' as SolidIconName;
const providerIcon = 'clinic-medical' as SolidIconName;

const CustomDrawerContent = (props: DrawerContentComponentProps) => {
  const dispatch = useAppDispatch();
  const {user} = useSelector((state: RootState) => state.user);

  const activeRouteName = props.state.routeNames[props.state.index];

  const userName = useMemo(() => {
    const firstName = user?.first_name ?? '';
    const lastName = user?.last_name ?? '';
    const fullName = `${firstName} ${lastName}`.trim();

    return fullName || 'Health User';
  }, [user?.first_name, user?.last_name]);

  const accountType =
    user?.business == null ? 'Patient Account' : 'Provider Account';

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
            badge: 'Track',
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
            options: {
              screen: 'AmbulancePage',
            },
            badge: '24/7',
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
            icon: 'phone-alt',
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

  const confirmLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to log out?', [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: () => {
          dispatch(userLogout());
        },
      },
    ]);
  };

  const navigateToItem = (item: DrawerItem) => {
    props.navigation.navigate(item.screen as any, item.options as any);
  };

  const renderDrawerItem = (item: DrawerItem) => {
    const isActive = activeRouteName === item.screen;

    return (
      <TouchableOpacity
        key={`${item.screen}-${item.name}`}
        activeOpacity={0.85}
        style={[styles.drawerItem, isActive ? styles.drawerItemActive : null]}
        onPress={() => navigateToItem(item)}>
        <View
          style={[
            styles.iconContainer,
            isActive ? styles.iconContainerActive : null,
          ]}>
          <FontAwesome5
            iconStyle="solid"
            name={item.icon}
            size={16}
            color={isActive ? palette.white : palette.primaryBlue}
          />
        </View>

        <Text
          numberOfLines={1}
          style={[
            styles.drawerItemText,
            isActive ? styles.drawerItemTextActive : null,
          ]}>
          {item.name}
        </Text>

        {item.badge ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{item.badge}</Text>
          </View>
        ) : null}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.fixedTopContent}>
        <View style={styles.headerCard}>
          <View style={styles.logoRow}>
            <Image
              source={require('../../assets/images/logo-horiz.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          <View style={styles.healthBadge}>
            <View style={styles.healthDot} />
            <Text style={styles.healthBadgeText}>Digital Health Panel</Text>
          </View>
        </View>

        <View style={styles.userCard}>
          <View style={styles.avatarCircle}>
            <FontAwesome5
              iconStyle="solid"
              name={user?.business == null ? patientIcon : providerIcon}
              size={18}
              color={palette.white}
            />
          </View>

          <View style={styles.userInfo}>
            <Text numberOfLines={1} style={styles.userName}>
              {userName}
            </Text>
            <Text style={styles.userRole}>{accountType}</Text>
          </View>
        </View>

        <View style={styles.quickCareCard}>
          <View style={styles.quickCareIcon}>
            <FontAwesome5
              iconStyle="solid"
              name="heartbeat"
              size={15}
              color={palette.green}
            />
          </View>

          <View style={styles.quickCareTextWrap}>
            <Text style={styles.quickCareTitle}>Care Access</Text>
            <Text style={styles.quickCareSubtitle}>
              Book, consult, order medicine, and manage requests.
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Main Services</Text>

        <ScrollView
          style={styles.servicesScroll}
          contentContainerStyle={styles.drawerList}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          {drawerItems.map(renderDrawerItem)}
        </ScrollView>
      </View>

      <View style={styles.fixedBottomContent}>
        <View style={styles.supportCard}>
          <View style={styles.supportIcon}>
            <FontAwesome5
              iconStyle="solid"
              name="headset"
              size={16}
              color={palette.primaryOrange}
            />
          </View>

          <View style={styles.supportTextWrap}>
            <Text style={styles.supportTitle}>Need medical help?</Text>
            <Text style={styles.supportSubtitle}>
              Contact support or request urgent care.
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.logoutButton}
          onPress={confirmLogout}>
          <View style={styles.logoutIcon}>
            <FontAwesome5
              iconStyle="solid"
              name="sign-out-alt"
              size={15}
              color={palette.red}
            />
          </View>

          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>Kiula Version</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background,
  },
  fixedTopContent: {
    paddingTop: 8,
  },
  headerCard: {
    marginHorizontal: 14,
    marginTop: 8,
    backgroundColor: palette.primaryBlue,
    borderRadius: 24,
    padding: 16,
    shadowColor: '#0F172A',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
  logoRow: {
    backgroundColor: palette.white,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  logo: {
    width: '100%',
    height: 54,
  },
  healthBadge: {
    marginTop: 12,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.softOrange,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  healthDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: palette.primaryOrange,
    marginRight: 8,
  },
  healthBadgeText: {
    color: palette.primaryOrange,
    fontSize: 11,
    fontWeight: '800',
  },
  userCard: {
    marginTop: 14,
    marginHorizontal: 14,
    backgroundColor: palette.white,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: palette.border,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: palette.primaryBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    color: palette.textDark,
    fontSize: 14,
    fontWeight: '900',
  },
  userRole: {
    marginTop: 3,
    color: palette.textMuted,
    fontSize: 11,
    fontWeight: '700',
  },
  quickCareCard: {
    marginTop: 12,
    marginHorizontal: 14,
    backgroundColor: palette.softGreen,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 18,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  quickCareIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: palette.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  quickCareTextWrap: {
    flex: 1,
  },
  quickCareTitle: {
    color: palette.textDark,
    fontSize: 13,
    fontWeight: '900',
  },
  quickCareSubtitle: {
    marginTop: 3,
    color: palette.textMuted,
    fontSize: 11,
    lineHeight: 16,
  },
  section: {
    flex: 1,
    minHeight: 0,
    marginTop: 16,
  },
  sectionTitle: {
    marginHorizontal: 18,
    marginBottom: 8,
    color: palette.textMuted,
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  servicesScroll: {
    flex: 1,
  },
  drawerList: {
    paddingHorizontal: 10,
    paddingBottom: 8,
  },
  drawerItem: {
    minHeight: 52,
    borderRadius: 18,
    paddingHorizontal: 10,
    marginBottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  drawerItemActive: {
    backgroundColor: palette.lightBlue,
    borderWidth: 1,
    borderColor: '#C7DDFF',
  },
  iconContainer: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: palette.softBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  iconContainerActive: {
    backgroundColor: palette.primaryBlue,
  },
  drawerItemText: {
    flex: 1,
    color: palette.textDark,
    fontSize: 13,
    fontWeight: '800',
  },
  drawerItemTextActive: {
    color: palette.primaryBlue,
  },
  badge: {
    marginLeft: 8,
    backgroundColor: palette.softOrange,
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 4,
  },
  badgeText: {
    color: palette.primaryOrange,
    fontSize: 9,
    fontWeight: '900',
  },
  fixedBottomContent: {
    paddingTop: 6,
  },
  supportCard: {
    marginHorizontal: 14,
    backgroundColor: palette.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: palette.border,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  supportIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: palette.softOrange,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  supportTextWrap: {
    flex: 1,
  },
  supportTitle: {
    color: palette.textDark,
    fontSize: 13,
    fontWeight: '900',
  },
  supportSubtitle: {
    marginTop: 3,
    color: palette.textMuted,
    fontSize: 11,
    lineHeight: 16,
  },
  footer: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: palette.border,
    backgroundColor: palette.background,
  },
  logoutButton: {
    height: 50,
    borderRadius: 18,
    backgroundColor: palette.white,
    borderWidth: 1,
    borderColor: '#FECACA',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  logoutIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: palette.softRed,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  logoutText: {
    color: palette.red,
    fontSize: 14,
    fontWeight: '900',
  },
  versionText: {
    marginTop: 10,
    textAlign: 'center',
    color: palette.textMuted,
    fontSize: 10,
    fontWeight: '700',
  },
});

export default CustomDrawerContent;