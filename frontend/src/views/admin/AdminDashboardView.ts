import { SharedComponents } from "../SharedComponents.js";
declare const Chart: any;

export class AdminDashboardView {
    private mainContent: HTMLElement;
    private sharedComponents: SharedComponents;
    private revenueChartInstance: any | null = null;
    private categoryChartInstance: any | null = null;

    constructor() {
        this.mainContent = document.createElement('div');
        this.sharedComponents = new SharedComponents();
    }

    render(data: any): string {
        const summary = data?.summary || {
            totalRevenue: 0, revenueGrowth: 0,
            totalOrders: 0, orderGrowth: 0,
            totalCustomers: 0, customerGrowth: 0,
            totalProducts: 0
        };
        const recentOrders = data?.recentOrders || [];
        const topProducts = data?.topProducts || [];

        const formatCurrency = (amount: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);

        const getStatusSelect = (order: any) => {
            const current = order.orderStatus;
            
            const statusOptions: Record<string, { label: string; color: string; bgColor: string; icon: string }> = {
                'pending': { label: 'Chờ xác nhận', color: 'text-amber-700', bgColor: 'bg-amber-50', icon: 'fa-clock' },
                'confirmed': { label: 'Đã xác nhận', color: 'text-blue-700', bgColor: 'bg-blue-50', icon: 'fa-check-circle' },
                'processing': { label: 'Đang xử lý', color: 'text-purple-700', bgColor: 'bg-purple-50', icon: 'fa-cog' },
                'shipping': { label: 'Đang giao', color: 'text-indigo-700', bgColor: 'bg-indigo-50', icon: 'fa-shipping-fast' },
                'delivered': { label: 'Đã giao', color: 'text-emerald-700', bgColor: 'bg-emerald-50', icon: 'fa-check-double' },
                'cancelled': { label: 'Đã hủy', color: 'text-red-700', bgColor: 'bg-red-50', icon: 'fa-times-circle' }
            };

            const transitions: Record<string, string[]> = {
                'pending': ['pending', 'confirmed', 'cancelled'],
                'confirmed': ['confirmed', 'processing', 'cancelled'],
                'processing': ['processing', 'shipping', 'cancelled'],
                'shipping': ['shipping', 'delivered'],
                'delivered': ['delivered'],
                'cancelled': ['cancelled']
            };

            const allowedStatuses = transitions[current] || [current];
            const currentConfig = statusOptions[current];

            if (current === 'delivered' || current === 'cancelled') {
                return `
                    <span class="inline-flex items-center gap-2 px-3 py-2 rounded-xl font-semibold border-2 ${currentConfig.bgColor} ${currentConfig.color} border-${current === 'delivered' ? 'emerald' : 'red'}-200" style="font-size: 13px;">
                        <i class="fas ${currentConfig.icon}"></i>
                        ${currentConfig.label}
                    </span>
                `;
            }

            // Generate unique ID for this select
            const selectId = `dashboard-status-${order._id}`;

            return `
                <div class="relative inline-block">
                    <select 
                        id="${selectId}"
                        onchange="updateOrderStatus('${order._id}', this.value)" 
                        class="appearance-none h-10 pl-3 pr-9 ${currentConfig.bgColor} ${currentConfig.color} border-2 border-gray-200 rounded-xl font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 cursor-pointer hover:border-gray-300 transition-all shadow-sm"
                        style="font-size: 13px; min-width: 145px;"
                    >
                        ${allowedStatuses.map(status => {
                            const config = statusOptions[status];
                            return `<option value="${status}" ${current === status ? 'selected' : ''}>${config.label}</option>`;
                        }).join('')}
                    </select>
                    <div class="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none ${currentConfig.color}">
                        <i class="fas fa-chevron-down text-xs"></i>
                    </div>
                    <style>
                        #${selectId} option[value="pending"] { background-color: #fef3c7; color: #92400e; }
                        #${selectId} option[value="confirmed"] { background-color: #dbeafe; color: #1e40af; }
                        #${selectId} option[value="processing"] { background-color: #e9d5ff; color: #6b21a8; }
                        #${selectId} option[value="shipping"] { background-color: #e0e7ff; color: #3730a3; }
                        #${selectId} option[value="delivered"] { background-color: #d1fae5; color: #065f46; }
                        #${selectId} option[value="cancelled"] { background-color: #fee2e2; color: #991b1b; }
                    </style>
                </div>
            `;
        };

        const getStatusBadge = (status: string) => {
            const colors: any = {
                'pending': 'bg-amber-50 text-amber-700 border-amber-200 ring-amber-600/20',
                'confirmed': 'bg-blue-50 text-blue-700 border-blue-200 ring-blue-600/20',
                'processing': 'bg-indigo-50 text-indigo-700 border-indigo-200 ring-indigo-600/20',
                'shipping': 'bg-purple-50 text-purple-700 border-purple-200 ring-purple-600/20',
                'delivered': 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-600/20',
                'cancelled': 'bg-red-50 text-red-700 border-red-200 ring-red-600/20'
            };
            return `<span class="${colors[status] || 'bg-gray-50 text-gray-600 border-gray-200'} px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider border ring-1 ring-inset inline-flex items-center gap-1.5 dot-badge">${status}</span>`;
        };

        const getGrowthBadge = (growth: number) => {
            const isPositive = growth >= 0;
            const colorClass = isPositive ? 'text-emerald-600 bg-emerald-50 border-emerald-100' : 'text-red-600 bg-red-50 border-red-100';
            const icon = isPositive ? 'fa-arrow-up' : 'fa-arrow-down';
            return `
                <span class="text-xs font-semibold ${colorClass} px-2 py-1 rounded border flex items-center shadow-sm">
                    <i class="fas ${icon} mr-1 text-[10px]"></i> ${Math.abs(growth)}%
                </span>
            `;
        };

        return `
            <div class="space-y-6 animate-fade-in-up">
                
                <!-- 1. Stats Cards Grid -->
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                    <!-- Revenue -->
                    <div class="bg-white rounded-xl p-5 border border-gray-200/75 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 group">
                         <div class="flex justify-between items-start mb-4">
                             <div class="w-10 h-10 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                <i class="fas fa-chart-line"></i>
                            </div>
                            ${getGrowthBadge(summary.revenueGrowth)}
                         </div>
                         <div>
                            <p class="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-1">Tổng Doanh Thu</p>
                            <h4 class="text-2xl font-bold text-gray-900 tracking-tight">${formatCurrency(summary.totalRevenue)}</h4>
                         </div>
                    </div>

                    <!-- Orders -->
                     <div class="bg-white rounded-xl p-5 border border-gray-200/75 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 group">
                         <div class="flex justify-between items-start mb-4">
                             <div class="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                <i class="fas fa-shopping-bag"></i>
                            </div>
                            ${getGrowthBadge(summary.orderGrowth)}
                         </div>
                         <div>
                            <p class="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-1">Tổng Đơn Hàng</p>
                            <h4 class="text-2xl font-bold text-gray-900 tracking-tight">${summary.totalOrders}</h4>
                         </div>
                    </div>

                    <!-- Customers -->
                     <div class="bg-white rounded-xl p-5 border border-gray-200/75 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 group">
                         <div class="flex justify-between items-start mb-4">
                             <div class="w-10 h-10 rounded-lg bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                                <i class="fas fa-users"></i>
                            </div>
                             ${getGrowthBadge(summary.customerGrowth)}
                         </div>
                         <div>
                            <p class="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-1">Tổng Khách Hàng</p>
                            <h4 class="text-2xl font-bold text-gray-900 tracking-tight">${summary.totalCustomers}</h4>
                         </div>
                    </div>

                    <!-- Products -->
                     <div class="bg-white rounded-xl p-5 border border-gray-200/75 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 group">
                         <div class="flex justify-between items-start mb-4">
                             <div class="w-10 h-10 rounded-lg bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-600 group-hover:bg-orange-600 group-hover:text-white transition-colors">
                                <i class="fas fa-box"></i>
                            </div>
                             <span class="text-xs font-semibold text-gray-500 bg-gray-50 px-2 py-1 rounded border border-gray-200">
                                <i class="fas fa-check mr-1 text-[10px]"></i> Active
                            </span>
                         </div>
                         <div>
                            <p class="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-1">Tổng Sản Phẩm</p>
                            <h4 class="text-2xl font-bold text-gray-900 tracking-tight">${summary.totalProducts}</h4>
                         </div>
                    </div>
                </div>

                <!-- 2. Charts Section -->
                <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
                     <!-- Revenue Chart (Line) -->
                    <div class="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <div class="flex justify-between items-center mb-6">
                            <h4 class="text-lg font-bold text-gray-800">Biểu đồ Doanh thu</h4>
                            <select id="revenuePeriod" class="text-sm border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500">
                                <option value="year">Năm nay</option>
                                <option value="month">Tháng này</option>
                                <option value="week">Tuần này</option>
                                <option value="day">Hôm nay</option>
                            </select>
                        </div>
                        <div class="relative h-[350px] w-full">
                            <canvas id="revenueChart"></canvas>
                        </div>
                    </div>

                    <!-- Category Chart (Doughnut) -->
                    <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h4 class="text-lg font-bold text-gray-800 mb-6">Đơn hàng theo loại</h4>
                        <div class="relative h-[250px] flex justify-center">
                            <canvas id="categoryChart"></canvas>
                        </div>
                        <div class="mt-6 space-y-3">
                            <!-- Legend Items Mockup -->
                            <div class="flex items-center justify-between text-sm">
                                <div class="flex items-center"><span class="w-3 h-3 rounded-full bg-blue-500 mr-2"></span>Áo Thun</div>
                                <span class="font-bold text-gray-700">45%</span>
                            </div>
                            <div class="flex items-center justify-between text-sm">
                                <div class="flex items-center"><span class="w-3 h-3 rounded-full bg-purple-500 mr-2"></span>Quần Jeans</div>
                                <span class="font-bold text-gray-700">30%</span>
                            </div>
                             <div class="flex items-center justify-between text-sm">
                                <div class="flex items-center"><span class="w-3 h-3 rounded-full bg-orange-400 mr-2"></span>Phụ kiện</div>
                                <span class="font-bold text-gray-700">25%</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 3. Recent Orders & Top Products -->
                <div class="grid grid-cols-1 lg:grid-cols-5 gap-8">
                    <!-- Recent Orders Table -->
                    <div class="lg:col-span-3 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div class="p-6 border-b border-gray-50 flex justify-between items-center">
                            <h4 class="text-lg font-bold text-gray-800">Đơn hàng mới nhất</h4>
                            <button onclick="window.location.href='?view=admin_orders'" class="text-blue-600 text-sm font-semibold hover:bg-blue-50 px-3 py-1.5 rounded-lg transition">Xem tất cả</button>
                        </div>
                        <div class="overflow-x-auto">
                            <table class="w-full text-left border-collapse">
                                <thead>
                                    <tr class="bg-gray-50/50 text-xs text-gray-400 uppercase tracking-wider">
                                        <th class="px-6 py-4 font-semibold">Mã Đơn</th>
                                        <th class="px-6 py-4 font-semibold">Khách Hàng</th>
                                        <th class="px-6 py-4 font-semibold">Tổng Tiền</th>
                                        <th class="px-6 py-4 font-semibold">Trạng Thái</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-gray-50 text-sm">
                                    ${recentOrders.length > 0 ? recentOrders.map((order: any) => `
                                        <tr class="hover:bg-gray-50 transition-colors group cursor-pointer">
                                            <td class="px-6 py-4">
                                                <span class="font-medium text-gray-900 group-hover:text-blue-600 transition-colors">#${order.orderNumber}</span>
                                                <div class="text-xs text-gray-400 mt-0.5">${new Date(order.createdAt).toLocaleDateString('vi-VN')}</div>
                                            </td>
                                            <td class="px-6 py-4">
                                                <div class="flex items-center">
                                                    <div class="w-8 h-8 rounded-full bg-gradient-to-tr from-gray-200 to-gray-300 flex items-center justify-center text-xs font-bold text-gray-600 mr-3">
                                                        ${(order.customerInfo?.name || 'G')[0]}
                                                    </div>
                                                    <span class="text-gray-700 font-medium">${order.customerInfo?.name || 'Guest'}</span>
                                                </div>
                                            </td>
                                            <td class="px-6 py-4 font-bold text-gray-800">${formatCurrency(order.total)}</td>
                                            <td class="px-6 py-4">${getStatusSelect(order)}</td>
                                        </tr>
                                    `).join('') : `<tr><td colspan="4" class="px-6 py-8 text-center text-gray-400">Chưa có dữ liệu đơn hàng</td></tr>`}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <!-- Top Selling Products -->
                    <div class="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                         <div class="p-6 border-b border-gray-50">
                            <h4 class="text-lg font-bold text-gray-800">Top Sản Phẩm</h4>
                        </div>
                        <div class="divide-y divide-gray-50 max-h-[400px] overflow-y-auto custom-scrollbar">
                             ${topProducts.length > 0 ? topProducts.map((prod: any, index: number) => `
                                <div class="p-4 flex items-center gap-4 hover:bg-gray-50 transition group">
                                    <div class="w-8 flex-shrink-0 text-center font-bold text-gray-300 text-lg group-hover:text-blue-500">#${index + 1}</div>
                                    <div class="w-14 h-14 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 border border-gray-100 shadow-sm">
                                         <img src="${typeof prod.image === 'string' ? prod.image : (prod.image?.url || 'placeholder.jpg')}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500">
                                    </div>
                                    <div class="flex-1 min-w-0">
                                        <p class="text-sm font-semibold text-gray-800 truncate group-hover:text-blue-600 transition-colors">${prod.name}</p>
                                        <p class="text-xs text-gray-500 mt-0.5">${formatCurrency(prod.price)}</p>
                                    </div>
                                    <div class="text-right">
                                        <span class="block text-sm font-bold text-gray-800">${prod.sold}</span>
                                        <span class="text-[10px] text-gray-400 uppercase font-bold">Sold</span>
                                    </div>
                                </div>
                             `).join('') : `<div class="p-8 text-center text-gray-400">Chưa có dữ liệu sản phẩm</div>`}
                        </div>
                    </div>
                </div>
            </div>
            
            <style>
                .custom-scrollbar::-webkit-scrollbar { width: 6px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #e2e8f0; border-radius: 20px; }
                .animate-fade-in-up { animation: fadeInUp 0.5s ease-out; }
                @keyframes fadeInUp {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .dot-badge::before {
                    content: '';
                    display: inline-block;
                    width: 6px;
                    height: 6px;
                    border-radius: 50%;
                    background-color: currentColor;
                }
            </style>
        `;
    }

