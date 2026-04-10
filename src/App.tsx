import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import MainLayout from './components/layout/MainLayout';
import Dashboard from './pages/Dashboard';

// System Management Pages
import DictionaryPage from './pages/system/DictionaryPage';
import ProductPage from './pages/system/ProductPage';
import RolePage from './pages/system/RolePage';
import OrganizationPage from './pages/system/OrganizationPage';
import UserPage from './pages/system/UserPage';

// Customer Management Pages (renamed from University)
import CustomerPoolPage from './pages/customer/CustomerPoolPage';
import CustomerInfoPage from './pages/customer/CustomerInfoPage';
import CustomerFollowupPage from './pages/customer/CustomerFollowupPage';

// Demand Management Pages
import DemandListPage from './pages/demand/DemandListPage';
import PresalesSupportPage from './pages/demand/PresalesSupportPage';

// Project Management Pages
import ProjectListPage from './pages/project/ProjectListPage';
import RenewalProjectPage from './pages/project/RenewalProjectPage';
import ProjectDemandPage from './pages/project/ProjectDemandPage';

// Channel Management Pages
import ChannelPartnerPage from './pages/channel/ChannelPartnerPage';
import ChannelLeadPage from './pages/channel/ChannelLeadPage';
import ChannelAgreementPage from './pages/channel/ChannelAgreementPage';
import ChannelCollaborationPage from './pages/channel/ChannelCollaborationPage';
import ChannelSettlementPage from './pages/channel/ChannelSettlementPage';
import ChannelTrainingPage from './pages/channel/ChannelTrainingPage';
import ChannelAssessmentPage from './pages/channel/ChannelAssessmentPage';
import ChannelExitAuditPage from './pages/channel/ChannelExitAuditPage';

// Operation Management Pages - 使用客户管理目录下的正确页面
import CustomerListPage from './pages/customer/CustomerListPage';
import MonthlyReportPage from './pages/customer/MonthlyReportPage';
import VisitPlanPage from './pages/customer/VisitPlanPage';
import VisitRecordPage from './pages/operation/OperationVisitRecordPage';

// Statistics Pages
import ProcessStatisticsPage from './pages/statistics/ProcessStatisticsPage';
import ProjectStatisticsPage from './pages/statistics/ProjectStatisticsPage';
import CustomerStatisticsPage from './pages/statistics/CustomerStatisticsPage';
import ChannelStatisticsPage from './pages/statistics/ChannelStatisticsPage';
import PerformanceStatisticsPage from './pages/statistics/PerformanceStatisticsPage';

import './App.css';

function App() {
  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: '#1890ff',
        },
        components: {
          Layout: {
            headerBg: '#ffffff',
            bodyBg: '#f0f2f5',
          },
        },
      }}
    >
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="dashboard" element={<Dashboard />} />

            {/* System Management */}
            <Route path="system">
              <Route path="dictionary" element={<DictionaryPage />} />
              <Route path="product" element={<ProductPage />} />
              <Route path="role" element={<RolePage />} />
              <Route path="organization" element={<OrganizationPage />} />
              <Route path="user" element={<UserPage />} />
              <Route path="university-pool" element={<CustomerPoolPage />} />
            </Route>

            {/* Customer Management (renamed from University) */}
            <Route path="customer">
              <Route path="pool" element={<CustomerPoolPage />} />
              <Route path="info" element={<CustomerInfoPage />} />
              <Route path="followup" element={<CustomerFollowupPage />} />
            </Route>

            {/* Demand Management - 我的需求 */}
            <Route path="demand">
              <Route path="list" element={<DemandListPage />} />
              <Route path="presales" element={<PresalesSupportPage />} />
            </Route>

            {/* Project Management */}
            <Route path="project">
              <Route path="list" element={<ProjectListPage />} />
              <Route path="renewal" element={<RenewalProjectPage />} />
            </Route>

            {/* Channel Management */}
            <Route path="channel">
              <Route path="partner" element={<ChannelPartnerPage />} />
              <Route path="lead" element={<ChannelLeadPage />} />
              <Route path="agreement" element={<ChannelAgreementPage />} />
              <Route path="collaboration" element={<ChannelCollaborationPage />} />
              <Route path="settlement" element={<ChannelSettlementPage />} />
              <Route path="training" element={<ChannelTrainingPage />} />
              <Route path="assessment" element={<ChannelAssessmentPage />} />
              <Route path="exit-audit" element={<ChannelExitAuditPage />} />
            </Route>

            {/* Operation Management - 客户列表/月报计划/拜访计划 */}
            <Route path="operation">
              <Route path="customer-list" element={<CustomerListPage />} />
              <Route path="monthly-report" element={<MonthlyReportPage />} />
              <Route path="visit-plan" element={<VisitPlanPage />} />
              <Route path="visit-record" element={<VisitRecordPage />} />
              <Route path="project-demand" element={<ProjectDemandPage />} />
            </Route>

            {/* Statistics */}
            <Route path="statistics">
              <Route path="process" element={<ProcessStatisticsPage />} />
              <Route path="project" element={<ProjectStatisticsPage />} />
              <Route path="customer" element={<CustomerStatisticsPage />} />
              <Route path="channel" element={<ChannelStatisticsPage />} />
              <Route path="performance" element={<PerformanceStatisticsPage />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </ConfigProvider>
  );
}

export default App;
