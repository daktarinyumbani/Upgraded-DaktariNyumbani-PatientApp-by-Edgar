// import React from 'react';
// import {StatusBar, useColorScheme} from 'react-native';
// import {NavigationContainer} from '@react-navigation/native';
// import {Provider} from 'react-redux';
// import {PersistGate} from 'redux-persist/integration/react';
// import {persistStore} from 'redux-persist';
// import {SafeAreaProvider} from 'react-native-safe-area-context';
// import {MenuProvider} from 'react-native-popup-menu';

// import Navigation from './src/navigation';
// import {navigationRef} from './src/navigation/RootNavigation';
// import store from './src/app/store';

// const persistor = persistStore(store);

// function App() {
//   const isDarkMode = useColorScheme() === 'dark';

//   return (
//     <SafeAreaProvider>
//       <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
//       <MenuProvider>
//         <Provider store={store}>
//           <PersistGate loading={null} persistor={persistor}>
//             <NavigationContainer ref={navigationRef}>
//               <Navigation />
//             </NavigationContainer>
//           </PersistGate>
//         </Provider>
//       </MenuProvider>
//     </SafeAreaProvider>
//   );
// }

// export default App;

import React from 'react';
import {StatusBar, useColorScheme} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {Provider} from 'react-redux';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {MenuProvider} from 'react-native-popup-menu';

import Navigation from './src/navigation';
import {navigationRef} from './src/navigation/RootNavigation';
import store from './src/app/store';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <MenuProvider>
        <Provider store={store}>
          <NavigationContainer ref={navigationRef}>
            <Navigation />
          </NavigationContainer>
        </Provider>
      </MenuProvider>
    </SafeAreaProvider>
  );
}

export default App;