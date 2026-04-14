import {useState} from 'react';

type PasswordIconName = 'eye' | 'eye-slash';

export const useTogglePasswordVisibility = () => {
  const [passwordVisibility, setPasswordVisibility] = useState(true);
  const [rightIcon, setRightIcon] = useState<PasswordIconName>('eye');

  const handlePasswordVisibility = () => {
    setPasswordVisibility(prev => !prev);
    setRightIcon(prev => (prev === 'eye' ? 'eye-slash' : 'eye'));
  };

  return {
    passwordVisibility,
    rightIcon,
    handlePasswordVisibility,
  };
};