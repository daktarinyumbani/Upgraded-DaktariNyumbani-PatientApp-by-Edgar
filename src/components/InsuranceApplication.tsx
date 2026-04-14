import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import React from 'react';
import {colors} from '../utils/colors';

const InsuranceApplication = ({application}: any) => {
  return (
    <TouchableOpacity style={styles.application} key={application.id}>
      <View style={styles.name}>
        <Text>Full Name: </Text>
        <Text style={styles.bold}>
          {' '}
          {application.first_name} {application.middle_name}{' '}
          {application.last_name}
        </Text>
      </View>
      <View style={styles.name}>
        <Text>Member ship No: </Text>
        <Text style={styles.bold}> {application.membership_no}</Text>
      </View>
      <View style={styles.name}>
        <Text>NIDA Number: </Text>
        <Text style={styles.bold}>{application.nida}</Text>
      </View>
      <View style={styles.name}>
        <Text>Insurance Company: </Text>
        <Text style={styles.bold}> {application?.business?.name}</Text>
      </View>
      <View style={styles.statusContainer}>
        <View style={[styles.status, {backgroundColor: colors.warningYellow}]}>
          <Text style={styles.statusText}>{application.application_type}</Text>
        </View>
        <View style={styles.status}>
          <Text style={styles.statusText}>{application.status}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  application: {
    backgroundColor: colors.white,
    padding: 10,
    marginVertical: 10,
  },
  name: {
    marginTop: 8,
    flexDirection: 'row',
  },
  bold: {
    color: colors.black,
    fontWeight: 'bold',
  },
  status: {
    backgroundColor: colors.primaryBlue,
    justifyContent: 'flex-end',
    textAlign: 'center',
    alignSelf: 'flex-end',
    padding: 6,
    borderRadius: 8,
    marginLeft: 5,
  },
  statusText: {
    color: colors.white,
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
});

export default InsuranceApplication;
