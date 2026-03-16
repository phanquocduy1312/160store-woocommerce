import { AdminDashboardView } from "../../views/admin/AdminDashboardView.js";
import { AdminBaseView } from "../../views/admin/AdminBaseView.js";
import { DashboardModel } from "../../models/DashboardModel.js";

export class AdminDashboardController {
    private view: AdminDashboardView;
    private baseLayout: AdminBaseView;
    private model: DashboardModel;

    constructor() {
        this.view = new AdminDashboardView();
        this.baseLayout = new AdminBaseView();
        this.model = new DashboardModel();
    }

    async init(): Promise<void> {
        this.baseLayout.bindEvents(); // Bind layout events
        await this.fetchDashboardData();
    }

    async fetchDashboardData(): Promise<void> {
        try {
            const result = await this.model.getDashboardStats();

            // Store data if needed, or just pass to view
            const content = this.view.render(result.success ? result.data : null);

            // Re-render layout with updated content
            const app = document.getElementById('app');
            if (app) {
                app.innerHTML = this.baseLayout.render(content, 'dashboard');
                this.baseLayout.bindEvents(); // Re-bind layout events after replacement

                // Initialize Chart after DOM is ready
                if (result.success && result.data) {
                    this.view.renderChart(result.data.revenueChart, result.data.categoryChart);

                    this.view.bindChartFilterEvent(async (period) => {
                        const chartRes = await this.model.getRevenueChartData(period as any);
                        if (chartRes.success && chartRes.data) {
                            this.view.updateRevenueChart(chartRes.data.datasets[0].data, chartRes.data.labels);
                        }
                    });
                }
            }

        } catch (error) {
            console.error("Failed to load dashboard data:", error);
            // Optionally render error state
        }
    }

    render(): string {
        // Initial render might be empty or loading state, real render happens after fetch
        // But app.ts calls render() synchronously first.
        // So we return a loading shell or wait for init().
        // Better: Render static layout first, then init updates it.
        return this.baseLayout.render(this.view.render(null), 'dashboard');
    }
}
