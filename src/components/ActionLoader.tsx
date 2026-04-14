import { View, Text, ActivityIndicator, StyleSheet } from 'react-native'
import React from 'react'
import { colors } from '../utils/colors'


const ActionLoader = ({text }: any) => {
  return (
    <View style={styles.actionLoader }>
      <ActivityIndicator
        color={colors.primaryBlue}
      />
      <Text>{text}...</Text>
    </View>
  )
}

export default ActionLoader

const styles = StyleSheet.create({
   actionLoader: {
    alignItems: 'center',
      zIndex: 1000,
      marginTop: 100,
      position: 'absolute',
      left: '25%',
      backgroundColor: colors.white,
      padding: 20
   }
})