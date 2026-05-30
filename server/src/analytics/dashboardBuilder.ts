/**
 * Custom Dashboard Builder
 * Enterprise-grade dashboard configuration and rendering
 */

interface DashboardWidget {
  id: string;
  type: 'line' | 'bar' | 'pie' | 'gauge' | 'table' | 'stat' | 'heatmap';
  title: string;
  position: { x: number; y: number; w: number; h: number };
  config: any;
  dataSource: string;
  refreshInterval?: number;
}

interface Dashboard {
  id: string;
  name: string;
  description?: string;
  tenantId: string;
  userId?: string;
  isPublic: boolean;
  widgets: DashboardWidget[];
  createdAt: Date;
  updatedAt: Date;
}

interface WidgetData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor?: string[];
    borderColor?: string[];
  }[];
}

class DashboardBuilder {
  private dashboards: Map<string, Dashboard> = new Map();

  /**
   * Create dashboard
   */
  createDashboard(dashboard: Omit<Dashboard, 'id' | 'createdAt' | 'updatedAt'>): string {
    const id = this.generateId();
    const newDashboard: Dashboard = {
      ...dashboard,
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.dashboards.set(id, newDashboard);
    return id;
  }

  /**
   * Get dashboard
   */
  getDashboard(id: string): Dashboard | null {
    return this.dashboards.get(id) || null;
  }

  /**
   * Update dashboard
   */
  updateDashboard(id: string, updates: Partial<Omit<Dashboard, 'id' | 'createdAt'>>): boolean {
    const dashboard = this.dashboards.get(id);
    if (!dashboard) return false;

    const updatedDashboard = {
      ...dashboard,
      ...updates,
      updatedAt: new Date()
    };

    this.dashboards.set(id, updatedDashboard);
    return true;
  }

  /**
   * Delete dashboard
   */
  deleteDashboard(id: string): boolean {
    return this.dashboards.delete(id);
  }

  /**
   * List dashboards
   */
  listDashboards(filters?: {
    tenantId?: string;
    userId?: string;
    isPublic?: boolean;
  }): Dashboard[] {
    const dashboards = Array.from(this.dashboards.values());

    return dashboards.filter(dashboard => {
      if (filters?.tenantId && dashboard.tenantId !== filters.tenantId) return false;
      if (filters?.userId && dashboard.userId !== filters.userId) return false;
      if (filters?.isPublic !== undefined && dashboard.isPublic !== filters.isPublic) return false;
      return true;
    });
  }

  /**
   * Add widget to dashboard
   */
  addWidget(dashboardId: string, widget: Omit<DashboardWidget, 'id'>): boolean {
    const dashboard = this.dashboards.get(dashboardId);
    if (!dashboard) return false;

    const newWidget: DashboardWidget = {
      ...widget,
      id: this.generateId()
    };

    dashboard.widgets.push(newWidget);
    dashboard.updatedAt = new Date();

    return true;
  }

  /**
   * Update widget
   */
  updateWidget(dashboardId: string, widgetId: string, updates: Partial<DashboardWidget>): boolean {
    const dashboard = this.dashboards.get(dashboardId);
    if (!dashboard) return false;

    const widgetIndex = dashboard.widgets.findIndex(w => w.id === widgetId);
    if (widgetIndex === -1) return false;

    dashboard.widgets[widgetIndex] = {
      ...dashboard.widgets[widgetIndex],
      ...updates
    };
    dashboard.updatedAt = new Date();

    return true;
  }

  /**
   * Remove widget from dashboard
   */
  removeWidget(dashboardId: string, widgetId: string): boolean {
    const dashboard = this.dashboards.get(dashboardId);
    if (!dashboard) return false;

    const widgetIndex = dashboard.widgets.findIndex(w => w.id === widgetId);
    if (widgetIndex === -1) return false;

    dashboard.widgets.splice(widgetIndex, 1);
    dashboard.updatedAt = new Date();

    return true;
  }

  /**
   * Get widget data
   */
  async getWidgetData(widget: DashboardWidget): Promise<WidgetData> {
    // This would typically fetch data from the appropriate data source
    // For now, return mock data
    switch (widget.type) {
      case 'line':
        return this.getLineChartData(widget);
      case 'bar':
        return this.getBarChartData(widget);
      case 'pie':
        return this.getPieChartData(widget);
      case 'gauge':
        return this.getGaugeData(widget);
      case 'table':
        return this.getTableData(widget);
      case 'stat':
        return this.getStatData(widget);
      case 'heatmap':
        return this.getHeatmapData(widget);
      default:
        return { labels: [], datasets: [] };
    }
  }

  /**
   * Get line chart data
   */
  private async getLineChartData(widget: DashboardWidget): Promise<WidgetData> {
    // Mock data - in production, fetch from actual data source
    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const data = [65, 59, 80, 81, 56, 55, 40];

    return {
      labels,
      datasets: [{
        label: widget.title,
        data,
        borderColor: '#667eea',
        backgroundColor: 'rgba(102, 126, 234, 0.1)'
      }]
    };
  }

  /**
   * Get bar chart data
   */
  private async getBarChartData(widget: DashboardWidget): Promise<WidgetData> {
    const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const data = [12, 19, 3, 5, 2, 3];

    return {
      labels,
      datasets: [{
        label: widget.title,
        data,
        backgroundColor: [
          '#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#00f2fe'
        ]
      }]
    };
  }

  /**
   * Get pie chart data
   */
  private async getPieChartData(widget: DashboardWidget): Promise<WidgetData> {
    const labels = ['Desktop', 'Mobile', 'Tablet', 'Other'];
    const data = [300, 50, 100, 20];

    return {
      labels,
      datasets: [{
        label: widget.title,
        data,
        backgroundColor: ['#667eea', '#764ba2', '#f093fb', '#f5576c']
      }]
    };
  }

  /**
   * Get gauge data
   */
  private async getGaugeData(widget: DashboardWidget): Promise<WidgetData> {
    const value = widget.config.value || 75;
    const max = widget.config.max || 100;

    return {
      labels: ['Value'],
      datasets: [{
        label: widget.title,
        data: [value],
        backgroundColor: ['#667eea']
      }]
    };
  }

  /**
   * Get table data
   */
  private async getTableData(widget: DashboardWidget): Promise<WidgetData> {
    // Table data is typically returned as a separate structure
    return {
      labels: [],
      datasets: []
    };
  }

  /**
   * Get stat data
   */
  private async getStatData(widget: DashboardWidget): Promise<WidgetData> {
    const value = widget.config.value || 1234;

    return {
      labels: ['Value'],
      datasets: [{
        label: widget.title,
        data: [value]
      }]
    };
  }

  /**
   * Get heatmap data
   */
  private async getHeatmapData(widget: DashboardWidget): Promise<WidgetData> {
    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const hours = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'];
    
    // Generate mock heatmap data
    const data = labels.map(() => 
      hours.map(() => Math.floor(Math.random() * 100))
    );

    return {
      labels: hours,
      datasets: labels.map((label, i) => ({
        label,
        data: data[i]
      }))
    };
  }

  /**
   * Duplicate dashboard
   */
  duplicateDashboard(dashboardId: string, newName: string): string | null {
    const dashboard = this.dashboards.get(dashboardId);
    if (!dashboard) return null;

    const newDashboard: Dashboard = {
      ...dashboard,
      id: this.generateId(),
      name: newName,
      widgets: dashboard.widgets.map(w => ({
        ...w,
        id: this.generateId()
      })),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.dashboards.set(newDashboard.id, newDashboard);
    return newDashboard.id;
  }

  /**
   * Export dashboard configuration
   */
  exportDashboard(dashboardId: string): string | null {
    const dashboard = this.dashboards.get(dashboardId);
    if (!dashboard) return null;

    return JSON.stringify(dashboard, null, 2);
  }

  /**
   * Import dashboard configuration
   */
  importDashboard(config: string): string | null {
    try {
      const dashboard = JSON.parse(config) as Dashboard;
      const newId = this.createDashboard({
        ...dashboard,
        id: undefined as any,
        createdAt: undefined as any,
        updatedAt: undefined as any
      });
      return newId;
    } catch (error) {
      console.error('Failed to import dashboard:', error);
      return null;
    }
  }

  /**
   * Get dashboard template
   */
  getTemplate(templateName: string): Dashboard | null {
    const templates: Record<string, Dashboard> = {
      'traffic-overview': {
        id: 'template-traffic-overview',
        name: 'Traffic Overview',
        description: 'Overview of network traffic statistics',
        tenantId: 'template',
        isPublic: true,
        widgets: [
          {
            id: 'widget-1',
            type: 'stat',
            title: 'Total Requests',
            position: { x: 0, y: 0, w: 4, h: 2 },
            config: { value: 12345 },
            dataSource: 'requests'
          },
          {
            id: 'widget-2',
            type: 'stat',
            title: 'Active Users',
            position: { x: 4, y: 0, w: 4, h: 2 },
            config: { value: 234 },
            dataSource: 'users'
          },
          {
            id: 'widget-3',
            type: 'line',
            title: 'Traffic Trend',
            position: { x: 0, y: 2, w: 8, h: 4 },
            config: {},
            dataSource: 'traffic'
          }
        ],
        createdAt: new Date(),
        updatedAt: new Date()
      },
      'security-dashboard': {
        id: 'template-security-dashboard',
        name: 'Security Dashboard',
        description: 'Security monitoring and alerts',
        tenantId: 'template',
        isPublic: true,
        widgets: [
          {
            id: 'widget-1',
            type: 'stat',
            title: 'Blocked IPs',
            position: { x: 0, y: 0, w: 4, h: 2 },
            config: { value: 12 },
            dataSource: 'security'
          },
          {
            id: 'widget-2',
            type: 'stat',
            title: 'Security Alerts',
            position: { x: 4, y: 0, w: 4, h: 2 },
            config: { value: 5 },
            dataSource: 'alerts'
          },
          {
            id: 'widget-3',
            type: 'bar',
            title: 'Attack Types',
            position: { x: 0, y: 2, w: 8, h: 4 },
            config: {},
            dataSource: 'attacks'
          }
        ],
        createdAt: new Date(),
        updatedAt: new Date()
      }
    };

    return templates[templateName] || null;
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `dashboard-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Clear all dashboards
   */
  clearDashboards(): void {
    this.dashboards.clear();
  }

  /**
   * Get statistics
   */
  getStatistics(): {
    totalDashboards: number;
    totalWidgets: number;
    publicDashboards: number;
  } {
    const dashboards = Array.from(this.dashboards.values());
    const totalWidgets = dashboards.reduce((sum, d) => sum + d.widgets.length, 0);
    const publicDashboards = dashboards.filter(d => d.isPublic).length;

    return {
      totalDashboards: dashboards.length,
      totalWidgets,
      publicDashboards
    };
  }
}

// Singleton instance
let dashboardBuilderInstance: DashboardBuilder | null = null;

/**
 * Get dashboard builder instance
 */
export function getDashboardBuilder(): DashboardBuilder {
  if (!dashboardBuilderInstance) {
    dashboardBuilderInstance = new DashboardBuilder();
  }
  return dashboardBuilderInstance;
}

/**
 * Reset dashboard builder instance
 */
export function resetDashboardBuilder(): void {
  if (dashboardBuilderInstance) {
    dashboardBuilderInstance.clearDashboards();
    dashboardBuilderInstance = null;
  }
}
