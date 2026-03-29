import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Sanctum CSRF handshake — call before login/register
export const csrfCookie = () => api.get('/sanctum/csrf-cookie');

// ─── Auth ────────────────────────────────────────────────────────────────────
export const login    = (data: { email: string; password: string }) => api.post('/login', data);
export const register = (data: object) => api.post('/register', data);
export const logout   = () => api.post('/logout');
export const getUser  = () => api.get('/api/user');

// ─── Media ───────────────────────────────────────────────────────────────────
export const getPublicMedia = (params?: object) => api.get('/api/media', { params });
export const getMediaById   = (id: number) => api.get(`/api/media/${id}`);

// ─── Bookings ────────────────────────────────────────────────────────────────
export const previewPrice   = (params: object) => api.get('/api/bookings/preview', { params });
export const createBooking  = (data: object)   => api.post('/api/bookings', data);
export const getBookings    = ()               => api.get('/api/bookings');
export const getBooking     = (id: number)     => api.get(`/api/bookings/${id}`);
export const cancelBooking  = (id: number)     => api.delete(`/api/bookings/${id}/cancel`);

// ─── Payments ────────────────────────────────────────────────────────────────
export const createOrder   = (bookingId: number) => api.post('/api/payments/create-order', { booking_id: bookingId });
export const verifyPayment = (data: object)      => api.post('/api/payments/verify', data);
export const failedPayment = (orderId: string)   => api.post('/api/payments/failed', { razorpay_order_id: orderId });
export const getPayment    = (bookingId: number) => api.get(`/api/payments/${bookingId}`);

// Authenticated invoice download (avoids cross-origin cookie issues with direct links)
export const downloadInvoiceBlob = async (bookingId: number, invoiceNumber?: string) => {
  const res = await api.get(`/api/payments/${bookingId}/invoice`, { responseType: 'blob' });
  const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = invoiceNumber ? `${invoiceNumber.replace(/\//g, '-')}.pdf` : `invoice-${bookingId}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
};

// ─── Vendor ──────────────────────────────────────────────────────────────────
export const registerVendor  = (data: object) => api.post('/api/vendor/register', data);
export const getVendorProfile= ()             => api.get('/api/vendor/profile');
export const getVendorMedia  = ()             => api.get('/api/vendor/media');
export const createMedia     = (data: FormData) => api.post('/api/vendor/media', data, { headers: { 'Content-Type': 'multipart/form-data' } });
export const updateMedia     = (id: number, data: object) => api.put(`/api/vendor/media/${id}`, data);
export const deleteMedia     = (id: number) => api.delete(`/api/vendor/media/${id}`);
export const getVendorBookings = () => api.get('/api/vendor/bookings');
export const quotePrice      = (bookingId: number, price: number) => api.patch(`/api/vendor/bookings/${bookingId}/quote-price`, { quoted_price: price });

// ─── Admin ────────────────────────────────────────────────────────────────────
export const adminGetVendors       = ()             => api.get('/api/admin/vendors');
export const adminApproveVendor    = (id: number)   => api.patch(`/api/admin/vendor/${id}/approve`);
export const adminRejectVendor     = (id: number)   => api.patch(`/api/admin/vendor/${id}/reject`);
export const adminGetBookings      = (status?: string) => api.get('/api/admin/bookings', { params: { status } });
export const adminSetBookingStatus = (id: number, status: string) => api.patch(`/api/admin/bookings/${id}/status`, { status });
export const adminSetMediaStatus   = (id: number, status: string) => api.patch(`/api/admin/media/${id}/status`, { status });
export const adminImpersonateVendor= (id: number)   => api.post(`/api/admin/login-as/${id}`);
export const adminGenerateInvoice  = (id: number)   => api.post(`/api/admin/bookings/${id}/generate-invoice`);

// ─── Settings ─────────────────────────────────────────────────────────────────
export const getSettings       = ()                    => api.get('/api/admin/settings');
export const getSettingsGroup  = (group: string)       => api.get(`/api/admin/settings/${group}`);
export const saveSettings      = (data: Record<string, string>) => api.post('/api/admin/settings', data);
export const getPublicSettings = ()                    => api.get('/api/settings/public');

// ─── Categories (Public) ───────────────────────────────────────────────────────
export const getPublicCategories = () => api.get('/api/categories');

// ─── Categories (Admin) ────────────────────────────────────────────────────────
export const adminGetCategories     = ()                   => api.get('/api/admin/categories');
export const adminCreateGroup       = (data: object)       => api.post('/api/admin/categories/groups', data);
export const adminUpdateGroup       = (id: number, data: object) => api.patch(`/api/admin/categories/groups/${id}`, data);
export const adminDeleteGroup       = (id: number)         => api.delete(`/api/admin/categories/groups/${id}`);
export const adminCreateCategory    = (data: object)       => api.post('/api/admin/categories', data);
export const adminUpdateCategory    = (id: number, data: object) => api.patch(`/api/admin/categories/${id}`, data);
export const adminDeleteCategory    = (id: number)         => api.delete(`/api/admin/categories/${id}`);

// ─── Banners (Public) ──────────────────────────────────────────────────────
export const getPublicBanners = () => api.get('/api/banners');

// ─── Banners (Admin) ───────────────────────────────────────────────────────
export const adminGetBanners    = ()                          => api.get('/api/admin/banners');
export const adminCreateBanner  = (data: object)              => api.post('/api/admin/banners', data);
export const adminUpdateBanner  = (id: number, data: object)  => api.patch(`/api/admin/banners/${id}`, data);
export const adminDeleteBanner  = (id: number)                => api.delete(`/api/admin/banners/${id}`);

export default api;
