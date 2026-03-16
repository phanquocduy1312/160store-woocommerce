import { HomeController } from "./controllers/HomeController.js";
import { ProductDetailController } from "./controllers/ProductDetailController.js";
import { ProductListController } from "./controllers/ProductListController.js";
import { CartController } from "./controllers/CartController.js";

import { LoginController } from "./controllers/LoginController.js";

const app = async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const view = urlParams.get('view');
    const id = urlParams.get('id');
    if (view === 'login') {
        const controller = new LoginController();
        await controller.init();
    } else if (view === 'detail' || (window.location.pathname.includes('chitiet.html')) || (window.location.pathname.includes('product-detail'))) {
        const controller = new ProductDetailController();
        await controller.init();
    } else if (view === 'products' || window.location.pathname.includes('products.html')) {
        const controller = new ProductListController();
        await controller.init();
    } else if (view === 'cart' || window.location.pathname.includes('cart.html')) {
        const controller = new CartController();
        controller.init();
    } else if (view === 'profile' || view === 'order-history' || window.location.pathname.includes('profile.html')) {
        const { ProfileController } = await import("./controllers/ProfileController.js");
        const controller = new ProfileController();
        await controller.init();
    } else if (view && view.startsWith('admin_')) {

        // 1. Admin Login
        if (view === 'admin_login') {
            const { AdminLoginController } = await import("./controllers/admin/AdminLoginController.js");
            const controller = new AdminLoginController();
            controller.init();
            const appElement = document.getElementById('app');
            if (appElement) appElement.innerHTML = controller.render();
            controller.init();
            return;
        }


        const token = localStorage.getItem('adminToken'); 
        if (!token) {
            window.location.href = '?view=admin_login';
            return;
        }

        // 3. Protected Admin Routes
        if (view === 'admin_dashboard') {
            const { AdminDashboardController } = await import("./controllers/admin/AdminDashboardController.js");
            const controller = new AdminDashboardController();
            const content = controller.render();
            const appElement = document.getElementById('app');
            if (appElement) {
                appElement.innerHTML = content;
                controller.init();
            }
        } else if (view === 'admin_products') {
            const { AdminProductController } = await import("./controllers/admin/AdminProductController.js");
            const controller = new AdminProductController();
            // Init first to fetch data
            await controller.init();
            const content = controller.render();
            const appElement = document.getElementById('app');
            if (appElement) {
                appElement.innerHTML = content;
                controller.bindEvents();
            }
        } else if (view === 'admin_orders') {
            const { AdminOrderController } = await import("./controllers/admin/AdminOrderController.js");
            const controller = new AdminOrderController();
            await controller.init();
            const content = controller.render();
            const appElement = document.getElementById('app');
            if (appElement) {
                appElement.innerHTML = content;
                controller.bindEvents();
            }
        } else if (view === 'admin_categories') {
            const { AdminCategoryController } = await import("./controllers/admin/AdminCategoryController.js");
            const controller = new AdminCategoryController();
            await controller.init();
            const content = controller.render();
            const appElement = document.getElementById('app');
            if (appElement) {
                appElement.innerHTML = content;
                controller.bindEvents();
            }
        } else if (view === 'admin_reviews') {
            const { AdminReviewController } = await import("./controllers/admin/AdminReviewController.js");
            const controller = new AdminReviewController();
            await controller.init();
        } else if (view === 'admin_users') {
            const { AdminUserController } = await import("./controllers/admin/AdminUserController.js");
            const controller = new AdminUserController();
            await controller.init();
        } else if (view === 'admin_vouchers') {
            const { AdminVoucherController } = await import("./controllers/admin/AdminVoucherController.js");
            const controller = new AdminVoucherController();
            await controller.init();
        } else {
            window.location.href = '?view=admin_dashboard';
        }

    } else if (view === 'lookup') {
        const { OrderLookupController } = await import("./controllers/OrderLookupController.js");
        const controller = new OrderLookupController();
        controller.init();
    } else if (view === 'order-success') {
        const { OrderSuccessView } = await import("./views/OrderSuccessView.js");
        const viewInstance = new OrderSuccessView();
        const appElement = document.getElementById('app');
        if (appElement) {
            appElement.innerHTML = viewInstance.render();
            viewInstance.bindEvents();
        }
    } else {
        const controller = new HomeController();
        await controller.init();
    }
};

app();
