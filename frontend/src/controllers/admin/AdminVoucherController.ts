import { AdminVoucherView, Voucher } from "../../views/admin/AdminVoucherView.js";
import { AdminBaseView } from "../../views/admin/AdminBaseView.js";
import { API_BASE_URL } from "../../config.js";

export class AdminVoucherController {
    private view: AdminVoucherView;
    private baseView: AdminBaseView;
    private vouchers: Voucher[] = [];
    private editingVoucher: Voucher | null = null;

    constructor() {
        this.view = new AdminVoucherView();
        this.baseView = new AdminBaseView();
    }

    async init(): Promise<void> {
        await this.loadVouchers();
        this.render();
        this.bindEvents();
    }

    private async loadVouchers(): Promise<void> {
        try {
            const response = await fetch(`${API_BASE_URL}/api/voucher`);
            const result = await response.json();
            
            if (result.success && Array.isArray(result.data)) {
                this.vouchers = result.data;
            }
        } catch (error) {
            console.error('Failed to load vouchers:', error);
            alert('Không thể tải danh sách voucher');
        }
    }

    private render(): void {
        const app = document.getElementById('app');
        if (app) {
            const content = this.view.render(this.vouchers);
            app.innerHTML = this.baseView.render(content, 'vouchers');
            this.baseView.bindEvents();
        }
    }

    private bindEvents(): void {
        // Add voucher button
        const btnAdd = document.getElementById('btnAddVoucher');
        btnAdd?.addEventListener('click', () => this.openModal());

        // Close modal buttons
        const closeBtn = document.getElementById('close-voucher-modal-btn');
        const cancelBtn = document.getElementById('cancel-voucher-btn');
        const overlay = document.getElementById('closeVoucherOverlay');
        
        closeBtn?.addEventListener('click', () => this.closeModal());
        cancelBtn?.addEventListener('click', () => this.closeModal());
        overlay?.addEventListener('click', () => this.closeModal());

        // Form submit
        const form = document.getElementById('voucherForm') as HTMLFormElement;
        form?.addEventListener('submit', (e) => this.handleSubmit(e));

        // Discount type change
        const discountTypeInputs = document.querySelectorAll('input[name="discountType"]');
        discountTypeInputs.forEach(input => {
            input.addEventListener('change', (e) => {
                const target = e.target as HTMLInputElement;
                const unit = document.getElementById('discount-unit');
                if (unit) {
                    unit.textContent = target.value === 'percent' ? '%' : '₫';
                }
            });
        });

        // Image preview
        const imageInput = document.getElementById('voucher-image') as HTMLInputElement;
        imageInput?.addEventListener('change', (e) => {
            const target = e.target as HTMLInputElement;
            const file = target.files?.[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    const preview = document.getElementById('voucher-image-preview');
                    const img = preview?.querySelector('img');
                    if (preview && img && e.target?.result) {
                        img.src = e.target.result as string;
                        preview.classList.remove('hidden');
                    }
                };
                reader.readAsDataURL(file);
            }
        });

