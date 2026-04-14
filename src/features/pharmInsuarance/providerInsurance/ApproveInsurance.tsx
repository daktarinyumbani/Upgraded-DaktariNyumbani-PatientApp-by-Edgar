import {
  ScrollView,
  View,
  Text,
  FlatList,
  StyleSheet,
} from 'react-native';
import React, {useState, useEffect} from 'react';

type InsuranceItem = {
  id: number;
  name: string;
  package: string;
  amount: string;
  status: string;
};

const sampleData: InsuranceItem[] = [
  {
    id: 1,
    name: 'Mgasa Lucas',
    package: 'Gold',
    amount: '10,000',
    status: 'Verified',
  },
  {
    id: 2,
    name: 'Henry Michael',
    package: 'Silver',
    amount: '50,000',
    status: 'Verified',
  },
  {
    id: 3,
    name: 'Kiula Jackson',
    package: 'Bronze',
    amount: '25,000',
    status: 'Verified',
  },
];

const ApproveInsurance = () => {
  const [data, setData] = useState<InsuranceItem[]>(sampleData);

  const fetchData = async () => {
    try {
      const response = await fetch('https://your-backend-api.com/data');
      const jsonData = await response.json();
      setData(jsonData);
    } catch (error) {
      console.log('fetchData error:', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getStatusTextStyle = (status: string) => {
    return status === 'Verified'
      ? styles.statusVerified
      : styles.statusRejected;
  };

  const renderItem = ({item}: {item: InsuranceItem}) => (
    <View style={styles.itemContainer}>
      <Text style={styles.itemName}>{item.name}</Text>
      <Text style={styles.itemText}>{item.package}</Text>
      <Text style={styles.itemText}>{item.amount}</Text>
      <Text style={[styles.itemText, getStatusTextStyle(item.status)]}>
        {item.status}
      </Text>
    </View>
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Approved Services</Text>

      <View style={styles.tableHeader}>
        <Text style={styles.headerText}>Name</Text>
        <Text style={styles.headerText}>Package</Text>
        <Text style={styles.headerText}>Amount</Text>
        <Text style={styles.headerText}>Status</Text>
      </View>

      <FlatList
        data={data}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  tableHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  itemContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    paddingVertical: 10,
  },
  itemName: {
    flex: 2,
    fontWeight: 'bold',
  },
  itemText: {
    flex: 1,
    textAlign: 'center',
  },
  statusVerified: {
    color: 'green',
  },
  statusRejected: {
    color: 'red',
  },
});

export default ApproveInsurance;