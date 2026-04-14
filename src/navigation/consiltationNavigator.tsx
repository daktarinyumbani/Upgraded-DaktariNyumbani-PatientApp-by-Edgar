// // ConsultationsStack.tsx
// import React from 'react';
// import {createNativeStackNavigator} from '@react-navigation/native-stack';
// import Consultations from './../features/consultations/Consultations';
// import ViewConsultation from './../features/consultations/ViewConsultation';

// export type ConsultationStackParamList = {
//   Consultations: undefined;
//   ViewConsultation: {id: string};
// };

// const Stack = createNativeStackNavigator<ConsultationStackParamList>();

// export default function ConsultationsStack() {
//   return (
//     <Stack.Navigator>
//       <Stack.Screen
//         name="Consultations"
//         component={Consultations}
//         options={{headerShown: false}}
//       />
//       <Stack.Screen
//         name="ViewConsultation"
//         getComponent={ViewConsultation}
//         options={{headerShown: false}}
//       />
//     </Stack.Navigator>
//   );
// }
