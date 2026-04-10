import React from 'react';
import { Card, Row, Col, Statistic, Table, Progress, Tag } from 'antd';
import { TeamOutlined, TrophyOutlined, RiseOutlined } from '@ant-design/icons';
import PageContainer from '@/components/common/PageContainer';
import { users } from '@/services/mockData';

const PerformanceStatisticsPage: React.FC = () => {
  const salesUsers = users.filter(u => u.roles.includes('销售经理'));

  const performanceData = [
    { name: '李销售', demands: 12, demos: 8, proposals: 5, revenue: 500, completion: 85 },
    { name: '王销售', demands: 10, demos: 6, proposals: 4, revenue: 380, completion: 72 },
    { name: '张销售', demands: 8, demos: 5, proposals: 3, revenue: 300, completion: 65 },
  ];

  const columns = [
    { title: '人员', dataIndex: 'name', key: 'name' },
    { title: '需求数', dataIndex: 'demands', key: 'demands' },
    { title: '演示次数', dataIndex: 'demos', key: 'demos' },
    { title: '方案提交数', dataIndex: 'proposals', key: 'proposals' },
    { title: '业绩(万)', dataIndex: 'revenue', key: 'revenue' },
    {
      title: '完成率',
      dataIndex: 'completion',
      key: 'completion',
      render: (val: number) => <Progress percent={val} size="small" />,
    },
  ];

  return (
    <PageContainer
      title="人员绩效分析报表"
      subtitle="分析个人和团队的过程指标、业绩完成情况"
      breadcrumb={[{ label: '统计管理' }, { label: '人员绩效' }]}
    >
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} md={6}>
          <Card><Statistic title="销售人数" value={salesUsers.length} prefix={<TeamOutlined />} /></Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card><Statistic title="本月新增需求" value={performanceData.reduce((sum, p) => sum + p.demands, 0)} valueStyle={{ color: '#1890ff' }} /></Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card><Statistic title="本月演示次数" value={performanceData.reduce((sum, p) => sum + p.demos, 0)} valueStyle={{ color: '#722ed1' }} /></Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card><Statistic title="本月业绩" value={performanceData.reduce((sum, p) => sum + p.revenue, 0)} suffix="万" prefix={<TrophyOutlined />} valueStyle={{ color: '#52c41a' }} /></Card>
        </Col>
      </Row>
      <Card title="个人绩效排行">
        <Table columns={columns} dataSource={performanceData} rowKey="name" pagination={false} />
      </Card>
    </PageContainer>
  );
};

export default PerformanceStatisticsPage;
