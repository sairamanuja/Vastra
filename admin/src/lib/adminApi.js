import axios from 'axios';
import { backendUrl } from '../App';

export const currency = 'INR';

export const money = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

export const getErrorMessage = (error) =>
  error?.response?.data?.message || error?.message || 'Something went wrong';

export const adminRequest = async (token, config) => {
  const response = await axios({
    ...config,
    url: `${backendUrl}${config.url}`,
    headers: {
      ...(config.headers || {}),
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};
