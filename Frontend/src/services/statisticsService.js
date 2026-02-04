import api from './api';

const statisticsService = {
    /**
     * Lấy tất cả thống kê
     */
    getStatistics: async () => {
        const response = await api.get('/api/statistics');
        return response.data;
    }
};

export default statisticsService;
