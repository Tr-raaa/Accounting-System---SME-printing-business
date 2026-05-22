import { useFetch } from './useFetch';
import { getAccounts } from '../services/api';

export function useAccounts(params = {}) {
  const key = JSON.stringify(params);
  return useFetch(() => getAccounts(params), [key]);
}
