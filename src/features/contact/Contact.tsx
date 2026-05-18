import React, {useCallback, useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  Linking,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';

import {PageContainer} from '../../components/PageContainer';

type SolidIconName = Extract<
  React.ComponentProps<typeof FontAwesome5>,
  {iconStyle: 'solid'}
>['name'];

type ContactItem = {
  title: string;
  subtitle: string;
  icon: SolidIconName;
  url: string;
  badge?: string;
};

const CONTACT_PHONE = '+255718060903';
const WEBSITE_URL = 'https://myweb.admindaktarinyumbani.org';
const TERMS_URL = 'https://myweb.admindaktarinyumbani.org/terms-and-conditions';
const PRIVACY_URL = 'https://myweb.admindaktarinyumbani.org/privacy-policy';

const palette = {
  background: '#F6FAFF',
  white: '#FFFFFF',
  primaryBlue: '#1D4ED8',
  lightBlue: '#EAF2FF',
  primaryOrange: '#F97316',
  softOrange: '#FFF4EC',
  textDark: '#102A43',
  textMuted: '#6B7A90',
  border: '#E6EDF7',
  success: '#10B981',
  successBg: '#ECFDF5',
  danger: '#DC2626',
  dangerBg: '#FEF2F2',
};

const contactItems: ContactItem[] = [
  {
    title: 'Phone Support',
    subtitle: '+255 718 060 903',
    icon: 'phone-alt',
    url: `tel:${CONTACT_PHONE}`,
    badge: 'Call',
  },
  {
    title: 'Official Website',
    subtitle: 'myweb.admindaktarinyumbani.org',
    icon: 'globe-africa',
    url: WEBSITE_URL,
    badge: 'Visit',
  },
  {
    title: 'Terms and Conditions',
    subtitle: 'Read service terms and usage conditions',
    icon: 'file-contract',
    url: TERMS_URL,
  },
  {
    title: 'Privacy Policy',
    subtitle: 'Read how your information is protected',
    icon: 'shield-alt',
    url: PRIVACY_URL,
  },
];

function Contact() {
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
  try {
    setRefreshing(true);
    await new Promise<void>(resolve => setTimeout(() => resolve(), 700));
  } finally {
    setRefreshing(false);
  }
}, []);

  const openLink = useCallback(async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);

      if (!supported) {
        Alert.alert('Unable to open link', 'This link cannot be opened now.');
        return;
      }

      await Linking.openURL(url);
    } catch {
      Alert.alert('Error', 'Something went wrong while opening this link.');
    }
  }, []);

  const renderContactItem = (item: ContactItem) => {
    return (
      <TouchableOpacity
        key={item.title}
        activeOpacity={0.85}
        style={styles.contactCard}
        onPress={() => openLink(item.url)}>
        <View style={styles.contactLeft}>
          <View style={styles.iconCircle}>
            <FontAwesome5
              iconStyle="solid"
              name={item.icon}
              size={17}
              color={palette.primaryBlue}
            />
          </View>

          <View style={styles.contactTextWrap}>
            <Text style={styles.contactTitle}>{item.title}</Text>
            <Text style={styles.contactSubtitle}>{item.subtitle}</Text>
          </View>
        </View>

        <View style={styles.contactRight}>
          {item.badge ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{item.badge}</Text>
            </View>
          ) : null}

          <FontAwesome5
            iconStyle="solid"
            name="chevron-right"
            size={12}
            color={palette.textMuted}
          />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentInsetAdjustmentBehavior="never"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        <PageContainer>
          <View style={styles.heroCard}>
            <View style={styles.heroIconCircle}>
              <FontAwesome5
                iconStyle="solid"
                name="headset"
                size={24}
                color={palette.primaryOrange}
              />
            </View>

            <View style={styles.heroBadge}>
              <View style={styles.heroBadgeDot} />
              <Text style={styles.heroBadgeText}>Support Center</Text>
            </View>

            <Text style={styles.heroTitle}>Contact Us</Text>

            <Text style={styles.heroSubtitle}>
              Reach our health support team, visit our official website, or read
              important service documents.
            </Text>
          </View>

          <View style={styles.quickSupportCard}>
            <View style={styles.quickSupportIcon}>
              <FontAwesome5
                iconStyle="solid"
                name="heartbeat"
                size={16}
                color={palette.success}
              />
            </View>

            <View style={styles.quickSupportTextWrap}>
              <Text style={styles.quickSupportTitle}>Health assistance</Text>
              <Text style={styles.quickSupportSubtitle}>
                For urgent support, call our team directly.
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.callNowButton}
              onPress={() => openLink(`tel:${CONTACT_PHONE}`)}>
              <Text style={styles.callNowText}>Call</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Support Options</Text>
            <Text style={styles.sectionSubtitle}>
              Choose how you would like to reach us
            </Text>
          </View>

          <View style={styles.listCard}>
            {contactItems.map(renderContactItem)}
          </View>

          <View style={styles.noticeCard}>
            <View style={styles.noticeIcon}>
              <FontAwesome5
                iconStyle="solid"
                name="info-circle"
                size={15}
                color={palette.primaryOrange}
              />
            </View>

            <View style={styles.noticeTextWrap}>
              <Text style={styles.noticeTitle}>Service note</Text>
              <Text style={styles.noticeText}>
                Our team will guide you through consultations, appointments,
                pharmacy support, and service requests.
              </Text>
            </View>
          </View>
        </PageContainer>
      </ScrollView>
    </SafeAreaView>
  );
}

