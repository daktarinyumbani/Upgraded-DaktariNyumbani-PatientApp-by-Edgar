import {configureStore, combineReducers} from '@reduxjs/toolkit';
import {
  useDispatch,
  useSelector,
  TypedUseSelectorHook,
} from 'react-redux';
import {
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Slices
import userReducer from '../features/auth/userSlice';
import servicesReducer from '../features/services/servicesSlice';
import serviceProvidersReducer from '../features/services/serviceProvidersSlice';
import serviceRequestReducer from '../features/consultations/serviceRequestSlice';
import dialysisReducer from '../features/dialysis/dialysisSlice';
import ambulanceReducer from '../features/ambulance/ambulanceSlice';
import blogReducer from '../features/blog/blogSlice';
import businessesReducer from '../features/businesses/businessesSlice';
import pharmReducer from '../features/pharmInsuarance/pharmSlice';
import cartReducer from '../../cart/cartSlice';
import productReducer from '../features/products/ProductSlice';
import ordersReducer from '../features/orders/OrdersSlice';
import insuranceReducer from '../features/pharmInsuarance/insurance/insuranceSlice';

const rootReducer = combineReducers({
  user: userReducer,
  services: servicesReducer,
  serviceProviders: serviceProvidersReducer,
  serviceRequests: serviceRequestReducer,
  dialysis: dialysisReducer,
  ambulance: ambulanceReducer,
  blog: blogReducer,
  businesses: businessesReducer,
  pharmInsurance: pharmReducer,
  cart: cartReducer,
  products: productReducer,
  orders: ordersReducer,
  insurances: insuranceReducer,
});

const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['user', 'services', 'serviceRequests'],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
      immutableCheck: false,
    }),
  devTools: __DEV__,
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export default store;