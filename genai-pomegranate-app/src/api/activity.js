import api from './axios';

export const activityAPI = {
  // Get activity log
  getActivityLog: async (page = 1, limit = 50, all = false) => {
    const response = await api.get('/activity', {
      params: { page, limit, all: all ? 'true' : 'false' }
    });
    return response.data;
  }
};

