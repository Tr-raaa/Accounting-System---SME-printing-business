import { useFetch } from './useFetch';
import { getPartners } from '../services/api';

export function usePartners(type) {
  const params = type ? { type } : {};
  const key = type || 'all';
  return useFetch(() => getPartners(params), [key]);
}
