import { AdminCategoryView } from "../../views/admin/AdminCategoryView.js";
import { AdminBaseView } from "../../views/admin/AdminBaseView.js";
import { CategoryModel, Category } from "../../models/CategoryModel.js";

export class AdminCategoryController {
    private view: AdminCategoryView;
    private baseLayout: AdminBaseView;
    private model: CategoryModel;
    private categories: Category[] = [];

    constructor() {
        this.view = new AdminCategoryView();
        this.baseLayout = new AdminBaseView();
        this.model = new CategoryModel();
    }

    async init(page: number = 1): Promise<void> {
        await this.model.fetchAllCategories(); // Load all for dropdowns first
        await this.model.initialize(page);      // Then load paginated data for table
        this.categories = this.model.getCategories();
        this.bindEvents();
    }

    render(): string {
        const content = this.view.renderList(this.categories, this.model.getPagination());
        return this.baseLayout.render(content, 'categories');
    }

    bindEvents(): void {
        this.baseLayout.bindEvents();
        this.bindContentEvents();
    }

    bindContentEvents(): void {
        // Pagination Events
        document.querySelectorAll('.cat-pagination-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const target = e.currentTarget as HTMLElement;
                const page = parseInt(target.dataset.page || '1');
                if (!target.hasAttribute('disabled')) {
                    await this.init(page);
                    this.refreshContent();
                }
            });
        });

        // Expand/Collapse Toggle Buttons
        document.querySelectorAll('.category-toggle').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const target = e.currentTarget as HTMLElement;
                const categoryId = target.dataset.categoryId;
                const icon = target.querySelector('i');
                const childrenContainer = document.querySelector(`.category-children[data-parent-id="${categoryId}"]`);
                
                if (childrenContainer && icon) {
                    const isExpanded = !childrenContainer.classList.contains('hidden');
                    if (isExpanded) {
                        childrenContainer.classList.add('hidden');
                        icon.style.transform = 'rotate(0deg)';
                    } else {
                        childrenContainer.classList.remove('hidden');
                        icon.style.transform = 'rotate(90deg)';
                    }
                }
            });
        });

        // Expand All Button
        const expandAllBtn = document.getElementById('expandAllBtn');
        if (expandAllBtn) {
            expandAllBtn.addEventListener('click', () => {
                document.querySelectorAll('.category-children').forEach(container => {
                    container.classList.remove('hidden');
                });
                document.querySelectorAll('.category-toggle i').forEach(icon => {
                    (icon as HTMLElement).style.transform = 'rotate(90deg)';
                });
            });
        }

        // Collapse All Button
        const collapseAllBtn = document.getElementById('collapseAllBtn');
        if (collapseAllBtn) {
            collapseAllBtn.addEventListener('click', () => {
                document.querySelectorAll('.category-children').forEach(container => {
                    container.classList.add('hidden');
                });
                document.querySelectorAll('.category-toggle i').forEach(icon => {
                    (icon as HTMLElement).style.transform = 'rotate(0deg)';
                });
            });
        }

        // Search Functionality
        const searchInput = document.getElementById('categorySearch') as HTMLInputElement;
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                const searchTerm = (e.target as HTMLInputElement).value.toLowerCase().trim();
                const allRows = document.querySelectorAll('.category-row');
                
                if (!searchTerm) {
                    // Show all rows when search is empty
                    allRows.forEach(row => {
                        (row as HTMLElement).style.display = '';
                    });
                    // Also show all children containers
                    document.querySelectorAll('.category-children').forEach(container => {
                        (container as HTMLElement).style.display = '';
                    });
                    return;
                }

                // Filter rows based on search term
                allRows.forEach(row => {
                    const categoryName = row.querySelector('span.text-sm')?.textContent?.toLowerCase() || '';
                    const slugDiv = row.querySelector('.text-xs.text-gray-400');
                    const categorySlug = slugDiv?.textContent?.toLowerCase() || '';
                    
                    const matches = categoryName.includes(searchTerm) || categorySlug.includes(searchTerm);
                    
                    if (matches) {
                        (row as HTMLElement).style.display = '';
                        // If a child matches, show its parent container
                        const parentContainer = row.closest('.category-children');
                        if (parentContainer) {
                            (parentContainer as HTMLElement).style.display = '';
                            (parentContainer as HTMLElement).classList.remove('hidden');
                            // Also rotate the parent's toggle icon
                            const parentId = parentContainer.getAttribute('data-parent-id');
                            const toggleIcon = document.querySelector(`.category-toggle[data-category-id="${parentId}"] i`);
                            if (toggleIcon) {
                                (toggleIcon as HTMLElement).style.transform = 'rotate(90deg)';
                            }
                        }
                    } else {
                        (row as HTMLElement).style.display = 'none';
                    }
                });

                // Hide empty children containers
                document.querySelectorAll('.category-children').forEach(container => {
                    const visibleChildren = Array.from(container.querySelectorAll('.category-row')).filter(
                        row => (row as HTMLElement).style.display !== 'none'
                    );
                    if (visibleChildren.length === 0) {
                        (container as HTMLElement).style.display = 'none';
                    }
                });
            });
        }

        // 1. Add Category Button
        const btnAdd = document.getElementById('btnAddCategory');
        if (btnAdd) {
            btnAdd.addEventListener('click', () => {
                this.openModal();
            });
        }

        // 1.5. Add Child Category Buttons
        document.querySelectorAll('.add-child-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const target = e.currentTarget as HTMLElement;
                const parentId = target.dataset.parentId;
                const parentName = target.dataset.parentName;
                this.openModal(undefined, parentId, parentName);
            });
        });

        // 1.6. Edit Category Buttons
        document.querySelectorAll('.edit-category-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const target = e.currentTarget as HTMLElement;
                const id = target.dataset.id;
                (window as any).editCategory(id);
            });
        });

        // 1.7. Delete Category Buttons
        document.querySelectorAll('.delete-category-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const target = e.currentTarget as HTMLElement;
                const id = target.dataset.id;
                (window as any).deleteCategory(id);
            });
        });

        // 2. Modal interactions
        const close = () => this.toggleModal(false);
        document.getElementById('closeCatBtn')?.addEventListener('click', close);
        document.getElementById('closeCatOverlay')?.addEventListener('click', close);
        document.getElementById('cancelCatBtn')?.addEventListener('click', close);

        // 3. Form Submit
        const form = document.getElementById('categoryForm') as HTMLFormElement;
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                const saveBtn = document.getElementById('saveCatBtn') as HTMLButtonElement;
                const originalText = saveBtn.innerText;
                saveBtn.innerText = 'Đang lưu...';
                saveBtn.disabled = true;

                const formData = new FormData(form);
                const id = formData.get('id') as string;

                // Debug: Log info 
                console.log("Submitting category:", id, ...(formData as any));

                let result: { success: boolean; message?: string } = { success: false, message: '' };
                if (id) {
                    result = await this.model.updateCategory(id, formData);
                } else {
                    result = await this.model.addCategory(formData);
                }

                if (result.success) {
                    (window as any).Swal.fire({
                        icon: 'success',
                        title: 'Thành công',
                        text: id ? 'Cập nhật danh mục thành công' : 'Thêm danh mục thành công',
                        timer: 1500,
                        showConfirmButton: false,
                        position: 'top-end',
                        toast: true
                    });
                    this.toggleModal(false);
                    // Refresh current page if edit, or go to page 1 if add (?)
                    const targetPage = id ? this.model.getPagination().currentPage : 1;
                    await this.init(targetPage);
                    this.refreshContent();
                } else {
                    (window as any).Swal.fire({
                        icon: 'error',
                        title: 'Lỗi',
                        text: result.message || 'Có lỗi xảy ra, vui lòng thử lại.',
                    });
                }

                saveBtn.innerText = originalText;
                saveBtn.disabled = false;
            });
        }

        // 4. Global Edit/Delete logic...
        // Note: We don't need to re-assign window functions every time bindContentEvents is called, 
        // strictly speaking, but it's harmless.

        (window as any).editCategory = (id: string) => {
            const findRecursive = (cats: Category[]): Category | undefined => {
                for (const c of cats) {
                    if (String(c.id) === String(id)) return c;
                    if (c.children && c.children.length > 0) {
                        const found = findRecursive(c.children);
                        if (found) return found;
                    }
                }
                return undefined;
            };

            const cat = findRecursive(this.categories);

            if (cat) {
                this.openModal(cat);
            } else {
                console.error("Category not found for edit:", id);
                // Try to fetch from API if not found in local tree (robustness)
                // But for now, just log.
            }
        };

        (window as any).deleteCategory = (id: string) => {
            (window as any).Swal.fire({
                title: 'Xóa danh mục?',
                text: "Bạn có chắc chắn muốn xóa danh mục này?",
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#d33',
                confirmButtonText: 'Xóa',
                cancelButtonText: 'Hủy'
            }).then(async (result: any) => {
                if (result.isConfirmed) {
                    const success = await this.model.deleteCategory(id);
                    if (success) {
                        (window as any).Swal.fire('Đã xóa!', '', 'success');
                        await this.init(this.model.getPagination().currentPage);
                        this.refreshContent();
                    } else {
                        (window as any).Swal.fire('Lỗi!', 'Không thể xóa danh mục.', 'error');
                    }
                }
            });
        };
    }

    // ... helpers ...

    private refreshContent(): void {
        const content = this.view.renderList(this.categories, this.model.getPagination());
        const mainContent = document.getElementById('main-content');
        if (mainContent) {
            mainContent.innerHTML = content;
            this.bindContentEvents();
        } else {
            const app = document.getElementById('app');
            if (app) {
                app.innerHTML = this.baseLayout.render(content, 'categories');
                this.bindEvents();
            }
        }
    }

    private toggleModal(show: boolean): void {
        const modal = document.getElementById('categoryModal');
        if (modal) {
            if (show) {
                modal.classList.remove('hidden');
            } else {
                modal.classList.add('hidden');
            }
        }
    }

    private openModal(cat?: Category, presetParentId?: string, presetParentName?: string): void {
        const title = document.getElementById('catModalTitle');
        const form = document.getElementById('categoryForm') as HTMLFormElement;
        if (form) form.reset();

        // Populate Parent Select from ALL categories (Full Tree Flattened)
        const parentSelect = document.getElementById('catParentId') as HTMLSelectElement;
        if (parentSelect) {
            const allCats = this.model.getAllCategoriesFlat();
            parentSelect.innerHTML = '<option value="">-- Danh mục gốc --</option>' +
                allCats.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
            parentSelect.disabled = false; // Reset disabled state
        }

        if (cat) {
            // Edit mode
            if (title) title.innerText = 'Cập nhật Danh mục';
            (document.getElementById('catId') as HTMLInputElement).value = cat.id;
            (document.getElementById('catName') as HTMLInputElement).value = cat.name;

            const preview = document.getElementById('catImagePreview') as HTMLImageElement;
            const placeholder = document.getElementById('catImagePlaceholder');
            if (cat.image) {
                preview.src = cat.image;
                preview.classList.remove('hidden');
                if (placeholder) placeholder.classList.add('hidden');
            } else {
                preview.src = '';
                preview.classList.add('hidden');
                if (placeholder) placeholder.classList.remove('hidden');
            }

            if (parentSelect) parentSelect.value = cat.parentId || '';
        } else {
            // Add mode
            if (presetParentId && presetParentName) {
                // Adding child category
                if (title) title.innerText = `Thêm danh mục con cho "${presetParentName}"`;
                if (parentSelect) {
                    parentSelect.value = presetParentId;
                    parentSelect.disabled = true; // Lock parent selection
                }
            } else {
                // Adding root category
                if (title) title.innerText = 'Thêm Danh mục Mới';
            }
            
            (document.getElementById('catId') as HTMLInputElement).value = '';

            // Reset preview
            const preview = document.getElementById('catImagePreview') as HTMLImageElement;
            const placeholder = document.getElementById('catImagePlaceholder');
            preview.src = '';
            preview.classList.add('hidden');
            if (placeholder) placeholder.classList.remove('hidden');
        }

        // Handle file input change for preview
        const fileInput = document.getElementById('catImageInput') as HTMLInputElement;
        if (fileInput) {
            fileInput.onchange = (e) => {
                const file = (e.target as HTMLInputElement).files?.[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        const preview = document.getElementById('catImagePreview') as HTMLImageElement;
                        const placeholder = document.getElementById('catImagePlaceholder');
                        if (preview) {
                            preview.src = e.target?.result as string;
                            preview.classList.remove('hidden');
                        }
                        if (placeholder) placeholder.classList.add('hidden');
                    };
                    reader.readAsDataURL(file);
                }
            };
        }

        this.toggleModal(true);
    }


}
