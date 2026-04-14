import React from 'react';
import {useSelector} from 'react-redux';
import {RootState} from '../app/store';
import AuthStack from './AuthNavigator';
import DrawerNavigator from './DrawerNavigator';
import BusinessNavigator from './BusinessNavigator';

const Navigation = () => {
  const {user, loading} = useSelector((state: RootState) => state.user);

  if (loading) {
    return null;
  }

  if (!user?.token) {
    return <AuthStack />;
  }

  if (!user?.business) {
    return <DrawerNavigator />;
  }

  return <BusinessNavigator />;
};

export default Navigation;