export type RootDrawerParamList = {
  Dashboard: undefined;
  Consultations: undefined;
  'Ambulance Requests': undefined;
  Search: undefined;
  Businesses: undefined;
  Contact: undefined;
  Account: undefined;
};

export type ConsultationStackParamList = {
  Consultations: undefined;
  ViewConsultation: {id: string | number};
};

export type AmbulanceRequestsStackParamList = {
  AmbulanceRequests: undefined;
  ViewAmbulanceRequest: {id?: string | number};
};

export type SearchStackParamList = {
  Search: {currentService?: any} | undefined;
  Profile: {id: string | number; service?: any};
};

export type BusinessesStackParamList = {
  Businesses: undefined;
  ViewBusiness: {id?: string | number};
};