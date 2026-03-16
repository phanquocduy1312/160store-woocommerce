
import { SharedComponents } from "./SharedComponents.js";

export class ProfileView {
    private sharedComponents: SharedComponents;

    constructor() {
        this.sharedComponents = new SharedComponents();
    }

    private orders: any[] = [];

    render(user: any, orders: any[] = [], categories: any[] = []): string {
        this.orders = orders;
        const header = this.sharedComponents.renderHeader(categories);
        const footer = this.sharedComponents.renderFooter();

        return `
            ${header}
            <div class="w-full min-h-screen pb-24 mt-[155px] bg-[#f8f8f8] text-[#1a1a1a] font-sans">
                <style>
                    .sidebar-btn { transition: all 0.2s ease; border-left: 3px solid transparent; }
                    .sidebar-btn:hover { background-color: #f9fafb; color: black; padding-left: 1.75rem; }
                    .sidebar-btn.active { background-color: #f3f4f6; color: black; font-weight: 700; border-left-color: black; }
                    .sidebar-btn.active svg { color: black; }
                    .tab-content { display: none; opacity: 0; transform: translateY(15px); transition: opacity 0.4s ease-out, transform 0.4s ease-out; }
                    .tab-content.active { display: block; opacity: 1; transform: translateY(0); }
                    .badge-shipping { background-color: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; }
                    .badge-pending { background-color: #fffbeb; color: #b45309; border: 1px solid #fcd34d; }
                    .badge-success { background-color: #dcfce7; color: #15803d; border: 1px solid #86efac; }
                    .badge-cancel { background-color: #fee2e2; color: #b91c1c; border: 1px solid #fca5a5; }
                    .custom-scroll::-webkit-scrollbar { width: 6px; }
                    .custom-scroll::-webkit-scrollbar-track { background: #f1f1f1; }
                    .custom-scroll::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 3px; }
                     /* Modal Styles */
                    #address-modal { transition: opacity 0.3s ease, visibility 0.3s ease; }
                    #address-modal.hidden { opacity: 0; visibility: hidden; pointer-events: none; }
                    #address-modal:not(.hidden) { opacity: 1; visibility: visible; pointer-events: auto; }
                </style>
                <div class="w-full max-w-[1200px] mx-auto px-4 pt-8">
                    <div class="flex items-center text-[13px] text-gray-500 mb-8 font-medium">
                        <a href="/" class="hover:text-black hover:underline transition-all">Trang chủ</a>
                        <span class="mx-3 text-[10px] text-gray-300">/</span>
                        <span class="text-black font-bold border-b border-black">Tài khoản của tôi</span>
                    </div>

                    <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                        <!-- Sidebar -->
                        <div class="lg:col-span-3 relative">
                            <div class="sticky top-[180px] space-y-6 z-10">
                                <div class="bg-white rounded-[2px] shadow-lg shadow-gray-100/50 border border-gray-100 overflow-hidden relative group">
                                    <div class="h-24 bg-gray-800 bg-cover bg-center relative">
                                        <div class="absolute inset-0 bg-black/40"></div>
                                    </div>
                                    <div class="px-6 pb-6 mt-[-40px] relative text-center">
                                        <div class="relative inline-block group">
                                            <div class="w-20 h-20 rounded-full border-4 border-white overflow-hidden shadow-md mx-auto bg-white flex justify-center items-center text-3xl font-bold text-gray-400 relative">
                                                ${user.avatar ? `<img src="${user.avatar}" class="w-full h-full object-cover" id="avatar-preview">` : `<span id="avatar-preview">${user.name ? user.name.charAt(0).toUpperCase() : 'U'}</span>`}
                                            </div>
                                            <label for="avatar-upload" class="absolute bottom-0 right-0 w-7 h-7 bg-black rounded-full flex items-center justify-center cursor-pointer hover:bg-gray-800 transition-all shadow-lg border-2 border-white opacity-0 group-hover:opacity-100">
                                                <i class="fas fa-camera text-white text-xs"></i>
                                            </label>
                                            <input type="file" id="avatar-upload" accept="image/*" class="hidden">
                                        </div>
                                        <div class="mt-4">
                                            <h3 class="text-[18px] font-extrabold uppercase text-black tracking-tight">${user.name || 'Khách hàng'}</h3>
                                            <p class="text-[12px] text-gray-500">${user.email}</p>
                                        </div>
                                    </div>
                                </div>

                                <div class="bg-white rounded-[2px] shadow-sm border border-gray-100 py-3">
                                    <nav class="space-y-1">
                                        <button data-tab="profile" class="sidebar-btn active w-full flex items-center px-6 py-4 text-[14px] text-gray-500 font-medium">
                                            <svg class="w-5 h-5 mr-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                                            Thông tin tài khoản
                                        </button>
                                        <button data-tab="addresses" class="sidebar-btn w-full flex items-center px-6 py-4 text-[14px] text-gray-500 font-medium">
                                            <svg class="w-5 h-5 mr-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                                            Sổ địa chỉ
                                        </button>
                                        <button data-tab="orders" class="sidebar-btn w-full flex items-center px-6 py-4 text-[14px] text-gray-500 font-medium">
                                            <svg class="w-5 h-5 mr-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>
                                            Đơn hàng của tôi
                                            <span class="ml-auto bg-black text-white text-[10px] font-bold px-2 py-0.5 rounded-full">${orders.length}</span>
                                        </button>
                                        <button data-tab="password" class="sidebar-btn w-full flex items-center px-6 py-4 text-[14px] text-gray-500 font-medium">
                                            <svg class="w-5 h-5 mr-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                                            Đổi mật khẩu
                                        </button>
                                        <div class="border-t border-gray-100 my-2 mx-6"></div>
                                        <button id="btn-logout-sidebar" class="sidebar-btn w-full flex items-center px-6 py-4 text-[14px] text-gray-500 font-medium hover:text-red-600 group">
                                            <svg class="w-5 h-5 mr-3 text-gray-400 group-hover:text-red-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
                                            Đăng xuất
                                        </button>
                                    </nav>
                                </div>
                            </div>
                        </div>

                        <!-- Content -->
                        <div class="lg:col-span-9">
                            <div class="bg-white border border-gray-200 p-8 md:p-10 rounded-[2px] shadow-[0_4px_30px_rgba(0,0,0,0.02)] min-h-[600px] relative">
                                
                                <!-- Profile Tab -->
                                <div id="profile" class="tab-content active">
                                    <div class="flex justify-between items-end border-b border-gray-100 pb-6 mb-8">
                                        <div>
                                            <h1 class="text-[22px] font-extrabold text-black uppercase tracking-tight">Hồ sơ cá nhân</h1>
                                            <p class="text-[13px] text-gray-500 mt-2">Quản lý thông tin hồ sơ để bảo mật tài khoản</p>
                                        </div>
                                    </div>
                                    <form id="profile-form" class="max-w-[750px] space-y-8">
                                        <div class="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 items-center">
                                            <label class="md:col-span-3 text-[13px] font-bold text-gray-700 md:text-right uppercase">Họ và tên</label>
                                            <div class="md:col-span-9">
                                                <input type="text" name="name" value="${user.name || ''}" class="w-full h-12 px-4 border border-gray-300 rounded-[2px] text-[15px] font-medium outline-none focus:border-black transition-all">
                                            </div>
                                        </div>
                                        <div class="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 items-center">
                                            <label class="md:col-span-3 text-[13px] font-bold text-gray-700 md:text-right uppercase">Email</label>
                                            <div class="md:col-span-9 flex items-center justify-between w-full h-12 px-4 border border-gray-100 bg-gray-50 rounded-[2px]">
                                                <span class="text-[15px] text-gray-600 font-medium">${user.email || ''}</span>
                                            </div>
                                        </div>
                                        <div class="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 items-center">
                                            <label class="md:col-span-3 text-[13px] font-bold text-gray-700 md:text-right uppercase">Điện thoại</label>
                                            <div class="md:col-span-9">
                                                <input type="text" name="phone" value="${user.phone || ''}" class="w-full h-12 px-4 border border-gray-300 rounded-[2px] text-[15px] font-medium outline-none focus:border-black transition-all">
                                            </div>
                                        </div>
                                        <div class="grid grid-cols-1 md:grid-cols-12 gap-6 mt-12 pt-4 border-t border-gray-50">
                                            <div class="md:col-start-4 md:col-span-9">
                                                <button type="submit" class="bg-black text-white h-12 px-10 text-[13px] font-bold uppercase tracking-widest rounded-[2px] hover:bg-gray-800 transition-all shadow-lg">Lưu thay đổi</button>
                                            </div>
                                        </div>
                                    </form>
                                </div>

                                <!-- Addresses Tab -->
                                <div id="addresses" class="tab-content">
                                    <div class="flex justify-between items-center border-b border-gray-100 pb-6 mb-6">
                                        <div>
                                            <h1 class="text-[22px] font-extrabold text-black uppercase tracking-tight">Sổ địa chỉ</h1>
                                            <p class="text-[13px] text-gray-500 mt-2">Quản lý danh sách địa chỉ nhận hàng</p>
                                        </div>
                                        <button id="btn-add-address" class="bg-black text-white px-5 py-2.5 text-[12px] font-bold uppercase rounded-[2px] hover:bg-gray-800 flex items-center gap-2">
                                            <i class="fas fa-plus"></i> Thêm địa chỉ mới
                                        </button>
                                    </div>
                                    <div class="space-y-4">
                                        ${user.addresses && user.addresses.length > 0 ? user.addresses.map((addr: any) => `
                                            <div class="border border-gray-200 rounded-[2px] p-5 flex flex-col md:flex-row justify-between items-start md:items-center hover:border-black transition-colors bg-white relative group">
                                                <div class="space-y-1.5">
                                                    <div class="flex items-center gap-3">
                                                        <span class="font-bold text-[15px]">${addr.recipientName || user.name}</span>
                                                        ${addr.isDefault ? '<span class="bg-black text-white text-[10px] font-bold px-2 py-0.5 rounded-sm">Mặc định</span>' : ''}
                                                    </div>
                                                    <div class="text-[13px] text-gray-600">Số điện thoại: <span class="text-black font-medium">${addr.phone || user.phone}</span></div>
                                                    <div class="text-[13px] text-gray-500">${addr.address}</div>
                                                </div>
                                                <div class="flex items-center gap-3 mt-4 md:mt-0">
                                                    <button class="text-[13px] text-blue-600 font-bold hover:underline btn-edit-address" data-id="${addr._id}">Cập nhật</button>
                                                    ${!addr.isDefault ? `<button class="text-[13px] text-red-600 font-bold hover:underline btn-delete-address" data-id="${addr._id}">Xóa</button>` : ''}
                                                    ${!addr.isDefault ? `<button class="text-[13px] text-gray-500 font-bold hover:text-black hover:underline btn-default-address" data-id="${addr._id}">Đặt làm mặc định</button>` : ''}
                                                </div>
                                            </div>
                                        `).join('') : '<p class="text-center text-gray-500 py-10 italic">Bạn chưa lưu địa chỉ nào.</p>'}
                                    </div>
                                </div>

                                <!-- Orders Tab -->
                                <div id="orders" class="tab-content">
                                    <div class="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-gray-100 pb-6 mb-6 gap-4">
                                        <div>
                                            <h1 class="text-[22px] font-extrabold text-black uppercase tracking-tight">Đơn hàng của tôi</h1>
                                            <p class="text-[13px] text-gray-500 mt-2">Theo dõi và kiểm tra trạng thái đơn hàng</p>
                                        </div>
                                    </div>
                                    <div class="space-y-6 custom-scroll max-h-[600px] overflow-y-auto pr-2">
                                        ${orders.length > 0 ? orders.map(order => {
            const statusMap: any = {
                'pending': { label: 'Chờ xác nhận', class: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
                'confirmed': { label: 'Đã xác nhận', class: 'bg-blue-50 text-blue-700 border-blue-200' },
                'processing': { label: 'Đang xử lý', class: 'bg-purple-50 text-purple-700 border-purple-200' },
                'shipping': { label: 'Đang giao', class: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
                'delivered': { label: 'Giao thành công', class: 'bg-green-50 text-green-700 border-green-200' },
                'cancelled': { label: 'Đã hủy', class: 'bg-red-50 text-red-700 border-red-200' }
            };
            const status = statusMap[order.orderStatus] || { label: order.orderStatus, class: 'bg-gray-50 text-gray-700 border-gray-200' };

            return `
                                            <div class="border border-gray-200 rounded-[3px] hover:shadow-lg transition-all duration-300 bg-white group overflow-hidden">
                                                <div class="bg-white px-6 py-4 border-b border-gray-100 flex justify-between items-center group-hover:bg-gray-50 transition-colors">
                                                    <div class="flex flex-col md:flex-row md:items-center gap-1 md:gap-3">
                                                        <span class="font-extrabold text-[15px] text-black">#${order.orderNumber}</span>
                                                        <span class="hidden md:inline text-gray-300">|</span>
                                                        <span class="text-[13px] text-gray-500">${new Date(order.createdAt).toLocaleDateString('vi-VN')}</span>
                                                    </div>
                                                    <span class="${status.class} text-[11px] font-bold px-3 py-1.5 rounded-[2px] uppercase tracking-wide border shadow-sm">${status.label}</span>
                                                </div>
                                                <div class="p-6 space-y-4">
                                                    ${order.items.map((item: any) => `
                                                        <div class="flex gap-5 items-start">
                                                            <div class="w-16 h-20 border border-gray-100 rounded-[2px] overflow-hidden flex-shrink-0 bg-gray-50 relative">
                                                                ${item.variant && item.variant.image ?
                    `<img src="${item.variant.image}" class="w-full h-full object-cover" alt="${item.productName}">` :
                    `<div class="flex items-center justify-center w-full h-full text-[10px] text-gray-400">IMG</div>`
                }
                                                            </div>
                                                            <div class="flex-1 min-w-0">
                                                                <h4 class="text-[14px] font-bold text-black uppercase line-clamp-2 leading-tight">${item.productName}</h4>
                                                                <div class="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-[13px] text-gray-500">
                                                                    <div class="flex items-center gap-1">
                                                                        <span>Màu:</span>
                                                                        <span class="text-black font-medium">${item.variant?.color || 'N/A'}</span>
                                                                    </div>
                                                                    <div class="flex items-center gap-1">
                                                                        <span>Size:</span>
                                                                        <span class="text-black font-medium">${item.size}</span>
                                                                    </div>
                                                                    <div class="flex items-center gap-1">
                                                                        <span>SL:</span>
                                                                        <span class="text-black font-medium">${item.quantity}</span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div class="text-right">
                                                                <span class="text-[14px] font-bold text-black block">${(item.price || 0).toLocaleString('vi-VN')}đ</span>
                                                                ${item.salePrice && item.salePrice < item.price ? `<span class="text-[12px] text-gray-400 line-through">${item.price.toLocaleString('vi-VN')}đ</span>` : ''}
                                                            </div>
                                                        </div>
                                                    `).join('')}
                                                </div>
                                                <div class="px-6 py-4 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center bg-gray-50 gap-4">
                                                    <button type="button" class="btn-view-detail text-[13px] font-bold text-gray-500 hover:text-black hover:underline transition-colors uppercase tracking-wide" data-id="${order.orderNumber}">Xem chi tiết</button>
                                                    <div class="flex items-center gap-3 ml-auto">
                                                        <span class="text-[13px] text-gray-500 font-medium">Tổng tiền:</span>
                                                        <span class="text-[20px] font-extrabold text-red-600">${(order.total || 0).toLocaleString('vi-VN')}đ</span>
                                                    </div>
                                                </div>
                                            </div>
                                        `}).join('') : `
                                            <div class="text-center py-20 bg-white border border-gray-100 rounded-[2px] shadow-sm">
                                                <div class="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                                    <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>
                                                </div>
                                                <p class="text-gray-900 font-bold text-lg mb-2">Chưa có đơn hàng</p>
                                                <p class="text-gray-500 text-sm mb-6">Bạn chưa mua sắm sản phẩm nào.</p>
                                                <a href="/" class="inline-flex items-center justify-center h-10 px-6 bg-black text-white text-[13px] font-bold uppercase rounded-[2px] hover:bg-gray-800 transition-all shadow-md">
                                                    Mua sắm ngay
                                                </a>
                                            </div>
                                        `}
                                    </div>
                                </div>

                                <!-- Password Tab -->
                                <div id="password" class="tab-content">
                                    <div class="border-b border-gray-100 pb-6 mb-8">
                                        <h1 class="text-[22px] font-extrabold text-black uppercase tracking-tight">Đổi mật khẩu</h1>
                                        <p class="text-[13px] text-gray-500 mt-2">Bảo mật tài khoản</p>
                                    </div>
                                    <form id="password-form" class="max-w-[500px] space-y-6">
                                         <div class="space-y-2">
                                            <label class="text-[13px] font-bold text-gray-700 uppercase">Mật khẩu cũ</label>
                                            <input type="password" name="oldPassword" class="w-full h-12 px-4 border border-gray-300 rounded-[2px] text-[15px] outline-none transition-all placeholder-gray-300 focus:border-black" required>
                                        </div>
                                        <div class="space-y-2">
                                            <label class="text-[13px] font-bold text-gray-700 uppercase">Mật khẩu mới</label>
                                            <input type="password" name="newPassword" class="w-full h-12 px-4 border border-gray-300 rounded-[2px] text-[15px] outline-none transition-all placeholder-gray-300 focus:border-black" required>
                                        </div>
                                         <div class="space-y-2">
                                            <label class="text-[13px] font-bold text-gray-700 uppercase">Xác nhận mật khẩu mới</label>
                                            <input type="password" name="confirmPassword" class="w-full h-12 px-4 border border-gray-300 rounded-[2px] text-[15px] outline-none transition-all placeholder-gray-300 focus:border-black" required>
                                        </div>
                                        <div class="pt-6">
                                            <button type="submit" class="bg-black text-white h-12 px-8 text-[13px] font-bold uppercase tracking-widest rounded-[2px] hover:bg-gray-800 transition-all shadow-lg">Lưu mật khẩu</button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            ${footer}

            <!-- Address Modal -->
            <div id="address-modal" class="fixed inset-0 z-[1100] hidden">
                <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" id="close-address-modal"></div>
                <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white w-full max-w-[600px] rounded-[3px] shadow-2xl transform transition-transform duration-300 scale-100">
                    <div class="p-6 border-b border-gray-100 flex justify-between items-center">
                        <h3 class="text-[18px] font-bold uppercase text-black">Thêm địa chỉ mới</h3>
                        <button id="btn-close-modal" class="text-gray-400 hover:text-black transition-colors"><i class="fas fa-times text-xl"></i></button>
                    </div>
                    <form id="address-form" class="p-6 space-y-5">
                        <div class="grid grid-cols-2 gap-4">
                            <div class="space-y-1.5">
                                <label class="text-[12px] font-bold text-gray-700 uppercase">Họ tên người nhận</label>
                                <input type="text" name="recipientName" class="w-full h-10 px-3 border border-gray-300 rounded-[2px] text-[14px] outline-none focus:border-black" placeholder="Ví dụ: Nguyễn Văn A" required>
                            </div>
                            <div class="space-y-1.5">
                                <label class="text-[12px] font-bold text-gray-700 uppercase">Số điện thoại</label>
                                <input type="text" name="phone" class="w-full h-10 px-3 border border-gray-300 rounded-[2px] text-[14px] outline-none focus:border-black" placeholder="Ví dụ: 0901234567" required>
                            </div>
                        </div>
                        
                        <div class="grid grid-cols-3 gap-4">
                            <div class="space-y-1.5">
                                <label class="text-[12px] font-bold text-gray-700 uppercase">Tỉnh / Thành phố</label>
                                <select id="province-select" name="province" class="w-full h-10 px-3 border border-gray-300 rounded-[2px] text-[13px] outline-none focus:border-black bg-white" required>
                                    <option value="">Chọn Tỉnh/Thành</option>
                                </select>
                            </div>
                            <div class="space-y-1.5">
                                <label class="text-[12px] font-bold text-gray-700 uppercase">Quận / Huyện</label>
                                <select id="district-select" name="district" class="w-full h-10 px-3 border border-gray-300 rounded-[2px] text-[13px] outline-none focus:border-black bg-white" required>
                                    <option value="">Chọn Quận/Huyện</option>
                                </select>
                            </div>
                            <div class="space-y-1.5">
                                <label class="text-[12px] font-bold text-gray-700 uppercase">Phường / Xã</label>
                                <select id="ward-select" name="ward" class="w-full h-10 px-3 border border-gray-300 rounded-[2px] text-[13px] outline-none focus:border-black bg-white" required>
                                    <option value="">Chọn Phường/Xã</option>
                                </select>
                            </div>
                        </div>

                        <div class="space-y-1.5">
                            <label class="text-[12px] font-bold text-gray-700 uppercase">Địa chỉ cụ thể</label>
                            <input type="text" name="specificAddress" class="w-full h-10 px-3 border border-gray-300 rounded-[2px] text-[14px] outline-none focus:border-black" placeholder="Số nhà, tên đường, tòa nhà..." required>
                        </div>

                        <div class="pt-4 flex justify-end gap-3">
                            <button type="button" id="btn-cancel-address" class="px-6 py-2.5 border border-gray-300 text-gray-600 font-bold text-[12px] uppercase rounded-[2px] hover:bg-gray-50">Hủy</button>
                            <button type="submit" class="px-6 py-2.5 bg-black text-white font-bold text-[12px] uppercase rounded-[2px] hover:bg-gray-800 shadow-md">Lưu địa chỉ</button>
                        </div>
                    </form>
                </div>
            </div>
            ${footer}
            <!-- Order Detail Modal -->
            <div id="order-detail-modal" class="modal-backdrop fixed inset-0 z-[1200] hidden">
                 <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" id="close-order-modal"></div>
                 <div class="modal-content absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white w-full max-w-[800px] h-[90vh] md:h-auto md:max-h-[90vh] rounded-[3px] shadow-2xl flex flex-col">
                    <div class="p-6 border-b border-gray-100 flex justify-between items-center bg-white flex-shrink-0">
                        <div>
                            <h3 class="text-[18px] font-bold uppercase text-black" id="modal-order-number">Chi tiết đơn hàng</h3>
                            <p class="text-[12px] text-gray-500" id="modal-order-date"></p>
                        </div>
                        <button id="btn-close-order-modal" class="text-gray-400 hover:text-black transition-colors w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100"><i class="fas fa-times text-xl"></i></button>
                    </div>
                    
                    <div class="flex-1 overflow-y-auto custom-scroll p-6 bg-[#f9f9f9]">
                        <div id="modal-order-content" class="space-y-6">
                            <!-- Content injected via JS -->
                        </div>
                    </div>

                    <div class="p-6 border-t border-gray-100 bg-white flex justify-end flex-shrink-0">
                        <button id="btn-close-order-modal-footer" class="px-8 py-3 bg-black text-white font-bold text-[13px] uppercase rounded-[2px] hover:bg-gray-800 shadow-lg">Đóng</button>
                    </div>
                 </div>
            </div>
        `;
    }

