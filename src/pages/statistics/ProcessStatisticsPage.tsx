import React, { useState } from 'react';
import { Card, Row, Col, Statistic, Table, Select, DatePicker, Space, Button, Progress } from 'antd';
import { BarChartOutlined, TeamOutlined, RiseOutlined, CheckCircleOutlined } from '@ant-design/icons';
import PageContainer from '@/components/common/PageContainer';
import { demands } from '@/services/mockData';
import type { ColumnsType } from 'antd/es/table';

const ProcessStatisticsPage: React.FC = () => {
  const [dateRange, setDateRange] = useState<[string, string] | null>(null);

  const statisticsData = {
    totalDemands: demands.length,
    newDemands: demands.filter(d => d.managementType === '新拓').length,
    renewalDemands: demands.filter(d => d.managementType === '续约').length,
    penetrationDemands: demands.filter(d => d.managementType === '渗透').length,
    winRate: Math.round((demands.filter(d => d.opportunityStatus === '成功').length / demands.length) * 100),
  };

  const funnelData = [
    { stage: '有需求', count: demands.filter(d => d.opportunityStatus === '有需求').length },
    { stage: '有意向', count: demands.filter(d => d.opportunityStatus === '有意向').length },
    { stage: '准合作', count: demands.filter(d => d.opportunityStatus === '准合作').length },
    { stage: '成功', count: demands.filter(d => d.opportunityStatus === '成功').length },
  ];

  const columns: ColumnsType<{ stage: string; count: number }> = [
    { title: '商机阶段', dataIndex: 'stage', key: 'stage' },
    { title: '数量', dataIndex: 'count', key: 'count' },
    {
      title: '占比',
      key: 'percentage',
      render: (_, record) => <Progress percent={Math.round((record.count / demands.length) * 100)} size="small" />,
    },
  ];

  return (
    <PageContainer
      title="过程行为统计分析"
      subtitle="监控销售过程行为数据，包括拜访量、商机量、转化率等"
      breadcrumb={[{ label: '统计管理' }, { label: '过程行为统计' }]}
    >
      <Card title="关键指标" style={{ marginBottom: 16 }}>
        <Row gutter={16}>
          <Col xs={24} sm={12} md={6}>
            <Statistic title="需求总数" value={statisticsData.totalDemands} prefix={<BarChartOutlined />} />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Statistic title="新拓需求" value={statisticsData.newDemands} prefix={<TeamOutlined />} valueStyle={{ color: '#1890ff' }} />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Statistic title="续约需求" value={statisticsData.renewalDemands} prefix={<RiseOutlined />} valueStyle={{ color: '#52c41a' }} />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Statistic title="渗透需求" value={statisticsData.penetrationDemands} prefix={<CheckCircleOutlined />} valueStyle={{ color: '#722ed1' }} />
          </Col>
        </Row>
      </Card>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={24} lg={12}>
          <Card title="销售漏斗">
            <Table columns={columns} dataSource={funnelData} rowKey="stage" pagination={false} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="赢单率">
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <Progress type="circle" percent={statisticsData.winRate} size={200} strokeColor="#52c41a" />
              <div style={{ marginTop: 16, fontSize: 18 }}>赢单率</div>
            </div>
          </Card>
        </Col>
      </Row>

      <Card title="阶段转化分析">
        <Space wrap>
          <Select placeholder="选择区域" style={{ width: 150 }} options={[
            { value: '华北', label: '华北' }, { value: '华东', label: '华东' }, { value: '华南', label: '华南' },
          ]} />
          <DatePicker.RangePicker />
          <Button type="primary">查询</Button>
          <Button>导出</Button>
        </Space>
      </Card>
    </PageContainer>
  );
};

export default ProcessStatisticsPage;
