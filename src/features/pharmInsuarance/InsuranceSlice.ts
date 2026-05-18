import {SITE_URL} from '../../utils/config';
import {authHeader} from '../../utils/auth-header';

export interface ApplicationData {
  id: string;
  provider: string | number;
  name: string;
  benefits: string;
  others: string;
  price: number;
  product_id: string | null;
}

export const createApplication = async (data: ApplicationData) => {
  const header = await authHeader();

  const headers = {
    ...header,
    Accept: 'application/json',
    'Content-Type': 'application/json',
  };

  try {
    const response = await fetch(`${SITE_URL}/package-info`, {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.log(errorData);
      throw new Error(errorData?.message || 'Failed to create application');
    }

    return response;
  } catch (error: any) {
    throw new Error(error?.message || 'Failed to create application');
  }



};