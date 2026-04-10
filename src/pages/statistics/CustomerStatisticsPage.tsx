import React from 'react';
import { Card, Row, Col, Statistic, Table, Select, Space, Tag } from 'antd';
import { CustomerServiceOutlined, TrophyOutlined, WarningOutlined } from '@ant-design/icons';
import PageContainer from '@/components/common/PageContainer';
import { customers } from '@/services/mockData';

const CustomerStatisticsPage: React.FC = () => {
  const highValueCustomers = customers.filter(c => c.estimatedRevenue >= 5000000);
  const aLevelCustomers = customers.filter(c => c.serviceLevel === '超A' || c.serviceLevel === 'A');

  const columns = [
    { title: '客户名称', dataIndex: 'customerName', key: 'customerName' },
    { title: '服务等级', dataIndex: 'serviceLevel', key: 'serviceLevel', render: (level: string) => <Tag color={level === '超A' ? 'red' : level === 'A' ? 'orange' : 'green'}>{level}</Tag> },
    { title: '预估收入', dataIndex: 'estimatedRevenue', key: 'estimatedRevenue', render: (val: number) => `¥${(val / 10000).toFixed(0)}万` },
    { title: '合作产品', dataIndex: 'cooperationProducts', key: 'cooperationProducts', render: (products: string[]) => products?.join('、') },
    { title: '销售负责人', dataIndex: 'salesPerson', key: 'salesPerson' },
  ];

  return (
    <PageContainer
      title="客户分析"
      subtitle="分析客户分布、高价值客户、客户跟进情况等"
      breadcrumb={[{ label: '统计管理' }, { label: '客户分析' }]}
    >
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} md={6}>
          <Card><Statistic title="客户总数" value={customers.length} prefix={<CustomerServiceOutlined />} /></Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card><Statistic title="高价值客户(≥50万)" value={highValueCustomers.length} prefix={<TrophyOutlined />} valueStyle={{ color: '#faad14' }} /></Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card><Statistic title="A类客户" value={aLevelCustomers.length} prefix={<WarningOutlined />} valueStyle={{ color: '#1890ff' }} /></Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card><Statistic title="平均客户价值" value={Math.round(customers.reduce((sum, c) => sum + c.estimatedRevenue, 0) / customers.length / 10000)} suffix="万" /></Card>
        </Col>
      </Row>
      <Card title="高价值客户列表" style={{ marginBottom: 16 }}>
        <Table columns={columns} dataSource={highValueCustomers} rowKey="id" pagination={false} />
      </Card>
      <Card title="客户分布">
        <Space wrap>
          <Select placeholder="按省份" style={{ width: 150 }} options={[
            { value: '北京', label: '北京' }, { value: '上海', label: '上海' }, { value: '安徽', label: '安徽' },
          ]} />
          <Select placeholder="按办学层次" style={{ width: 150 }} options={[
            { value: '本科', label: '本科' }, { value: '专科', label: '专科' },
          ]} />
          <Select placeholder="按业务类型" style={{ width: 150 }} options={[
            { value: '成教类', label: '成教类' }, { value: '非学历类', label: '非学历类' },
          ]} />
        </Space>
      </Card>
    </PageContainer>
  );
};

export default CustomerStatisticsPage;