    bindChartFilterEvent(callback: (period: string) => void): void {
        const select = document.getElementById('revenuePeriod') as HTMLSelectElement;
        if (select) {
            select.addEventListener('change', (e) => {
                const target = e.target as HTMLSelectElement;
                callback(target.value);
            });
        }
    }

    renderChart(chartData: number[], categoryData: any = null): void {
        const ctxRevenue = document.getElementById('revenueChart') as HTMLCanvasElement;
        if (ctxRevenue) {
            if (this.revenueChartInstance) this.revenueChartInstance.destroy();

            // Professional Gradient
            const ctx = ctxRevenue.getContext('2d');
            let gradient = ctx?.createLinearGradient(0, 0, 0, 300);
            gradient?.addColorStop(0, 'rgba(99, 102, 241, 0.1)'); // Minimalist Indigo
            gradient?.addColorStop(1, 'rgba(99, 102, 241, 0.0)');

            this.revenueChartInstance = new Chart(ctxRevenue, {
                type: 'bar',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                    datasets: [{
                        label: 'Doanh thu',
                        data: chartData,
                        backgroundColor: '#6366f1', // Indigo 500
                        borderColor: '#4f46e5',
                        borderWidth: 1,
                        borderRadius: 6,
                        barThickness: 'flex',
                        maxBarThickness: 40,
                        hoverBackgroundColor: '#4f46e5'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            backgroundColor: '#1e293b',
                            padding: 12,
                            cornerRadius: 8,
                            titleFont: { size: 12, weight: '600', family: 'Inter' },
                            bodyFont: { size: 12, family: 'Inter' },
                            displayColors: false,
                            callbacks: {
                                label: (context: any) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(context.parsed.y)
                            }
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            grid: { color: '#f1f5f9', borderDash: [4, 4], drawBorder: false },
                            ticks: {
                                color: '#94a3b8',
                                font: { size: 10, family: 'Inter' },
                                padding: 10,
                                callback: (value: any) => value >= 1000000 ? (value / 1000000) + 'M' : (value / 1000) + 'k'
                            },
                            border: { display: false }
                        },
                        x: {
                            grid: { display: false },
                            ticks: { color: '#94a3b8', font: { size: 10, family: 'Inter' } },
                            border: { display: false }
                        }
                    },
                    interaction: {
                        intersect: false,
                        mode: 'index',
                    },
                }
            });
        }

