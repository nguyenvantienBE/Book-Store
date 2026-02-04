import { useState, useEffect, useCallback } from 'react';
import { profileService } from '../services/profileService';
import { vietnamAddressService } from '../services/vietnamAddressService';
import toast from 'react-hot-toast';
import { User, Phone, MapPin, Save, Loader2 } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const Profile = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    province: '',
    district: '',
    ward: '',
    address: '',
  });

  const [provinces, setProvinces] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [wards, setWards] = useState([]);

  const [selectedProvince, setSelectedProvince] = useState(null);
  const [selectedDistrict, setSelectedDistrict] = useState(null);

  // Load user profile
  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      const response = await profileService.getProfile();
      const profile = response.data;
      
      setFormData({
        fullName: profile.fullName || '',
        phone: profile.phone || '',
        province: profile.province || '',
        district: profile.district || '',
        ward: profile.ward || '',
        address: profile.address || '',
      });

      // If has saved address, load provinces/districts/wards
      if (profile.province) {
        loadProvinces(profile.province, profile.district, profile.ward);
      } else {
        loadProvinces();
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      toast.error('Không thể tải thông tin cá nhân!');
      loadProvinces(); // Still load provinces for new profile
    } finally {
      setLoading(false);
    }
  }, []);

  // Load provinces
  const loadProvinces = async (savedProvince = null, savedDistrict = null, savedWard = null) => {
    try {
      const provincesData = await vietnamAddressService.getProvinces();
      setProvinces(provincesData);

      // If has saved province, load districts
      if (savedProvince) {
        const province = provincesData.find(p => p.name === savedProvince);
        if (province) {
          setSelectedProvince(province);
          const districtsData = await vietnamAddressService.getDistricts(province.code);
          setDistricts(districtsData);

          // If has saved district, load wards
          if (savedDistrict) {
            const district = districtsData.find(d => d.name === savedDistrict);
            if (district) {
              setSelectedDistrict(district);
              const wardsData = await vietnamAddressService.getWards(district.code);
              setWards(wardsData);
            }
          }
        }
      }
    } catch (error) {
      console.error('Error loading address data:', error);
      toast.error('Không thể tải dữ liệu địa chỉ!');
    }
  };

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleProvinceChange = async (e) => {
    const provinceName = e.target.value;
    setFormData({
      ...formData,
      province: provinceName,
      district: '',
      ward: '',
    });

    if (!provinceName) {
      setDistricts([]);
      setWards([]);
      setSelectedProvince(null);
      return;
    }

    const province = provinces.find(p => p.name === provinceName);
    if (province) {
      setSelectedProvince(province);
      try {
        const districtsData = await vietnamAddressService.getDistricts(province.code);
        setDistricts(districtsData);
        setWards([]);
        setSelectedDistrict(null);
      } catch (error) {
        console.error('Error loading districts:', error);
        toast.error('Không thể tải danh sách quận/huyện!');
      }
    }
  };

  const handleDistrictChange = async (e) => {
    const districtName = e.target.value;
    setFormData({
      ...formData,
      district: districtName,
      ward: '',
    });

    if (!districtName) {
      setWards([]);
      setSelectedDistrict(null);
      return;
    }

    const district = districts.find(d => d.name === districtName);
    if (district) {
      setSelectedDistrict(district);
      try {
        const wardsData = await vietnamAddressService.getWards(district.code);
        setWards(wardsData);
      } catch (error) {
        console.error('Error loading wards:', error);
        toast.error('Không thể tải danh sách phường/xã!');
      }
    }
  };

  const handleWardChange = (e) => {
    setFormData({
      ...formData,
      ward: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      await profileService.updateProfile(formData);
      toast.success('Cập nhật thông tin thành công!');
      loadProfile(); // Reload to get updated data
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(error.response?.data?.message || 'Cập nhật thất bại!');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-128px)] bg-gradient-to-br from-gray-50 to-primary-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl p-6 lg:p-8 animate-fade-in">
          {/* Header */}
          <div className="flex items-center space-x-4 mb-8 pb-6 border-b border-gray-200">
            <div className="p-4 bg-primary-100 rounded-full">
              <User className="h-8 w-8 text-primary-600" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900">Thông tin cá nhân</h1>
              <p className="text-gray-600">Cập nhật thông tin và địa chỉ của bạn</p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Họ và tên
              </label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                className="input-field"
                placeholder="Nguyễn Văn A"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-2">
                <Phone className="h-4 w-4 text-primary-600" />
                <span>Số điện thoại</span>
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="input-field"
                placeholder="0987654321"
              />
            </div>

            {/* Address Section */}
            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                <MapPin className="h-5 w-5 text-primary-600" />
                <span>Địa chỉ giao hàng mặc định</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                {/* Province */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tỉnh/Thành phố *
                  </label>
                  <select
                    value={formData.province}
                    onChange={handleProvinceChange}
                    className="input-field"
                    required
                  >
                    <option value="">Chọn Tỉnh/TP</option>
                    {provinces.map((province) => (
                      <option key={province.code} value={province.name}>
                        {province.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* District */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quận/Huyện *
                  </label>
                  <select
                    value={formData.district}
                    onChange={handleDistrictChange}
                    className="input-field"
                    disabled={!formData.province}
                    required
                  >
                    <option value="">Chọn Quận/Huyện</option>
                    {districts.map((district) => (
                      <option key={district.code} value={district.name}>
                        {district.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Ward */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phường/Xã *
                  </label>
                  <select
                    value={formData.ward}
                    onChange={handleWardChange}
                    className="input-field"
                    disabled={!formData.district}
                    required
                  >
                    <option value="">Chọn Phường/Xã</option>
                    {wards.map((ward) => (
                      <option key={ward.code} value={ward.name}>
                        {ward.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Detailed Address */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Địa chỉ cụ thể (Số nhà, tên đường) *
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="123 Nguyễn Văn Linh"
                  required
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
              <button
                type="submit"
                disabled={saving}
                className="btn-primary px-8 py-3 text-lg flex items-center space-x-2 disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Đang lưu...</span>
                  </>
                ) : (
                  <>
                    <Save className="h-5 w-5" />
                    <span>Lưu thông tin</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
