import React, { useState } from 'react';
import { Layout, Menu, Avatar, Dropdown, theme, Drawer, Button } from 'antd';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  DashboardOutlined,
  BankOutlined,
  CustomerServiceOutlined,
  ProjectOutlined,
  BarChartOutlined,
  SettingOutlined,
  TeamOutlined,
  FileTextOutlined,
  LinkOutlined,
  BellOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  LogoutOutlined,
  AppstoreOutlined,
  ToolOutlined,
} from '@ant-design/icons';

const { Header, Sider, Content } = Layout;

const MainLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  const menuItems = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: '工作台',
    },
    {
      key: '/system',
      icon: <SettingOutlined />,
      label: '系统管理',
      children: [
        { key: '/system/dictionary', label: '字典维护' },
        { key: '/system/product', label: '产品管理' },
        { key: '/system/role', label: '角色权限' },
        { key: '/system/organization', label: '组织架构' },
        { key: '/system/user', label: '人员管理' },
        { key: '/system/university-pool', label: '高校公海池' },
      ],
    },
    {
      key: '/customer',
      icon: <BankOutlined />,
      label: '客户管理',
      children: [
        { key: '/customer/info', label: '客户信息' },
        // { key: '/customer/followup', label: '需求跟进' }, // 隐藏
      ],
    },
    {
      key: '/demand',
      icon: <FileTextOutlined />,
      label: '需求管理',
      children: [
        { key: '/demand/list', label: '我的需求' },
        { key: '/demand/presales', label: '售前支持' },
      ],
    },
    {
      key: '/project',
      icon: <ProjectOutlined />,
      label: '项目管理',
      children: [
        { key: '/project/list', label: '项目列表' },
        { key: '/project/renewal', label: '续约渗透' },
      ],
    },
    {
      key: '/operation',
      icon: <ToolOutlined />,
      label: '运营管理',
      children: [
        { key: '/operation/customer-list', label: '客户列表' },
        { key: '/operation/monthly-report', label: '月报计划' },
        { key: '/operation/visit-plan', label: '拜访计划' },
        // { key: '/operation/visit-record', label: '拜访打卡记录' }, // 隐藏
        { key: '/operation/project-demand', label: '项目需求' },
      ],
    },
    {
      key: '/channel',
      icon: <LinkOutlined />,
      label: '渠道管理',
      children: [
        { key: '/channel/lead', label: '渠道线索池' },
        { key: '/channel/partner', label: '渠道&项目管理' },
        { key: '/channel/agreement', label: '合作协议' },
        { key: '/channel/collaboration', label: '协同订单' },
        { key: '/channel/settlement', label: '结算管理（下期）' },
        { key: '/channel/training', label: '培训管理' },
        { key: '/channel/assessment', label: '考核管理' },
        { key: '/channel/exit-audit', label: '退出审核' },
      ],
    },
    {
      key: '/statistics',
      icon: <BarChartOutlined />,
      label: '统计管理',
      children: [
        { key: '/statistics/process', label: '过程行为统计' },
        { key: '/statistics/project', label: '项目数据统计' },
        { key: '/statistics/customer', label: '客户分析' },
        { key: '/statistics/channel', label: '渠道分析' },
        { key: '/statistics/performance', label: '人员绩效' },
      ],
    },
  ];

  const userMenuItems = [
    { key: 'profile', icon: <UserOutlined />, label: '个人中心' },
    { key: 'settings', icon: <SettingOutlined />, label: '设置' },
    { type: 'divider' as const },
    { key: 'logout', icon: <LogoutOutlined />, label: '退出登录' },
  ];

  const handleMenuClick = (key: string) => {
    if (!key.startsWith('/')) return;
    navigate(key);
    setMobileMenuOpen(false);
  };

  const selectedKey = menuItems.reduce((acc, item) => {
    if (location.pathname === item.key) return item.key;
    if (item.children) {
      const child = item.children.find(c => location.pathname === c.key);
      if (child) return child.key;
    }
    return acc;
  }, '/dashboard');

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        breakpoint="lg"
        collapsedWidth={80}
        onBreakpoint={(broken) => {
          if (broken) {
            setCollapsed(true);
          }
        }}
        style={{
          overflow: 'auto',
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          zIndex: 100,
        }}
        className="hidden-mobile"
      >
        <div style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'flex-start',
          padding: collapsed ? 0 : '0 16px',
          color: '#fff',
          fontSize: 18,
          fontWeight: 'bold',
          borderBottom: '1px solid rgba(255,255,255,0.1)'
        }}>
          {collapsed ? 'CRM' : '高校事业部CRM'}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          defaultOpenKeys={['/system', '/customer', '/demand', '/project', '/channel', '/operation', '/statistics']}
          items={menuItems}
          onClick={({ key }) => handleMenuClick(key)}
          style={{ marginTop: 8 }}
        />
      </Sider>

      <Layout style={{ marginLeft: collapsed ? 80 : 200, transition: 'margin-left 0.2s' }} className="layout-with-sider">
        <Header style={{
          padding: '0 24px',
          background: colorBgContainer,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 1px 4px rgba(0,0,0,0.1)',
          position: 'sticky',
          top: 0,
          zIndex: 99,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              className="hidden-mobile"
            />
            <Button
              type="text"
              icon={<MenuUnfoldOutlined />}
              onClick={() => setMobileMenuOpen(true)}
              className="show-mobile"
              style={{ display: 'none' }}
            />
            <span style={{ fontSize: 16, fontWeight: 500 }}>高校事业部CRM系统</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <BellOutlined style={{ fontSize: 18, cursor: 'pointer' }} />
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <Avatar size={32} style={{ backgroundColor: '#1890ff' }}>管</Avatar>
                <span className="hidden-mobile">系统管理员</span>
              </div>
            </Dropdown>
          </div>
        </Header>
        <Content style={{ margin: 16, padding: 24, background: colorBgContainer, borderRadius: borderRadiusLG, minHeight: 'calc(100vh - 112px)', overflow: 'auto' }}>
          <Outlet />
        </Content>
      </Layout>

      <Drawer
        title="菜单"
        placement="left"
        onClose={() => setMobileMenuOpen(false)}
        open={mobileMenuOpen}
        width={280}
        styles={{ body: { padding: 0 } }}
        className="show-mobile"
      >
        <div style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          padding: '0 16px',
          color: '#fff',
          fontSize: 18,
          fontWeight: 'bold',
          background: '#001529'
        }}>
          高校事业部CRM
        </div>
        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          defaultOpenKeys={['/system', '/customer', '/demand', '/project', '/channel', '/operation', '/statistics']}
          items={menuItems}
          onClick={({ key }) => handleMenuClick(key)}
        />
      </Drawer>

      <style>{`
        @media (max-width: 768px) {
          .hidden-mobile {
            display: none !important;
          }
          .show-mobile {
            display: block !important;
          }
          .layout-with-sider {
            margin-left: 0 !important;
          }
        }
        @media (min-width: 769px) {
          .show-mobile {
            display: none !important;
          }
        }
      `}</style>
    </Layout>
  );
};

export default MainLayout;