        // Global functions for edit/delete
        (window as any).editVoucher = (id: string) => this.editVoucher(id);
        (window as any).deleteVoucher = (id: string) => this.deleteVoucher(id);
    }

    private openModal(voucher?: Voucher): void {
        const modal = document.getElementById('voucherModal');
        const title = document.getElementById('voucher-modal-title');
        const form = document.getElementById('voucherForm') as HTMLFormElement;
        
        if (!modal || !form) return;

        // Reset form
        form.reset();
        this.editingVoucher = voucher || null;

        // Update title
        if (title) {
            title.textContent = voucher ? 'Chỉnh sửa voucher' : 'Thêm voucher mới';
        }

        // Populate form if editing
        if (voucher) {
            (document.getElementById('voucher-id') as HTMLInputElement).value = voucher._id;
            (document.getElementById('voucher-name') as HTMLInputElement).value = voucher.name;
            (document.getElementById('voucher-code') as HTMLInputElement).value = voucher.code;
            (document.getElementById('voucher-discount') as HTMLInputElement).value = voucher.discountValue?.toString() || '0';
            (document.getElementById('voucher-minprice') as HTMLInputElement).value = voucher.minPrice?.toString() || '0';
            (document.getElementById('voucher-maxdiscount') as HTMLInputElement).value = voucher.maxDiscount?.toString() || '0';

            // Set discount type
            const typeInput = document.querySelector(`input[name="discountType"][value="${voucher.discountType}"]`) as HTMLInputElement;
            if (typeInput) {
                typeInput.checked = true;
                const unit = document.getElementById('discount-unit');
                if (unit) {
                    unit.textContent = voucher.discountType === 'percent' ? '%' : '₫';
                }
            }

            // Show existing image
            if (voucher.image?.url) {
                const preview = document.getElementById('voucher-image-preview');
                const img = preview?.querySelector('img');
                if (preview && img) {
                    img.src = voucher.image.url;
                    preview.classList.remove('hidden');
                }
            }
        }

        modal.classList.remove('hidden');
        // Scroll to top
        const modalContent = modal.querySelector('.overflow-y-auto');
        if (modalContent) {
            modalContent.scrollTop = 0;
        }
    }

    private closeModal(): void {
        const modal = document.getElementById('voucherModal');
        modal?.classList.add('hidden');
        this.editingVoucher = null;

        // Hide image preview
        const preview = document.getElementById('voucher-image-preview');
        preview?.classList.add('hidden');
    }

    private async handleSubmit(e: Event): Promise<void> {
        e.preventDefault();
        
        const form = e.target as HTMLFormElement;
        const formData = new FormData(form);

        const voucherId = (document.getElementById('voucher-id') as HTMLInputElement).value;
        const name = formData.get('name') as string;
        const code = formData.get('code') as string;
        const discountValue = parseFloat(formData.get('discountValue') as string);
        const discountType = formData.get('discountType') as string;
        const minPrice = parseFloat(formData.get('minPrice') as string);
        const maxDiscount = parseFloat(formData.get('maxDiscount') as string) || 0;
        const imageFile = formData.get('image') as File;

        // Validation
        if (!name || !code || !discountValue || !minPrice) {
            (window as any).Swal.fire({
                icon: 'error',
                title: 'Lỗi',
                text: 'Vui lòng điền đầy đủ thông tin bắt buộc'
            });
            return;
        }

        if (discountType === 'percent' && (discountValue < 0 || discountValue > 100)) {
            (window as any).Swal.fire({
                icon: 'error',
                title: 'Lỗi',
                text: 'Giá trị giảm theo % phải từ 0 đến 100'
            });
            return;
        }

        try {
            (window as any).Swal.fire({
                title: voucherId ? 'Đang cập nhật...' : 'Đang tạo voucher...',
                didOpen: () => {
                    (window as any).Swal.showLoading();
                }
            });

            let imageData = this.editingVoucher?.image || undefined;

            // Upload image if new file selected
            if (imageFile && imageFile.size > 0) {
                console.log('Uploading image file:', imageFile.name);
                const uploadFormData = new FormData();
                uploadFormData.append('image', imageFile);

                const uploadResponse = await fetch(`${API_BASE_URL}/api/upload`, {
                    method: 'POST',
                    body: uploadFormData
                });

                const uploadResult = await uploadResponse.json();
                console.log('Upload result:', uploadResult);
                
                if (uploadResult.success) {
                    imageData = {
                        url: uploadResult.data.url,
                        public_id: uploadResult.data.public_id
                    };
                } else {
                    throw new Error(uploadResult.message || 'Upload ảnh thất bại');
                }
            }

            const voucherData: any = {
                name,
                code: code.toUpperCase(),
                discountValue,
                discountType,
                minPrice,
                maxDiscount
            };

            // Only include image if we have one
            if (imageData) {
                voucherData.image = imageData;
            }

            console.log('Sending voucher data:', voucherData);

            const url = voucherId 
                ? `${API_BASE_URL}/api/voucher/${voucherId}`
                : `${API_BASE_URL}/api/voucher`;
            
            const method = voucherId ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(voucherData)
            });

            const result = await response.json();

            if (result.success) {
                await (window as any).Swal.fire({
                    icon: 'success',
                    title: 'Thành công',
                    text: voucherId ? 'Cập nhật voucher thành công!' : 'Thêm voucher thành công!',
                    timer: 1500,
                    showConfirmButton: false
                });
                
                this.closeModal();
                await this.loadVouchers();
                this.render();
                this.bindEvents();
            } else {
                (window as any).Swal.fire({
                    icon: 'error',
                    title: 'Lỗi',
                    text: result.message || 'Có lỗi xảy ra'
                });
            }
        } catch (error) {
            console.error('Error saving voucher:', error);
            (window as any).Swal.fire({
                icon: 'error',
                title: 'Lỗi',
                text: 'Không thể lưu voucher'
            });
        }
    }

    private async editVoucher(id: string): Promise<void> {
        const voucher = this.vouchers.find(v => v._id === id);
        if (voucher) {
            this.openModal(voucher);
        }
    }

    private async deleteVoucher(id: string): Promise<void> {
        const voucher = this.vouchers.find(v => v._id === id);
        if (!voucher) return;

        const result = await (window as any).Swal.fire({
            icon: 'warning',
            title: 'Xóa voucher',
            html: `Bạn có chắc muốn xóa voucher <strong>"${voucher.name}"</strong>?<br><small class="text-red-600">Hành động này không thể hoàn tác!</small>`,
            showCancelButton: true,
            confirmButtonText: 'Xóa',
            cancelButtonText: 'Hủy',
            confirmButtonColor: '#dc2626'
        });

        if (!result.isConfirmed) return;

        try {
            (window as any).Swal.fire({
                title: 'Đang xóa...',
                didOpen: () => {
                    (window as any).Swal.showLoading();
                }
            });

            const response = await fetch(`${API_BASE_URL}/api/voucher/${id}`, {
                method: 'DELETE'
            });

            const result = await response.json();

            if (result.success) {
                await (window as any).Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'success',
                    title: 'Đã xóa voucher',
                    showConfirmButton: false,
                    timer: 2000
                });
                
                await this.loadVouchers();
                this.render();
                this.bindEvents();
            } else {
                (window as any).Swal.fire({
                    icon: 'error',
                    title: 'Lỗi',
                    text: result.message || 'Không thể xóa voucher'
                });
            }
        } catch (error) {
            console.error('Error deleting voucher:', error);
            (window as any).Swal.fire({
                icon: 'error',
                title: 'Lỗi',
                text: 'Không thể xóa voucher'
            });
        }
    }
}
