import React, { useState } from 'react';
import { Card, Row, Col, Statistic, Table, Select, Space, Button, Tag, Progress } from 'antd';
import { ProjectOutlined, CheckCircleOutlined, ClockCircleOutlined, WarningOutlined } from '@ant-design/icons';
import PageContainer from '@/components/common/PageContainer';
import { projects } from '@/services/mockData';

const ProjectStatisticsPage: React.FC = () => {
  const formalProjects = projects.filter(p => p.projectType === '正式项目');
  const trialProjects = projects.filter(p => p.projectType === '试用项目');
  const renewalProjects = projects.filter(p => p.hasRenewalTarget);
  const atRiskProjects = projects.filter(p => p.renewalStatus === '有风险');

  const statisticsData = {
    totalProjects: projects.length,
    formalProjects: formalProjects.length,
    trialProjects: trialProjects.length,
    renewalProjects: renewalProjects.length,
    atRiskProjects: atRiskProjects.length,
  };

  const columns = [
    { title: '客户名称', dataIndex: 'customerName', key: 'customerName' },
    { title: '项目类型', dataIndex: 'projectType', key: 'projectType', render: (type: string) => <Tag color={type === '正式项目' ? 'blue' : 'purple'}>{type}</Tag> },
    { title: '合作状态', dataIndex: 'cooperationStatus', key: 'cooperationStatus', render: (status: string) => <Tag color="green">{status}</Tag> },
    { title: '项目进展', dataIndex: 'projectProgress', key: 'projectProgress' },
    { title: '预估收入', dataIndex: 'projectEstimatedRevenue', key: 'projectEstimatedRevenue', render: (val: number) => `¥${(val / 10000).toFixed(0)}万` },
    { title: '协议结束', dataIndex: 'cooperationEndTime', key: 'cooperationEndTime' },
  ];

  return (
    <PageContainer
      title="项目数据统计分析"
      subtitle="分析正式项目、试用项目、续约项目和渗透项目的统计数据"
      breadcrumb={[{ label: '统计管理' }, { label: '项目数据统计' }]}
    >
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} md={6}>
          <Card><Statistic title="项目总数" value={statisticsData.totalProjects} prefix={<ProjectOutlined />} /></Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card><Statistic title="正式项目" value={statisticsData.formalProjects} valueStyle={{ color: '#1890ff' }} /></Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card><Statistic title="试用项目" value={statisticsData.trialProjects} valueStyle={{ color: '#722ed1' }} /></Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card><Statistic title="有风险项目" value={statisticsData.atRiskProjects} valueStyle={{ color: '#faad14' }} /></Card>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24} lg={12}>
          <Card title="续约项目统计">
            <Table columns={columns} dataSource={renewalProjects} rowKey="id" pagination={false} size="small" />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="有风险项目">
            {atRiskProjects.length > 0 ? (
              <Table columns={columns} dataSource={atRiskProjects} rowKey="id" pagination={false} size="small" />
            ) : (
              <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>暂无有风险项目</div>
            )}
          </Card>
        </Col>
      </Row>
    </PageContainer>
  );
};

export default ProjectStatisticsPage;