        // Category Chart (Doughnut)
        const ctxCategory = document.getElementById('categoryChart') as HTMLCanvasElement;
        if (ctxCategory && categoryData) {
            if (this.categoryChartInstance) this.categoryChartInstance.destroy();

            // Default mock if empty
            const labels = categoryData.labels?.length ? categoryData.labels : ['No Data'];
            const data = categoryData.data?.length ? categoryData.data : [1];
            const colors = categoryData.data?.length
                ? ['#6366f1', '#0ea5e9', '#8b5cf6', '#ec4899', '#f97316', '#14b8a6']
                : ['#e2e8f0'];

            this.categoryChartInstance = new Chart(ctxCategory, {
                type: 'doughnut',
                data: {
                    labels: labels,
                    datasets: [{
                        data: data,
                        backgroundColor: colors,
                        borderWidth: 2,
                        borderColor: '#ffffff',
                        hoverOffset: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '75%',
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: { usePointStyle: true, boxWidth: 6, padding: 20, font: { size: 11, family: 'Inter' } }
                        },
                        tooltip: {
                            backgroundColor: '#1e293b',
                            cornerRadius: 8,
                            padding: 10,
                            bodyFont: { family: 'Inter', size: 12 }
                        }
                    }
                }
            });
        }
    }


    updateRevenueChart(data: number[], labels: string[]): void {
        if (this.revenueChartInstance) {
            this.revenueChartInstance.data.labels = labels;
            this.revenueChartInstance.data.datasets[0].data = data;
            this.revenueChartInstance.update();
        }
    }
}
