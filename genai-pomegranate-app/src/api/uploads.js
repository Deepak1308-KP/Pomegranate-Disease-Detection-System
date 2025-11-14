import api from './axios';

export const uploadsAPI = {
  // Upload image
  uploadImage: async (file, frontendClassification, diseaseDetection) => {
    const formData = new FormData();
    formData.append('image', file);
    if (frontendClassification) {
      formData.append('frontendClassification', JSON.stringify(frontendClassification));
    }
    if (diseaseDetection) {
      formData.append('diseaseDetection', JSON.stringify(diseaseDetection));
    }

    const response = await api.post('/uploads', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  // Get user's upload history
  getHistory: async (page = 1, limit = 20) => {
    const response = await api.get('/uploads/history', {
      params: { page, limit }
    });
    return response.data;
  },

  // Get all uploads (admin only)
  getAllUploads: async (page = 1, limit = 20) => {
    const response = await api.get('/uploads/all', {
      params: { page, limit }
    });
    return response.data;
  }
};

