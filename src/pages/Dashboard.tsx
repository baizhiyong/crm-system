import React from 'react';
import { Card, Row, Col, Statistic, Table, Tag, Progress, Typography, Space, List, Button } from 'antd';
import {
  UserOutlined,
  ProjectOutlined,
  DollarOutlined,
  RiseOutlined,
  TeamOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  ClockCircleOutlined,
  BarChartOutlined,
  FileTextOutlined,
  CustomerServiceOutlined,
  TrophyOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import PageContainer from '@/components/common/PageContainer';
import { demands, customers, projects, channelPartners } from '@/services/mockData';
import { useMediaQuery } from 'react-responsive';

const { Title, Text } = Typography;

const Dashboard: React.FC = () => {
  const isMobile = useMediaQuery({ query: '(max-width: 768px)' });

  const statistics = {
    totalDemands: demands.length,
    activeDemands: demands.filter(d => !['成功', '关闭', '流失'].includes(d.opportunityStatus)).length,
    totalCustomers: customers.length,
    highValueCustomers: customers.filter(c => c.estimatedRevenue >= 5000000).length,
    totalProjects: projects.length,
    activeProjects: projects.filter(p => p.cooperationStatus === '合作中').length,
    totalRevenue: projects.reduce((sum, p) => sum + p.projectEstimatedRevenue, 0),
    channelPartners: channelPartners.length,
  };

  const recentDemands = demands.slice(0, 5);
  const urgentProjects = projects.filter(p => p.renewalStatus === '有风险' || p.projectProgress === '开发中').slice(0, 5);

  const demandColumns = [
    { title: '高校名称', dataIndex: 'universityName', key: 'universityName' },
    { title: '状态', dataIndex: 'opportunityStatus', key: 'opportunityStatus', render: (status: string) => (
      <Tag color={status === '成功' ? 'green' : status === '有风险' ? 'orange' : 'blue'}>{status}</Tag>
    )},
    { title: '预估收入', dataIndex: 'estimatedRevenue', key: 'estimatedRevenue', render: (val: number) => `${(val / 10000).toFixed(0)}万` },
  ];

  const projectColumns = [
    { title: '客户名称', dataIndex: 'customerName', key: 'customerName' },
    { title: '进展', dataIndex: 'projectProgress', key: 'projectProgress' },
    { title: '状态', dataIndex: 'cooperationStatus', key: 'cooperationStatus', render: (status: string) => (
      <Tag color={status === '合作中' ? 'green' : 'orange'}>{status}</Tag>
    )},
  ];

  // 快捷入口配置
  const quickEntries = [
    {
      key: 'demand',
      title: '我的需求',
      icon: <FileTextOutlined />,
      color: '#1890ff',
      bgGradient: 'linear-gradient(135deg, #e6f7ff 0%, #bae7ff 100%)',
      link: '/demand/list',
      description: '管理商机需求',
    },
    {
      key: 'customer',
      title: '客户信息',
      icon: <TeamOutlined />,
      color: '#722ed1',
      bgGradient: 'linear-gradient(135deg, #f9f0ff 0%, #d3adf7 100%)',
      link: '/customer/info',
      description: '客户信息管理',
    },
    {
      key: 'project',
      title: '项目管理',
      icon: <ProjectOutlined />,
      color: '#fa8c16',
      bgGradient: 'linear-gradient(135deg, #fff7e6 0%, #ffd591 100%)',
      link: '/project/list',
      description: '项目列表管理',
    },
    {
      key: 'channel',
      title: '渠道伙伴',
      icon: <CustomerServiceOutlined />,
      color: '#52c41a',
      bgGradient: 'linear-gradient(135deg, #f6ffed 0%, #b7eb8f 100%)',
      link: '/channel/partner',
      description: '渠道档案管理',
    },
    {
      key: 'presales',
      title: '售前支持',
      icon: <TrophyOutlined />,
      color: '#eb2f96',
      bgGradient: 'linear-gradient(135deg, #fff1f0 0%, #ffccc7 100%)',
      link: '/demand/presales',
      description: '售前申请管理',
    },
    {
      key: 'system',
      title: '系统设置',
      icon: <SettingOutlined />,
      color: '#13c2c2',
      bgGradient: 'linear-gradient(135deg, #e6fffb 0%, #87e8de 100%)',
      link: '/system/dictionary',
      description: '字典与配置',
    },
  ];

  return (
    <PageContainer title="工作台" subtitle="欢迎使用高校事业部CRM系统">
      {/* 快捷入口 - 置顶展示 */}
      <Card
        size="small"
        title={
          <Space>
            <BarChartOutlined style={{ color: '#1890ff' }} />
            <span style={{ fontWeight: 600 }}>快捷入口</span>
          </Space>
        }
        style={{
          marginBottom: 16,
          borderRadius: 12,
          border: 'none',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        }}
        styles={{ body: { padding: isMobile ? 12 : 16 } }}
      >
        <Row gutter={[12, 12]}>
          {quickEntries.map((entry) => (
            <Col xs={12} sm={8} md={4} key={entry.key}>
              <Link to={entry.link} style={{ textDecoration: 'none' }}>
                <Card
                  hoverable
                  size="small"
                  style={{
                    borderRadius: 12,
                    border: 'none',
                    background: entry.bgGradient,
                    textAlign: 'center',
                    transition: 'all 0.3s ease',
                    minHeight: isMobile ? 90 : 100,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                  styles={{
                    body: {
                      padding: isMobile ? '12px 8px' : '16px 12px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      alignItems: 'center',
                      height: '100%',
                    }
                  }}
                >
                  <div
                    style={{
                      fontSize: isMobile ? 28 : 32,
                      color: entry.color,
                      marginBottom: 8,
                    }}
                  >
                    {entry.icon}
                  </div>
                  <Text
                    strong
                    style={{
                      fontSize: isMobile ? 13 : 14,
                      color: '#333',
                      marginBottom: 4,
                      lineHeight: 1.3,
                    }}
                  >
                    {entry.title}
                  </Text>
                  {!isMobile && (
                    <Text
                      type="secondary"
                      style={{
                        fontSize: 11,
                        lineHeight: 1.2,
                      }}
                    >
                      {entry.description}
                    </Text>
                  )}
                </Card>
              </Link>
            </Col>
          ))}
        </Row>
      </Card>

      {/* 统计卡片 */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card
            hoverable
            style={{
              borderRadius: 12,
              borderLeft: '3px solid #1890ff',
            }}
          >
            <Statistic
              title="商机总数"
              value={statistics.totalDemands}
              prefix={<BarChartOutlined style={{ color: '#1890ff' }} />}
              suffix={<Text type="secondary" style={{ fontSize: 12 }}>/ {statistics.activeDemands} 进行中</Text>}
              valueStyle={{ fontSize: isMobile ? 24 : 28 }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card
            hoverable
            style={{
              borderRadius: 12,
              borderLeft: '3px solid #722ed1',
            }}
          >
            <Statistic
              title="客户总数"
              value={statistics.totalCustomers}
              prefix={<TeamOutlined style={{ color: '#722ed1' }} />}
              suffix={<Text type="secondary" style={{ fontSize: 12 }}>/ {statistics.highValueCustomers} 高价值</Text>}
              valueStyle={{ fontSize: isMobile ? 24 : 28, color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card
            hoverable
            style={{
              borderRadius: 12,
              borderLeft: '3px solid #fa8c16',
            }}
          >
            <Statistic
              title="项目总数"
              value={statistics.totalProjects}
              prefix={<ProjectOutlined style={{ color: '#fa8c16' }} />}
              suffix={<Text type="secondary" style={{ fontSize: 12 }}>/ {statistics.activeProjects} 进行中</Text>}
              valueStyle={{ fontSize: isMobile ? 24 : 28, color: '#fa8c16' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card
            hoverable
            style={{
              borderRadius: 12,
              borderLeft: '3px solid #52c41a',
            }}
          >
            <Statistic
              title="预估总收入"
              value={Math.round(statistics.totalRevenue / 10000)}
              prefix={<DollarOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ fontSize: isMobile ? 24 : 28, color: '#52c41a' }}
              suffix="万"
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card
            title={
              <Space>
                <FileTextOutlined style={{ color: '#1890ff' }} />
                <span>最新商机</span>
              </Space>
            }
            extra={<Link to="/demand/list"><Button type="link" size="small">查看全部</Button></Link>}
            style={{ borderRadius: 12 }}
          >
            <Table
              columns={demandColumns}
              dataSource={recentDemands}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card
            title={
              <Space>
                <ProjectOutlined style={{ color: '#fa8c16' }} />
                <span>紧急项目</span>
              </Space>
            }
            extra={<Link to="/project/list"><Button type="link" size="small">查看全部</Button></Link>}
            style={{ borderRadius: 12 }}
          >
            <Table
              columns={projectColumns}
              dataSource={urgentProjects}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={8}>
          <Card
            title={
              <Space>
                <ClockCircleOutlined style={{ color: '#faad14' }} />
                <span>今日待办</span>
              </Space>
            }
            style={{ borderRadius: 12, minHeight: 200 }}
          >
            <List
              size="small"
              dataSource={[
                { title: '跟进复旦大学需求', status: 'pending', icon: <ClockCircleOutlined /> },
                { title: '提交续约方案', status: 'pending', icon: <ClockCircleOutlined /> },
                { title: '拜访清华大学', status: 'completed', icon: <CheckCircleOutlined /> },
                { title: '提交项目周报', status: 'pending', icon: <ClockCircleOutlined /> },
              ]}
              renderItem={(item: any) => (
                <List.Item>
                  <Space>
                    <span style={{ color: item.status === 'completed' ? '#52c41a' : '#faad14' }}>{item.icon}</span>
                    <Text delete={item.status === 'completed'}>{item.title}</Text>
                  </Space>
                </List.Item>
              )}
            />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card
            title={
              <Space>
                <RiseOutlined style={{ color: '#1890ff' }} />
                <span>销售漏斗</span>
              </Space>
            }
            style={{ borderRadius: 12, minHeight: 200 }}
          >
            <div style={{ marginBottom: 16 }}>
              <Text>有需求</Text>
              <Progress percent={100} size="small" strokeColor="#1890ff" />
            </div>
            <div style={{ marginBottom: 16 }}>
              <Text>有意向</Text>
              <Progress percent={Math.round((demands.filter(d => d.opportunityStatus === '有意向').length / demands.length) * 100)} size="small" strokeColor="#722ed1" />
            </div>
            <div style={{ marginBottom: 16 }}>
              <Text>准合作</Text>
              <Progress percent={Math.round((demands.filter(d => d.opportunityStatus === '准合作').length / demands.length) * 100)} size="small" strokeColor="#faad14" />
            </div>
            <div>
              <Text>成功</Text>
              <Progress percent={Math.round((demands.filter(d => d.opportunityStatus === '成功').length / demands.length) * 100)} size="small" strokeColor="#52c41a" />
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card
            title={
              <Space>
                <WarningOutlined style={{ color: '#ff4d4f' }} />
                <span>风险提醒</span>
              </Space>
            }
            style={{ borderRadius: 12, minHeight: 200 }}
          >
            <List
              size="small"
              dataSource={[
                { title: '清华大学项目即将到期', level: 'warning', icon: <WarningOutlined /> },
                { title: '复旦大学需求跟进超时', level: 'danger', icon: <WarningOutlined /> },
                { title: '续约方案待审核', level: 'info', icon: <ClockCircleOutlined /> },
              ]}
              renderItem={(item: any) => (
                <List.Item>
                  <Space>
                    <span style={{ color: item.level === 'danger' ? '#ff4d4f' : item.level === 'warning' ? '#faad14' : '#1890ff' }}>{item.icon}</span>
                    <Text type="secondary">{item.title}</Text>
                  </Space>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </PageContainer>
  );
};

export default Dashboard;
