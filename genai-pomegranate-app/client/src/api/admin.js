import api from './axios';

export const adminAPI = {
  // Get dashboard statistics
  getStats: async () => {
    const response = await api.get('/admin/stats');
    return response.data;
  },

  // Update image review status
  updateReview: async (imageId, status, notes = '') => {
    const response = await api.patch(`/admin/review/${imageId}`, {
      status,
      notes
    });
    return response.data;
  },

  // Delete image
  deleteImage: async (imageId) => {
    const response = await api.delete(`/admin/image/${imageId}`);
    return response.data;
  }
};

