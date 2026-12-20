import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3010',
  headers: { Accept: 'application/json' },
  timeout: 10000,
});

export const productsApi = {
  list: () => api.get('/products').then(({ data }) => data),
  create: (product) => api.post('/products', product).then(({ data }) => data),
  update: (id, product) => api.put(`/products/${id}`, product).then(({ data }) => data),
  remove: (id) => api.delete(`/products/${id}`).then(({ data }) => data),
};

export function apiErrorMessage(error) {
  return error.response?.data?.error || error.response?.data?.message || error.message || 'Request failed';
}
