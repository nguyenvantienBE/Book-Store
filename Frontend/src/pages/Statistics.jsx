import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import statisticsService from '../services/statisticsService';
import LoadingSpinner from '../components/LoadingSpinner';
import '../styles/Statistics.css';

export default function Statistics() {
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchStatistics = async () => {
            try {
                setLoading(true);
                const response = await statisticsService.getStatistics();
                if (response.success) {
                    setStats(response.data);
                } else {
                    setError('Không thể tải thống kê');
                }
            } catch (err) {
                console.error('Error fetching statistics:', err);
                if (err.response?.status === 403) {
                    setError('Bạn không có quyền truy cập thống kê. Chỉ admin mới có thể xem.');
                    setTimeout(() => navigate('/'), 2000);
                } else {
                    setError('Lỗi tải thống kê: ' + err.message);
                }
            } finally {
                setLoading(false);
            }
        };

        fetchStatistics();
    }, [navigate]);

    if (loading) return <LoadingSpinner />;

    if (error) {
        return (
            <div className="statistics-container">
                <div className="error-message">{error}</div>
            </div>
        );
    }

    if (!stats) return <div className="statistics-container">Không có dữ liệu thống kê</div>;

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

    return (
        <div className="statistics-container">
            <div className="statistics-header">
                <h1>📊 Bảng Điều Khiển Thống Kê</h1>
                <p>Tổng quan hoạt động kinh doanh của hệ thống</p>
            </div>

            {/* KPI Cards */}
            <div className="kpi-grid">
                <div className="kpi-card revenue">
                    <div className="kpi-icon">💰</div>
                    <div className="kpi-content">
                        <h3>Tổng Doanh Thu</h3>
                        <p className="kpi-value">{(stats.totalRevenue || 0).toLocaleString('vi-VN')}₫</p>
                        <p className="kpi-label">Tất cả các đơn hàng đã thanh toán</p>
                    </div>
                </div>

                <div className="kpi-card monthly-revenue">
                    <div className="kpi-icon">📈</div>
                    <div className="kpi-content">
                        <h3>Doanh Thu Tháng Này</h3>
                        <p className="kpi-value">{(stats.monthlyRevenue || 0).toLocaleString('vi-VN')}₫</p>
                        <p className={`kpi-growth ${stats.revenueGrowth >= 0 ? 'positive' : 'negative'}`}>
                            {stats.revenueGrowth >= 0 ? '↑' : '↓'} {Math.abs(stats.revenueGrowth || 0).toFixed(2)}% vs tháng trước
                        </p>
                    </div>
                </div>

                <div className="kpi-card orders">
                    <div className="kpi-icon">📦</div>
                    <div className="kpi-content">
                        <h3>Tổng Đơn Hàng</h3>
                        <p className="kpi-value">{stats.totalOrders}</p>
                        <p className="kpi-label">{stats.monthlyOrders} đơn tháng này</p>
                    </div>
                </div>

                <div className="kpi-card inventory">
                    <div className="kpi-icon">📚</div>
                    <div className="kpi-content">
                        <h3>Tồn Kho</h3>
                        <p className="kpi-value">{stats.totalInventory}</p>
                        <p className="kpi-label">{stats.outOfStockBooks} sách hết hàng</p>
                    </div>
                </div>

                <div className="kpi-card users">
                    <div className="kpi-icon">👥</div>
                    <div className="kpi-content">
                        <h3>Tổng Users</h3>
                        <p className="kpi-value">{stats.totalUsers}</p>
                        <p className="kpi-label">{stats.newUsersThisMonth} user mới tháng này</p>
                    </div>
                </div>

                <div className="kpi-card books">
                    <div className="kpi-icon">✨</div>
                    <div className="kpi-content">
                        <h3>Loại Sách</h3>
                        <p className="kpi-value">{stats.totalBooks}</p>
                        <p className="kpi-label">{stats.lowStockBooks} sách sắp hết</p>
                    </div>
                </div>
            </div>

            {/* Order Status & Revenue Growth */}
            <div className="charts-row">
                <div className="chart-card">
                    <h3>Trạng Thái Đơn Hàng</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={[
                                    { name: 'Chờ Thanh Toán', value: stats.orderStatusStats?.pending || 0 },
                                    { name: 'Đã Thanh Toán', value: stats.orderStatusStats?.paid || 0 },
                                    { name: 'Hủy', value: stats.orderStatusStats?.cancelled || 0 },
                                    { name: 'Thất Bại', value: stats.orderStatusStats?.failed || 0 }
                                ]}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ name, value }) => `${name}: ${value}`}
                                outerRadius={80}
                                fill="#8884d8"
                                dataKey="value"
                            >
                                {COLORS.map((color, index) => (
                                    <Cell key={`cell-${index}`} fill={color} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                <div className="chart-card">
                    <h3>Doanh Thu 7 Ngày Gần Nhất</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={stats.last7DaysRevenue || []}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis 
                                dataKey="date" 
                                tick={{ fontSize: 12 }}
                            />
                            <YAxis 
                                tick={{ fontSize: 12 }}
                                tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`}
                            />
                            <Tooltip 
                                formatter={(value) => `${value.toLocaleString('vi-VN')}₫`}
                                labelFormatter={(label) => `Ngày: ${label}`}
                            />
                            <Legend />
                            <Line 
                                type="monotone" 
                                dataKey="revenue" 
                                stroke="#8884d8" 
                                strokeWidth={2}
                                name="Doanh Thu"
                                dot={{ fill: '#8884d8' }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Monthly Revenue & Order Trends */}
            <div className="charts-row">
                <div className="chart-card full-width">
                    <h3>Doanh Thu 12 Tháng Gần Nhất</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={stats.last12MonthsRevenue || []}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis 
                                dataKey="month" 
                                tick={{ fontSize: 12 }}
                            />
                            <YAxis 
                                tick={{ fontSize: 12 }}
                                tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`}
                            />
                            <Tooltip 
                                formatter={(value) => `${value.toLocaleString('vi-VN')}₫`}
                                labelFormatter={(label) => `Tháng: ${label}`}
                            />
                            <Legend />
                            <Bar 
                                dataKey="revenue" 
                                fill="#82ca9d" 
                                name="Doanh Thu"
                                radius={[8, 8, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Top Selling Books */}
            <div className="top-books">
                <h3>📚 Top 10 Sách Bán Chạy</h3>
                <div className="books-table">
                    <table>
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Tên Sách</th>
                                <th>Tác Giả</th>
                                <th>Số Lượng Bán</th>
                                <th>Doanh Thu</th>
                            </tr>
                        </thead>
                        <tbody>
                            {(stats.topSellingBooks || []).map((book, index) => (
                                <tr key={book.bookId}>
                                    <td className="rank">{index + 1}</td>
                                    <td className="book-title">
                                        <img src={book.imageUrl} alt={book.title} className="book-image" />
                                        {book.title}
                                    </td>
                                    <td>{book.author}</td>
                                    <td className="quantity">{book.totalQuantitySold}</td>
                                    <td className="revenue">{(book.totalRevenue || 0).toLocaleString('vi-VN')}₫</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Detailed Stats */}
            <div className="detailed-stats">
                <div className="stat-section">
                    <h3>📋 Thống Kê Đơn Hàng</h3>
                    <div className="stat-list">
                        <div className="stat-item">
                            <span>Tổng Đơn Hàng:</span>
                            <strong>{stats.totalOrders}</strong>
                        </div>
                        <div className="stat-item">
                            <span>Đơn Hàng Tháng Này:</span>
                            <strong>{stats.monthlyOrders}</strong>
                        </div>
                        <div className="stat-item">
                            <span>Đã Thanh Toán:</span>
                            <strong className="success">{stats.paidOrders}</strong>
                        </div>
                        <div className="stat-item">
                            <span>Chờ Thanh Toán:</span>
                            <strong className="pending">{stats.pendingOrders}</strong>
                        </div>
                        <div className="stat-item">
                            <span>Hủy:</span>
                            <strong className="cancelled">{stats.cancelledOrders}</strong>
                        </div>
                    </div>
                </div>

                <div className="stat-section">
                    <h3>📚 Thống Kê Kho</h3>
                    <div className="stat-list">
                        <div className="stat-item">
                            <span>Tổng Loại Sách:</span>
                            <strong>{stats.totalBooks}</strong>
                        </div>
                        <div className="stat-item">
                            <span>Tổng Tồn Kho:</span>
                            <strong>{stats.totalInventory}</strong>
                        </div>
                        <div className="stat-item">
                            <span>Hết Hàng:</span>
                            <strong className="danger">{stats.outOfStockBooks}</strong>
                        </div>
                        <div className="stat-item">
                            <span>Sắp Hết (&lt;5):</span>
                            <strong className="warning">{stats.lowStockBooks}</strong>
                        </div>
                    </div>
                </div>

                <div className="stat-section">
                    <h3>👥 Thống Kê Users</h3>
                    <div className="stat-list">
                        <div className="stat-item">
                            <span>Tổng Users:</span>
                            <strong>{stats.totalUsers}</strong>
                        </div>
                        <div className="stat-item">
                            <span>Users Hoạt Động:</span>
                            <strong className="success">{stats.activeUsers}</strong>
                        </div>
                        <div className="stat-item">
                            <span>Users Mới (Tháng):</span>
                            <strong>{stats.newUsersThisMonth}</strong>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
