import React, {useMemo} from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  Linking,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useSelector} from 'react-redux';
import Pdf from 'react-native-pdf';
import {Feather as Icon} from '@react-native-vector-icons/feather';

import {RootState} from '../../app/store';
import Avatar from '../../components/Avatar';

type ProfileBusiness = {
  name?: string;
  business_type?: string;
  type?: string;
  phone?: string;
  latitude?: number | string | null;
  longitude?: number | string | null;
  address?: string;
  bio?: string;
  doc_url?: string;
  active?: number | boolean;
  [key: string]: any;
};

type ProfileUser = {
  first_name?: string;
  last_name?: string;
  phone?: string;
  email?: string;
  account?: string;
  business?: ProfileBusiness | null;
  [key: string]: any;
};

const palette = {
  primary: '#1D4ED8',
  primarySoft: '#EAF2FF',
  orange: '#F97316',
  orangeSoft: '#FFF1E8',
  green: '#16A34A',
  greenSoft: '#EAFBF1',
  red: '#DC2626',
  redSoft: '#FFF1F2',
  amber: '#D97706',
  amberSoft: '#FFF7ED',
  background: '#F7FAFF',
  card: '#FFFFFF',
  text: '#102A43',
  muted: '#6B7A90',
  border: '#E6EDF7',
  softBorder: '#EEF4FC',
  white: '#FFFFFF',
};

