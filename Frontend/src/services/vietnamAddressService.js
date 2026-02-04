import axios from 'axios';

const API_BASE_URL = 'https://provinces.open-api.vn/api';

export const vietnamAddressService = {
  // Get all provinces
  getProvinces: async () => {
    const response = await axios.get(`${API_BASE_URL}/p/`);
    return response.data;
  },

  // Get districts by province code
  getDistricts: async (provinceCode) => {
    const response = await axios.get(`${API_BASE_URL}/p/${provinceCode}?depth=2`);
    return response.data.districts;
  },

  // Get wards by district code
  getWards: async (districtCode) => {
    const response = await axios.get(`${API_BASE_URL}/d/${districtCode}?depth=2`);
    return response.data.wards;
  },
};
