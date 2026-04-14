import React, {useRef} from 'react';
import {GooglePlacesAutocomplete} from 'react-native-google-places-autocomplete';

const PLACES_API_KEY = 'AIzaSyBdEZINT7lRnj8V0Xs840TMX-_3dbGqXMc';

type GooglePlacesInputProps = {
  placeholder?: string;
  setLocation: (location: {lat: number; lng: number} | undefined) => void;
};

const googlePlacesStyles = {
  textInputContainer: {},
  textInput: {
    backgroundColor: 'white',
    width: '100%',
    borderRadius: 6,
    height: 65,
    elevation: 4,
  },
  predefinedPlacesDescription: {
    color: '#1faadb',
  },
};

const GooglePlacesInput = ({
  placeholder = 'Enter Location',
  setLocation,
}: GooglePlacesInputProps) => {
  const ref = useRef(null);

  return (
    <GooglePlacesAutocomplete
      ref={ref}
      placeholder={placeholder}
      fetchDetails={true}
      onPress={(data, details = null) => {
        setLocation(details?.geometry.location);
      }}
      query={{
        key: PLACES_API_KEY,
        language: 'en',
        components: 'country:tz',
      }}
      currentLocation={true}
      currentLocationLabel="Current location"
      nearbyPlacesAPI="GoogleReverseGeocoding"
      renderDescription={(row: any) =>
        row.description || row.formatted_address || row.name
      }
      styles={googlePlacesStyles}
    />
  );
};

export default GooglePlacesInput;