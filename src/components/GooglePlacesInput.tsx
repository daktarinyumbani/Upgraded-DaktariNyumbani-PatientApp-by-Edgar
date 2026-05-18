import React, {useEffect, useRef} from 'react';
import {Platform} from 'react-native';
import {GooglePlacesAutocomplete} from 'react-native-google-places-autocomplete';

const PLACES_API_KEY = 'AIzaSyDtenw78ofyI_fDp3vmNt2PSL45Hyy7KcM';

export type SelectedLocation = {
  lat: number;
  lng: number;
  label: string;
};

type GooglePlacesInputProps = {
  placeholder?: string;
  value?: string;
  setLocation: (location: SelectedLocation | undefined) => void;
};

const GooglePlacesInput = ({
  placeholder = 'Enter Location',
  value,
  setLocation,
}: GooglePlacesInputProps) => {
  const ref = useRef<any>(null);

  useEffect(() => {
    if (!ref.current) {
      return;
    }

    ref.current.setAddressText(value ?? '');
  }, [value]);

  return (
    <GooglePlacesAutocomplete
      ref={ref}
      placeholder={placeholder}
      fetchDetails={true}
      minLength={3}
      debounce={400}
      timeout={10000}
      listViewDisplayed="auto"
      keepResultsAfterBlur={true}
      keyboardShouldPersistTaps="handled"
      nearbyPlacesAPI="GoogleReverseGeocoding"
      currentLocation={false}
      onFail={error => {
        console.log('GooglePlacesAutocomplete error:', error);
      }}
      onTimeout={() => {
        console.log('GooglePlacesAutocomplete timeout');
      }}
      onNotFound={() => {
        console.log('No place details found');
      }}
      onPress={(data, details = null) => {
        const coords = details?.geometry?.location;
        const label =
          data?.description ||
          details?.formatted_address ||
          details?.name ||
          '';

        if (coords?.lat && coords?.lng) {
          setLocation({
            lat: coords.lat,
            lng: coords.lng,
            label,
          });

          ref.current?.setAddressText(label);
        } else {
          setLocation(undefined);
          ref.current?.setAddressText('');
        }
      }}
      query={{
        key: PLACES_API_KEY,
        language: 'en',
        components: 'country:tz',
        types: 'geocode',
      }}
      renderDescription={(row: any) =>
        row.description || row.formatted_address || row.name
      }
      styles={{
        container: {
          flex: 0,
          zIndex: 4000,
          elevation: 4000,
        },
        textInputContainer: {
          width: '100%',
          backgroundColor: 'transparent',
        },
        textInput: {
          backgroundColor: 'white',
          width: '100%',
          borderRadius: 8,
          height: 65,
          elevation: 4,
        },
        listView: {
          backgroundColor: 'white',
          borderRadius: 8,
          zIndex: 5000,
          elevation: 5000,
          position: 'absolute',
          top: 70,
          left: 0,
          right: 0,
        },
        row: {
          backgroundColor: 'white',
        },
        predefinedPlacesDescription: {
          color: '#1faadb',
        },
      }}
      textInputProps={{
        autoCorrect: false,
        autoCapitalize: 'none',
        placeholderTextColor: '#666',
      }}
      enableHighAccuracyLocation={Platform.OS === 'android' ? false : true}
    />
  );
};

export default GooglePlacesInput;