export default Contact;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollContent: {
    paddingTop: 16,
    paddingBottom: 30,
  },
  heroCard: {
    backgroundColor: palette.primaryBlue,
    borderRadius: 24,
    padding: 20,
    shadowColor: '#0F172A',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
  heroIconCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: palette.softOrange,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  heroBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.softOrange,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 12,
  },
  heroBadgeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: palette.primaryOrange,
    marginRight: 8,
  },
  heroBadgeText: {
    color: palette.primaryOrange,
    fontSize: 12,
    fontWeight: '800',
  },
  heroTitle: {
    color: palette.white,
    fontSize: 28,
    fontWeight: '900',
  },
  heroSubtitle: {
    marginTop: 8,
    color: '#DCE8FF',
    fontSize: 13,
    lineHeight: 20,
  },
  quickSupportCard: {
    marginTop: 18,
    backgroundColor: palette.successBg,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 18,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  quickSupportIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: palette.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  quickSupportTextWrap: {
    flex: 1,
  },
  quickSupportTitle: {
    color: palette.textDark,
    fontSize: 14,
    fontWeight: '900',
  },
  quickSupportSubtitle: {
    marginTop: 3,
    color: palette.textMuted,
    fontSize: 12,
    lineHeight: 17,
  },
  callNowButton: {
    backgroundColor: palette.primaryBlue,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  callNowText: {
    color: palette.white,
    fontSize: 12,
    fontWeight: '900',
  },
  sectionHeader: {
    marginTop: 24,
    marginBottom: 10,
  },
  sectionTitle: {
    color: palette.textDark,
    fontSize: 22,
    fontWeight: '900',
  },
  sectionSubtitle: {
    marginTop: 4,
    color: palette.textMuted,
    fontSize: 12,
  },
  listCard: {
    backgroundColor: palette.white,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: palette.border,
    padding: 8,
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  contactCard: {
    minHeight: 76,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  contactLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 10,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: palette.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  contactTextWrap: {
    flex: 1,
  },
  contactTitle: {
    color: palette.textDark,
    fontSize: 14,
    fontWeight: '900',
  },
  contactSubtitle: {
    marginTop: 4,
    color: palette.textMuted,
    fontSize: 12,
    lineHeight: 17,
  },
  contactRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badge: {
    backgroundColor: palette.softOrange,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 5,
    marginRight: 8,
  },
  badgeText: {
    color: palette.primaryOrange,
    fontSize: 10,
    fontWeight: '900',
  },
  noticeCard: {
    marginTop: 18,
    backgroundColor: palette.white,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 18,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  noticeIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: palette.softOrange,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  noticeTextWrap: {
    flex: 1,
  },
  noticeTitle: {
    color: palette.textDark,
    fontSize: 13,
    fontWeight: '900',
  },
  noticeText: {
    marginTop: 4,
    color: palette.textMuted,
    fontSize: 12,
    lineHeight: 18,
  },
});