const formatAccountLabel = (value?: string) => {
  if (!value) {
    return 'Business Account';
  }

  return value
    .replace(/_/g, ' ')
    .split(' ')
    .map(word => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join(' ');
};

const Profile = ({navigation}: any) => {
  const {width} = useWindowDimensions();

  const {user} = useSelector(
    (state: RootState) =>
      state.user as {
        user: ProfileUser | null;
      },
  );

  const business = user?.business ?? null;

  const fullName = `${user?.first_name ?? ''} ${user?.last_name ?? ''}`.trim();

  const displayName = fullName || 'Business User';

  const businessType =
    business?.business_type || business?.type || user?.account || 'business';

  const businessTypeLabel = formatAccountLabel(businessType);

  const docUrl = business?.doc_url ?? '';

  const isPdfDocument = useMemo(() => {
    return docUrl.toLowerCase().includes('.pdf');
  }, [docUrl]);

  const isBusinessActive = business?.active === true || business?.active === 1;

  const documentHeight = Math.min(width * 0.82, 360);

  const openDocument = async () => {
    if (!docUrl) {
      return;
    }

    try {
      await Linking.openURL(docUrl);
    } catch {
      //
    }
  };

  const navigateToEditProfile = () => {
    navigation.navigate('EditProfile', {
      screen: 'EditProfile',
      params: {user},
    });
  };

  const renderInfoRow = ({
    icon,
    label,
    value,
    tone = 'blue',
  }: {
    icon: string;
    label: string;
    value?: string | number | null;
    tone?: 'blue' | 'orange' | 'green';
  }) => {
    const iconStyle =
      tone === 'orange'
        ? styles.orangeIconWrap
        : tone === 'green'
          ? styles.greenIconWrap
          : styles.blueIconWrap;

    const iconColor =
      tone === 'orange'
        ? palette.orange
        : tone === 'green'
          ? palette.green
          : palette.primary;

    return (
      <View style={styles.infoRow}>
        <View style={[styles.infoIconWrap, iconStyle]}>
          <Icon name={icon as any} size={18} color={iconColor} />
        </View>

        <View style={styles.infoTextWrap}>
          <Text style={styles.infoLabel}>{label}</Text>
          <Text style={styles.infoValue}>
            {value ? String(value) : 'Not provided'}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <View style={styles.avatarWrap}>
              <Avatar name={displayName} dimensions={76} />
            </View>

            <View style={styles.heroTextWrap}>
              <Text style={styles.heroEyebrow}>Health Business Profile</Text>
              <Text style={styles.heroTitle}>{displayName}</Text>

              <View style={styles.accountPill}>
                <View style={styles.liveDot} />
                <Text style={styles.accountPillText}>{businessTypeLabel}</Text>
              </View>
            </View>
          </View>

          <Text style={styles.heroSubtitle}>
            Manage your business identity, contact details, authorization
            document, and public profile information.
          </Text>
        </View>

        <View style={styles.statusGrid}>
          <View style={styles.statusCard}>
            <View style={styles.statusIconBlue}>
              <Icon name="briefcase" size={18} color={palette.primary} />
            </View>
            <Text style={styles.statusTitle}>Business</Text>
            <Text style={styles.statusValue}>
              {business?.name || 'Not set'}
            </Text>
          </View>

          <View style={styles.statusCard}>
            <View
              style={
                isBusinessActive
                  ? styles.statusIconGreen
                  : styles.statusIconOrange
              }>
              <Icon
                name={isBusinessActive ? 'check-circle' : 'clock'}
                size={18}
                color={isBusinessActive ? palette.green : palette.orange}
              />
            </View>
            <Text style={styles.statusTitle}>Status</Text>
            <Text
              style={[
                styles.statusValue,
                isBusinessActive ? styles.activeText : styles.pendingText,
              ]}>
              {isBusinessActive ? 'Active' : 'Pending'}
            </Text>
          </View>
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIcon}>
              <Icon name="info" size={18} color={palette.primary} />
            </View>

            <View>
              <Text style={styles.sectionTitle}>Business Information</Text>
              <Text style={styles.sectionSubtitle}>
                Official business details
              </Text>
            </View>
          </View>

          {renderInfoRow({
            icon: 'home',
            label: 'Business Name',
            value: business?.name,
          })}

          <View style={styles.divider} />

          {renderInfoRow({
            icon: 'tag',
            label: 'Business Type',
            value: businessTypeLabel,
            tone: 'orange',
          })}

          <View style={styles.divider} />

          {renderInfoRow({
            icon: 'phone',
            label: 'Business Phone',
            value: business?.phone || user?.phone,
            tone: 'green',
          })}

          <View style={styles.divider} />

          {renderInfoRow({
            icon: 'mail',
            label: 'Email Address',
            value: user?.email,
          })}
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconOrange}>
              <Icon name="map-pin" size={18} color={palette.orange} />
            </View>

            <View>
              <Text style={styles.sectionTitle}>Location</Text>
              <Text style={styles.sectionSubtitle}>
                Business address information
              </Text>
            </View>
          </View>

          <View style={styles.locationBox}>
            <Icon name="navigation" size={20} color={palette.primary} />

            <View style={styles.locationTextWrap}>
              <Text style={styles.locationTitle}>Address</Text>
              <Text style={styles.locationText}>
                {business?.address || 'No address provided'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconGreen}>
              <Icon name="file-text" size={18} color={palette.green} />
            </View>

            <View>
              <Text style={styles.sectionTitle}>Business Biography</Text>
              <Text style={styles.sectionSubtitle}>
                Short description shown for this business
              </Text>
            </View>
          </View>

          <Text style={styles.bioText}>
            {business?.bio?.trim()
              ? business.bio
              : 'No biography has been added yet.'}
          </Text>
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.documentHeader}>
            <View style={styles.sectionHeaderNoMargin}>
              <View style={styles.sectionIcon}>
                <Icon name="file" size={18} color={palette.primary} />
              </View>

              <View>
                <Text style={styles.sectionTitle}>Authorization Document</Text>
                <Text style={styles.sectionSubtitle}>
                  Permit or verification document
                </Text>
              </View>
            </View>

            {docUrl ? (
              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.openDocButton}
                onPress={openDocument}>
                <Text style={styles.openDocText}>Open</Text>
                <Icon name="external-link" size={14} color={palette.primary} />
              </TouchableOpacity>
            ) : null}
          </View>

          {docUrl ? (
            <View style={[styles.docPreviewCard, {height: documentHeight}]}>
              {isPdfDocument ? (
                <Pdf
                  source={{uri: docUrl}}
                  style={styles.docPreview}
                  maxScale={3}
                  trustAllCerts={false}
                />
              ) : (
                <Image
                  source={{uri: docUrl}}
                  style={styles.docPreview}
                  resizeMode="cover"
                />
              )}
            </View>
          ) : (
            <View style={styles.emptyDocumentCard}>
              <View style={styles.emptyDocumentIcon}>
                <Icon name="file-minus" size={24} color={palette.primary} />
              </View>

              <Text style={styles.emptyDocumentTitle}>No document uploaded</Text>
              <Text style={styles.emptyDocumentText}>
                Your authorization permit will appear here after upload.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <TouchableOpacity
        activeOpacity={0.9}
        style={styles.editFab}
        onPress={navigateToEditProfile}>
        <Icon name="edit-3" size={24} color={palette.white} />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default Profile;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollView: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 120,
  },
  heroCard: {
    backgroundColor: palette.primary,
    borderRadius: 28,
    padding: 22,
    shadowColor: '#0F172A',
    shadowOpacity: 0.14,
    shadowRadius: 14,
    shadowOffset: {width: 0, height: 8},
    elevation: 6,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarWrap: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  heroTextWrap: {
    flex: 1,
  },
  heroEyebrow: {
    color: '#BFDBFE',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  heroTitle: {
    color: palette.white,
    fontSize: 23,
    fontWeight: '900',
  },
  heroSubtitle: {
    marginTop: 16,
    color: '#E0ECFF',
    fontSize: 13,
    lineHeight: 20,
  },
  accountPill: {
    marginTop: 10,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#22C55E',
    marginRight: 8,
  },
  accountPillText: {
    color: palette.white,
    fontSize: 12,
    fontWeight: '800',
  },
  statusGrid: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statusCard: {
    width: '48%',
    backgroundColor: palette.card,
    borderRadius: 22,
    padding: 15,
    borderWidth: 1,
    borderColor: palette.softBorder,
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 5},
    elevation: 2,
  },
  statusIconBlue: {
    width: 40,
    height: 40,
    borderRadius: 17,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statusIconGreen: {
    width: 40,
    height: 40,
    borderRadius: 17,
    backgroundColor: palette.greenSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statusIconOrange: {
    width: 40,
    height: 40,
    borderRadius: 17,
    backgroundColor: palette.orangeSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statusTitle: {
    color: palette.muted,
    fontSize: 12,
    fontWeight: '800',
  },
  statusValue: {
    marginTop: 4,
    color: palette.text,
    fontSize: 14,
    fontWeight: '900',
  },
  activeText: {
    color: palette.green,
  },
  pendingText: {
    color: palette.orange,
  },
  sectionCard: {
    marginTop: 16,
    backgroundColor: palette.card,
    borderRadius: 26,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.softBorder,
    shadowColor: '#0F172A',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: {width: 0, height: 4},
    elevation: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionHeaderNoMargin: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  sectionIcon: {
    width: 40,
    height: 40,
    borderRadius: 17,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  sectionIconOrange: {
    width: 40,
    height: 40,
    borderRadius: 17,
    backgroundColor: palette.orangeSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  sectionIconGreen: {
    width: 40,
    height: 40,
    borderRadius: 17,
    backgroundColor: palette.greenSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  sectionTitle: {
    color: palette.text,
    fontSize: 16,
    fontWeight: '900',
  },
  sectionSubtitle: {
    marginTop: 3,
    color: palette.muted,
    fontSize: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  blueIconWrap: {
    backgroundColor: palette.primarySoft,
  },
  orangeIconWrap: {
    backgroundColor: palette.orangeSoft,
  },
  greenIconWrap: {
    backgroundColor: palette.greenSoft,
  },
  infoTextWrap: {
    flex: 1,
  },
  infoLabel: {
    color: palette.muted,
    fontSize: 12,
    fontWeight: '800',
  },
  infoValue: {
    marginTop: 3,
    color: palette.text,
    fontSize: 14,
    fontWeight: '900',
  },
  divider: {
    height: 1,
    backgroundColor: palette.softBorder,
    marginVertical: 13,
  },
  locationBox: {
    backgroundColor: palette.background,
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: palette.border,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  locationTextWrap: {
    flex: 1,
    marginLeft: 12,
  },
  locationTitle: {
    color: palette.text,
    fontSize: 13,
    fontWeight: '900',
  },
  locationText: {
    marginTop: 5,
    color: palette.muted,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '700',
  },
  bioText: {
    color: palette.text,
    fontSize: 13,
    lineHeight: 21,
    fontWeight: '600',
  },
  documentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  openDocButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
  },
  openDocText: {
    color: palette.primary,
    fontSize: 12,
    fontWeight: '900',
    marginRight: 5,
  },
  docPreviewCard: {
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.border,
  },
  docPreview: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  emptyDocumentCard: {
    backgroundColor: palette.background,
    borderRadius: 22,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: palette.border,
  },
  emptyDocumentIcon: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyDocumentTitle: {
    color: palette.text,
    fontSize: 15,
    fontWeight: '900',
  },
  emptyDocumentText: {
    marginTop: 6,
    color: palette.muted,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },
  editFab: {
    position: 'absolute',
    right: 22,
    bottom: 28,
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: palette.orange,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
    elevation: 12,
    shadowColor: '#0F172A',
    shadowOpacity: 0.22,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 6,
    },
    borderWidth: 4,
    borderColor: palette.white,
  },
});