    bindEvents(): void {
        this.sharedComponents.bindEvents();

        // Tab Switching
        const sidebarBtns = document.querySelectorAll('.sidebar-btn');
        const contents = document.querySelectorAll('.tab-content');

        sidebarBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const targetId = (btn as HTMLElement).dataset.tab;
                if (!targetId) return;

                // 1. Update Buttons
                sidebarBtns.forEach(b => {
                    b.classList.remove('active');
                    b.querySelector('svg')?.classList.add('text-gray-400');
                });
                btn.classList.add('active');
                btn.querySelector('svg')?.classList.remove('text-gray-400');

                // 2. Update Content
                contents.forEach((content) => {
                    const el = content as HTMLElement;
                    el.classList.remove('active');

                    if (el.id !== targetId) {
                        el.style.display = 'none';
                    }
                });

                const targetContent = document.getElementById(targetId);
                if (targetContent) {
                    targetContent.style.display = 'block';
                    setTimeout(() => targetContent.classList.add('active'), 10);
                }
            });
        });

        const btnLogoutSidebar = document.getElementById('btn-logout-sidebar');
        if (btnLogoutSidebar) {
            btnLogoutSidebar.addEventListener('click', () => {
                document.getElementById('btn-logout')?.click();
            });
        }
        const profileForm = document.getElementById('profile-form');
        if (profileForm) {
            profileForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const formData = new FormData(profileForm as HTMLFormElement);
                const data: any = {};
                formData.forEach((value, key) => { data[key] = value; });

                document.dispatchEvent(new CustomEvent('update-profile', { detail: data }));
            });
        }


        const passwordForm = document.getElementById('password-form');
        if (passwordForm) {
            passwordForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const formData = new FormData(passwordForm as HTMLFormElement);
                const data: any = {};
                formData.forEach((value, key) => { data[key] = value; });

    
                document.dispatchEvent(new CustomEvent('change-password', { detail: data }));
            });
        }
        const modal = document.getElementById('address-modal');
        const btnAdd = document.getElementById('btn-add-address');
        const btnClose = document.getElementById('btn-close-modal');
        const btnCancel = document.getElementById('btn-cancel-address');
        const closeOverlay = document.getElementById('close-address-modal');
        const addressForm = document.getElementById('address-form') as HTMLFormElement;

        const toggleModal = (show: boolean) => {
            if (modal) {
                if (show) {
                    modal.classList.remove('hidden');
                } else {
                    modal.classList.add('hidden');
                    if (addressForm) addressForm.reset();
                }
            }
        };

        if (btnAdd) btnAdd.addEventListener('click', () => toggleModal(true));
        if (btnClose) btnClose.addEventListener('click', () => toggleModal(false));
        if (btnCancel) btnCancel.addEventListener('click', () => toggleModal(false));
        if (closeOverlay) closeOverlay.addEventListener('click', () => toggleModal(false));


        const provinceSelect = document.getElementById('province-select') as HTMLSelectElement;
        const districtSelect = document.getElementById('district-select') as HTMLSelectElement;

        if (provinceSelect) {
            provinceSelect.addEventListener('change', () => {
            
                const provinceId = provinceSelect.value;
                document.dispatchEvent(new CustomEvent('province-changed', { detail: { provinceId } }));
                if (districtSelect) {
                    districtSelect.innerHTML = '<option value="">Chọn Quận/Huyện</option>';
                    const wardSelect = document.getElementById('ward-select') as HTMLSelectElement;
                    if (wardSelect) wardSelect.innerHTML = '<option value="">Chọn Phường/Xã</option>';
                }
            });
        }

        if (districtSelect) {
            districtSelect.addEventListener('change', () => {
                const districtId = districtSelect.value;
                document.dispatchEvent(new CustomEvent('district-changed', { detail: { districtId } }));

                const wardSelect = document.getElementById('ward-select') as HTMLSelectElement;
                if (wardSelect) wardSelect.innerHTML = '<option value="">Chọn Phường/Xã</option>';
            });
        }

        // Address Form Submit
        if (addressForm) {
            addressForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const formData = new FormData(addressForm);

                const specificStr = (formData.get('specificAddress') as string).trim();
                const provinceSelect = document.getElementById('province-select') as HTMLSelectElement;
                const districtSelect = document.getElementById('district-select') as HTMLSelectElement;
                const wardSelect = document.getElementById('ward-select') as HTMLSelectElement;

                if (!provinceSelect.value || !districtSelect.value || !wardSelect.value || !specificStr) {
                    alert('Vui lòng nhập đầy đủ thông tin địa chỉ (Tỉnh/Thành, Quận/Huyện, Phường/Xã và địa chỉ cụ thể).');
                    return;
                }

                const provinceStr = (document.getElementById('province-select') as HTMLSelectElement)?.selectedOptions[0]?.text || '';
                const districtStr = (document.getElementById('district-select') as HTMLSelectElement)?.selectedOptions[0]?.text || '';
                const wardStr = (document.getElementById('ward-select') as HTMLSelectElement)?.selectedOptions[0]?.text || '';

                const fullAddress = `${specificStr}, ${wardStr}, ${districtStr}, ${provinceStr}`;

                const mode = addressForm.dataset.mode;
                const id = addressForm.dataset.id;

                if (mode === 'edit' && id) {
                    const data = {
                        id: id,
                        recipientName: formData.get('recipientName'),
                        phone: formData.get('phone'),
                        address: fullAddress,
                        provinceId: provinceSelect.value,
                        districtId: districtSelect.value,
                        wardId: wardSelect.value
                    };
                    document.dispatchEvent(new CustomEvent('update-address', { detail: data }));
                } else {
                    const data = {
                        recipientName: formData.get('recipientName'),
                        phone: formData.get('phone'),
                        address: fullAddress,
                        provinceId: provinceSelect.value,
                        districtId: districtSelect.value,
                        wardId: wardSelect.value
                    };
                    document.dispatchEvent(new CustomEvent('add-address', { detail: data }));
                }

                toggleModal(false);
            });
        }
        const resetModalState = () => {
            if (addressForm) {
                addressForm.dataset.mode = 'add';
                delete addressForm.dataset.id;
                delete addressForm.dataset.provinceId;
                delete addressForm.dataset.districtId;
                delete addressForm.dataset.wardId;

                const submitBtn = addressForm.querySelector('button[type="submit"]');
                if (submitBtn) submitBtn.textContent = "Lưu địa chỉ";

                (document.getElementById('province-select') as HTMLSelectElement).value = "";
                (document.getElementById('district-select') as HTMLSelectElement).value = "";
                (document.getElementById('ward-select') as HTMLSelectElement).value = "";
            }
        };
        if (btnClose) btnClose.addEventListener('click', resetModalState);
        if (btnCancel) btnCancel.addEventListener('click', resetModalState);
        if (closeOverlay) closeOverlay.addEventListener('click', resetModalState);

        document.addEventListener('click', (e: any) => {
            if (e.target.classList.contains('btn-delete-address')) {
                const id = e.target.getAttribute('data-id');
                // Confirm dialog could go here
                if (confirm('Bạn có chắc muốn xóa địa chỉ này?')) {
                    document.dispatchEvent(new CustomEvent('delete-address', { detail: { id } }));
                }
            }
            if (e.target.classList.contains('btn-default-address')) {
                const id = e.target.getAttribute('data-id');
                document.dispatchEvent(new CustomEvent('set-default-address', { detail: { id } }));
            }
            if (e.target.classList.contains('btn-edit-address')) {
                const id = e.target.getAttribute('data-id');
                const user = JSON.parse(localStorage.getItem('user') || '{}');
                const addr = user.addresses?.find((a: any) => a._id === id);

                if (addr) {
                    const form = document.getElementById('address-form') as HTMLFormElement;
                    if (form) {
                        (form.querySelector('input[name="recipientName"]') as HTMLInputElement).value = addr.recipientName;
                        (form.querySelector('input[name="phone"]') as HTMLInputElement).value = addr.phone;
                        (form.querySelector('input[name="specificAddress"]') as HTMLInputElement).value = addr.address.split(',')[0]; 
                        const submitBtn = form.querySelector('button[type="submit"]');
                        if (submitBtn) submitBtn.textContent = "Cập nhật";
                        form.dataset.mode = 'edit';
                        form.dataset.id = id;
                        const pSelect = document.getElementById('province-select') as HTMLSelectElement;

                        if (pSelect && addr.provinceId) {
                            pSelect.value = addr.provinceId;

            
                            document.dispatchEvent(new CustomEvent('province-changed', { detail: { provinceId: addr.provinceId } }));

                            form.dataset.provinceId = addr.provinceId;
                            form.dataset.districtId = addr.districtId;
                            form.dataset.wardId = addr.wardId;
                        }

                        toggleModal(true);
                        setTimeout(() => {
                            if (addr.districtId) {
                                document.dispatchEvent(new CustomEvent('district-changed', { detail: { districtId: addr.districtId } }));
                            }
                        }, 500);
                    }
                }
            }

        });
        const orderModal = document.getElementById('order-detail-modal');
        const btnCloseOrder = document.getElementById('btn-close-order-modal');
        const btnCloseOrderFooter = document.getElementById('btn-close-order-modal-footer');
        const closeOverlayOrder = document.getElementById('close-order-modal');

        const toggleOrderModal = (show: boolean) => {
            if (orderModal) {
                if (show) orderModal.classList.remove('hidden');
                else orderModal.classList.add('hidden');
            }
        };

        if (btnCloseOrder) btnCloseOrder.addEventListener('click', () => toggleOrderModal(false));
        if (btnCloseOrderFooter) btnCloseOrderFooter.addEventListener('click', () => toggleOrderModal(false));
        if (closeOverlayOrder) closeOverlayOrder.addEventListener('click', () => toggleOrderModal(false));
        document.querySelectorAll('.btn-view-detail').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const orderNumber = (e.target as HTMLElement).getAttribute('data-id');
                const order = this.orders.find(o => o.orderNumber === orderNumber);

                if (order) {
                    this.renderOrderDetailContent(order);
                    toggleOrderModal(true);
                }
            });
        });
    }
    updateProvinces(list: any[]): void {
        const el = document.getElementById('province-select');
        if (el) {
            el.innerHTML = '<option value="">Chọn Tỉnh/Thành</option>' +
                list.map(p => `<option value="${p.id}">${p.full_name}</option>`).join('');
        }
    }

    updateDistricts(list: any[]): void {
        const el = document.getElementById('district-select');
        if (el) {
            el.innerHTML = '<option value="">Chọn Quận/Huyện</option>' +
                list.map(d => `<option value="${d.id}">${d.full_name}</option>`).join('');
        }
    }

    updateWards(list: any[]): void {
        const el = document.getElementById('ward-select');
        if (el) {
            el.innerHTML = '<option value="">Chọn Phường/Xã</option>' +
                list.map(w => `<option value="${w.id}">${w.full_name}</option>`).join('');
        }
    }

    renderOrderDetailContent(order: any) {
        const modalOrderNumber = document.getElementById('modal-order-number');
        const modalOrderDate = document.getElementById('modal-order-date');
        const content = document.getElementById('modal-order-content');

        if (modalOrderNumber) modalOrderNumber.textContent = `CHI TIẾT ĐƠN HÀNG #${order.orderNumber}`;
        if (modalOrderDate) modalOrderDate.textContent = `Ngày đặt: ${new Date(order.createdAt).toLocaleString('vi-VN')}`;

        const statusColors: any = {
            'pending': 'bg-yellow-100 text-yellow-800', 'confirmed': 'bg-blue-100 text-blue-800',
            'processing': 'bg-purple-100 text-purple-800', 'shipping': 'bg-indigo-100 text-indigo-800',
            'delivered': 'bg-green-100 text-green-800', 'cancelled': 'bg-red-100 text-red-800'
        };
        const statusMap: any = {
            'pending': 'Chờ xác nhận', 'confirmed': 'Đã xác nhận',
            'processing': 'Đang xử lý', 'shipping': 'Đang giao hàng',
            'delivered': 'Giao thành công', 'cancelled': 'Đã hủy'
        };

        const statusClass = statusColors[order.orderStatus] || 'bg-gray-100 text-gray-800';
        const statusLabel = statusMap[order.orderStatus] || order.orderStatus;

        if (content) {
            content.innerHTML = `
                <!-- Order Status Stepper (Simplified) -->
                <div class="bg-white p-6 rounded-[2px] shadow-sm border border-gray-100">
                    <div class="flex items-center justify-between mb-2">
                        <span class="text-[13px] font-bold text-gray-500 uppercase">Trạng thái đơn hàng</span>
                        <span class="${statusClass} px-3 py-1 rounded-[2px] text-[11px] font-bold uppercase tracking-wide border border-current opacity-80">${statusLabel}</span>
                    </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <!-- Shipping Info -->
                    <div class="bg-white p-6 rounded-[2px] shadow-sm border border-gray-100">
                        <h4 class="text-[14px] font-bold text-black uppercase mb-4 border-b border-gray-100 pb-2">Địa chỉ nhận hàng</h4>
                        <div class="space-y-1 text-[13px]">
                             <p class="font-bold text-black text-[15px]">${order.shippingAddress?.recipientName || 'N/A'}</p>
                             <p class="text-gray-600">${order.shippingAddress?.phone || 'N/A'}</p>
                             <p class="text-gray-500">${order.shippingAddress?.address || 'N/A'}</p>
                        </div>
                    </div>

                     <!-- Payment & Shipping Method -->
                    <div class="bg-white p-6 rounded-[2px] shadow-sm border border-gray-100">
                        <h4 class="text-[14px] font-bold text-black uppercase mb-4 border-b border-gray-100 pb-2">Thanh toán & Vận chuyển</h4>
                        <div class="space-y-3 text-[13px]">
                             <div class="flex justify-between">
                                <span class="text-gray-500">Phương thức thanh toán</span>
                                <span class="font-medium text-black">${order.paymentMethod === 'cod' ? 'Thanh toán khi nhận hàng (COD)' : 'Chuyển khoản ngân hàng'}</span>
                             </div>
                             <div class="flex justify-between">
                                <span class="text-gray-500">Đơn vị vận chuyển</span>
                                <span class="font-medium text-black">${order.shippingMethod === 'express' ? 'Hỏa tốc' : 'Tiêu chuẩn'}</span>
                             </div>
                        </div>
                    </div>
                </div>

                <!-- Product List -->
                <div class="bg-white rounded-[2px] shadow-sm border border-gray-100 overflow-hidden">
                    <div class="p-4 bg-gray-50 border-b border-gray-100">
                        <h4 class="text-[14px] font-bold text-black uppercase">Sản phẩm</h4>
                    </div>
                    <div class="divide-y divide-gray-100">
                        ${order.items.map((item: any) => `
                            <div class="p-4 flex gap-4">
                                <div class="w-16 h-20 border border-gray-100 bg-gray-50 rounded-[2px] overflow-hidden flex-shrink-0">
                                     ${item.variant && item.variant.image ?
                    `<img src="${item.variant.image}" class="w-full h-full object-cover">` :
                    `<div class="flex items-center justify-center w-full h-full text-[10px] text-gray-400">IMG</div>`
                }
                                </div>
                                <div class="flex-1">
                                    <h5 class="text-[13px] font-bold text-black uppercase line-clamp-2">${item.productName}</h5>
                                    <div class="flex gap-4 mt-1 text-[12px] text-gray-500">
                                        <span>Phân loại: <strong class="text-black font-medium">${item.variant?.color || '-'}, ${item.size}</strong></span>
                                        <span>x${item.quantity}</span>
                                    </div>
                                </div>
                                <div class="text-right">
                                    <span class="text-[13px] font-bold text-black block">${(item.price * item.quantity).toLocaleString('vi-VN')}đ</span>
                                    ${item.quantity > 1 ? `<span class="text-[11px] text-gray-400">${item.price.toLocaleString('vi-VN')}đ/c</span>` : ''}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <!-- Order Summary -->
                <div class="bg-white p-6 rounded-[2px] shadow-sm border border-gray-100">
                    <div class="space-y-3 text-[13px]">
                        <div class="flex justify-between text-gray-600">
                            <span>Tạm tính</span>
                            <span class="font-medium text-black">${(order.subtotal || 0).toLocaleString('vi-VN')}đ</span>
                        </div>
                        <div class="flex justify-between text-gray-600">
                            <span>Phí vận chuyển</span>
                            <span class="font-medium text-black">${(order.shippingFee || 0).toLocaleString('vi-VN')}đ</span>
                        </div>
                        ${order.discount > 0 ? `
                        <div class="flex justify-between text-green-600">
                            <span>Giảm giá voucher</span>
                            <span class="font-bold">-${order.discount.toLocaleString('vi-VN')}đ</span>
                        </div>
                        ` : ''}
                        <div class="border-t border-gray-100 pt-3 flex justify-between items-center mt-3">
                            <span class="text-[14px] font-bold text-black uppercase">Tổng thanh toán</span>
                            <span class="text-[20px] font-extrabold text-red-600">${(order.total || 0).toLocaleString('vi-VN')}đ</span>
                        </div>
                    </div>
                </div>
            `;
        }
    }
}
