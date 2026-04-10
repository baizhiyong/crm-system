import React from 'react';
import { Card, Row, Col, Statistic, Table, Tag } from 'antd';
import { LinkOutlined, RiseOutlined } from '@ant-design/icons';
import PageContainer from '@/components/common/PageContainer';
import { channelPartners } from '@/services/mockData';

const ChannelStatisticsPage: React.FC = () => {
  const activePartners = channelPartners.filter(p => p.cooperationStatus === '已合作');
  const totalSales = channelPartners.reduce((sum, p) =>
    sum + p.salesRecords.reduce((s, r) => s + r.amount, 0), 0);

  const columns = [
    { title: '渠道名称', dataIndex: 'channelName', key: 'channelName' },
    { title: '渠道类型', dataIndex: 'channelType', key: 'channelType', render: (type: string) => <Tag color="blue">{type}</Tag> },
    { title: '所属区域', dataIndex: 'region', key: 'region' },
    { title: '合作状态', dataIndex: 'cooperationStatus', key: 'cooperationStatus', render: (status: string) => <Tag color="green">{status}</Tag> },
    { title: '评级', dataIndex: 'rating', key: 'rating', render: (rating: string) => rating ? <Tag color="gold">{rating}</Tag> : '-' },
    { title: '累计销售额', key: 'totalSales', render: (_: any, record: any) => `¥${(record.salesRecords?.reduce((s: number, r: any) => s + r.amount, 0) || 0 / 10000).toFixed(0)}万` },
  ];

  return (
    <PageContainer
      title="渠道情况分析"
      subtitle="分析渠道伙伴销售数据、合作状态和渠道效能"
      breadcrumb={[{ label: '统计管理' }, { label: '渠道分析' }]}
    >
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} md={6}>
          <Card><Statistic title="渠道总数" value={channelPartners.length} prefix={<LinkOutlined />} /></Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card><Statistic title="活跃渠道" value={activePartners.length} valueStyle={{ color: '#52c41a' }} /></Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card><Statistic title="累计销售额" value={Math.round(totalSales / 10000)} suffix="万" prefix={<RiseOutlined />} /></Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card><Statistic title="平均渠道产出" value={Math.round(totalSales / activePartners.length / 10000)} suffix="万" /></Card>
        </Col>
      </Row>
      <Card title="渠道列表">
        <Table columns={columns} dataSource={channelPartners} rowKey="id" pagination={false} />
      </Card>
    </PageContainer>
  );
};

export default ChannelStatisticsPage;
