import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Space, Tag, message, Row, Col, Card, Typography, Tabs, Empty, Input, Select } from 'antd';
import { SearchOutlined, EyeOutlined, FileTextOutlined, ProjectOutlined } from '@ant-design/icons';
import PageContainer from '@/components/common/PageContainer';
import { apiService } from '@/services/mockData';
import { Customer, Demand, Project } from '@/types';

const { Text, Title } = Typography;

const CustomerListPage: React.FC = () => {
  const [data, setData] = useState<Customer[]>([]);
  const [demandData, setDemandData] = useState<Demand[]>([]);
  const [projectData, setProjectData] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [searchName, setSearchName] = useState('');
  const [searchLevel, setSearchLevel] = useState<string | undefined>();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [customerResult, demandResult, projectResult] = await Promise.all([
        apiService.getCustomers(),
        apiService.getDemands(),
        apiService.getProjects(),
      ]);
      setData(customerResult);
      setDemandData(demandResult);
      setProjectData(projectResult);
    } catch (error) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleView = (record: Customer) => {
    setSelectedCustomer(record);
    setDetailVisible(true);
  };

  const getLevelColor = (level: string) => {
    const colors: Record<string, string> = {
      '超A': 'red',
      'A': 'orange',
      'B': 'green',
      'C': 'blue',
    };
    return colors[level] || 'default';
  };

  const filteredData = data.filter(item => {
    const nameMatch = !searchName || item.schoolName.includes(searchName) || item.customerName.includes(searchName);
    const levelMatch = !searchLevel || item.serviceLevel === searchLevel;
    return nameMatch && levelMatch;
  });

  // 获取客户对应的需求列表
  const getCustomerDemands = () => {
    if (!selectedCustomer) return [];
    return demandData.filter(d =>
      d.universityName === selectedCustomer.schoolName ||
      d.universityName === selectedCustomer.customerName
    );
  };

  // 获取客户对应的项目列表
  const getCustomerProjects = () => {
    if (!selectedCustomer) return [];
    return projectData.filter(p =>
      p.universityName === selectedCustomer.schoolName ||
      p.universityName === selectedCustomer.customerName
    );
  };

  const columns = [
    { title: '客户名称', dataIndex: 'customerName', key: 'customerName', width: 180 },
    { title: '高校名称', dataIndex: 'schoolName', key: 'schoolName', width: 150 },
    {
      title: '服务等级',
      dataIndex: 'serviceLevel',
      key: 'serviceLevel',
      width: 90,
      render: (level: string) => <Tag color={getLevelColor(level)}>{level}</Tag>,
    },
    { title: '合作产品', dataIndex: 'cooperationProducts', key: 'cooperationProducts', render: (products: string[]) => products?.join('、') || '-', width: 150, ellipsis: true },
    { title: '预估收入', dataIndex: 'estimatedRevenue', key: 'estimatedRevenue', width: 100, render: (val: number) => val ? `¥${(val / 10000).toFixed(0)}万` : '-' },
    { title: '已合作时长', dataIndex: 'cooperationDuration', key: 'cooperationDuration', width: 100, render: (val: number) => val ? `${val}个月` : '-' },
    { title: '销售负责人', dataIndex: 'salesPerson', key: 'salesPerson', width: 100 },
    { title: '运维经理', dataIndex: 'operationsManager', key: 'operationsManager', width: 100 },
    { title: '售后经理', dataIndex: 'afterSalesManager', key: 'afterSalesManager', width: 100 },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_: any, record: Customer) => (
        <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleView(record)}>
          查看
        </Button>
      ),
    },
  ];

  // 需求列表列
  const demandColumns = [
    { title: '需求编号', dataIndex: 'id', key: 'id', width: 120, render: (id: string) => id.substring(0, 12) + '...' },
    { title: '高校名称', dataIndex: 'universityName', key: 'universityName', width: 150 },
    { title: '合作产品', dataIndex: 'cooperationProduct', key: 'cooperationProduct', width: 120 },
    {
      title: '商机状态',
      dataIndex: 'opportunityStatus',
      key: 'opportunityStatus',
      width: 100,
      render: (status: string) => {
        const colorMap: Record<string, string> = {
          '有需求': 'blue',
          '有意向': 'cyan',
          '准合作': 'geekblue',
          '有风险': 'orange',
          '成功': 'green',
          '关闭': 'default',
          '流失': 'red',
        };
        return <Tag color={colorMap[status] || 'default'}>{status}</Tag>;
      },
    },
    { title: '预估收入', dataIndex: 'estimatedRevenue', key: 'estimatedRevenue', width: 100, render: (val: number) => val ? `¥${(val / 10000).toFixed(0)}万` : '-' },
    { title: '销售负责人', dataIndex: 'salesPerson', key: 'salesPerson', width: 100 },
    { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 120, render: (time: string) => time?.substring(0, 10) || '-' },
  ];

  // 项目列表列
  const projectColumns = [
    { title: '项目编号', dataIndex: 'id', key: 'id', width: 120, render: (id: string) => id.substring(0, 12) + '...' },
    { title: '高校名称', dataIndex: 'universityName', key: 'universityName', width: 150 },
    { title: '合作产品', dataIndex: 'cooperationProduct', key: 'cooperationProduct', width: 120 },
    { title: '项目分类', dataIndex: 'projectType', key: 'projectType', width: 100 },
    {
      title: '合作状态',
      dataIndex: 'cooperationStatus',
      key: 'cooperationStatus',
      width: 100,
      render: (status: string) => {
        const colorMap: Record<string, string> = {
          '合作中': 'green',
          '关闭结项保留': 'default',
          '关闭结项下线': 'default',
          '流失结项保留': 'orange',
          '流失结项下线': 'red',
        };
        return <Tag color={colorMap[status] || 'default'}>{status}</Tag>;
      },
    },
    { title: '项目预估收入', dataIndex: 'projectEstimatedRevenue', key: 'projectEstimatedRevenue', width: 120, render: (val: number) => val ? `¥${(val / 10000).toFixed(0)}万` : '-' },
    { title: '销售负责人', dataIndex: 'salesPerson', key: 'salesPerson', width: 100 },
    { title: '运维经理', dataIndex: 'operationsManager', key: 'operationsManager', width: 100 },
  ];

  return (
    <PageContainer
      title="客户列表"
      subtitle="管理所有已合作客户信息"
      breadcrumb={[{ label: '客户管理' }, { label: '客户列表' }]}
    >
      <div style={{ marginBottom: 16 }}>
        <Row gutter={[16, 16]} wrap>
          <Col xs={24} sm={12} md={8}>
            <Space.Compact style={{ width: '100%' }}>
              <Input
                placeholder="搜索客户名称"
                prefix={<SearchOutlined />}
                value={searchName}
                onChange={e => setSearchName(e.target.value)}
                allowClear
              />
            </Space.Compact>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Select
              placeholder="选择服务等级"
              allowClear
              style={{ width: '100%' }}
              value={searchLevel}
              onChange={setSearchLevel}
              options={[
                { value: '超A', label: '超A' },
                { value: 'A', label: 'A' },
                { value: 'B', label: 'B' },
                { value: 'C', label: 'C' },
              ]}
            />
          </Col>
        </Row>
      </div>

      <Table
        columns={columns}
        dataSource={filteredData}
        rowKey="id"
        loading={loading}
        pagination={{
          total: filteredData.length,
          pageSize: 10,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total) => `共 ${total} 条`,
        }}
        scroll={{ x: 1400 }}
      />

      {/* 客户详情模态框 */}
      <Modal
        title="客户详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        width={1100}
      >
        {selectedCustomer && (
          <div>
            {/* 基本信息 */}
            <Card size="small" title="基本信息" style={{ marginBottom: 16 }}>
              <Row gutter={[16, 8]}>
                <Col span={8}><Text strong>客户名称：</Text>{selectedCustomer.customerName}</Col>
                <Col span={8}><Text strong>高校名称：</Text>{selectedCustomer.schoolName}</Col>
                <Col span={8}><Text strong>服务等级：</Text><Tag color={getLevelColor(selectedCustomer.serviceLevel)}>{selectedCustomer.serviceLevel}</Tag></Col>
              </Row>
              <Row gutter={[16, 8]}>
                <Col span={8}><Text strong>合作产品：</Text>{selectedCustomer.cooperationProducts?.join('、') || '-'}</Col>
                <Col span={8}><Text strong>预估收入：</Text>{selectedCustomer.estimatedRevenue ? `¥${(selectedCustomer.estimatedRevenue / 10000).toFixed(0)}万` : '-'}</Col>
                <Col span={8}><Text strong>已合作时长：</Text>{selectedCustomer.cooperationDuration ? `${selectedCustomer.cooperationDuration}个月` : '-'}</Col>
              </Row>
              <Row gutter={[16, 8]}>
                <Col span={8}><Text strong>销售负责人：</Text>{selectedCustomer.salesPerson}</Col>
                <Col span={8}><Text strong>运维经理：</Text>{selectedCustomer.operationsManager}</Col>
                <Col span={8}><Text strong>售后经理：</Text>{selectedCustomer.afterSalesManager}</Col>
              </Row>
              <Row gutter={[16, 8]}>
                <Col span={8}><Text strong>大区经理：</Text>{selectedCustomer.regionalManager}</Col>
                <Col span={8}><Text strong>部门长：</Text>{selectedCustomer.departmentHead}</Col>
                <Col span={8}><Text strong>创建时间：</Text>{selectedCustomer.createTime?.substring(0, 10)}</Col>
              </Row>
            </Card>

            {/* 需求列表和项目列表 */}
            <Tabs
              defaultActiveKey="demands"
              items={[
                {
                  key: 'demands',
                  label: (
                    <span>
                      <FileTextOutlined />
                      需求列表 ({getCustomerDemands().length})
                    </span>
                  ),
                  children: (
                    <Table
                      size="small"
                      dataSource={getCustomerDemands()}
                      rowKey="id"
                      pagination={getCustomerDemands().length > 5 ? { pageSize: 5 } : false}
                      locale={{ emptyText: '暂无需求记录' }}
                      columns={demandColumns}
                      scroll={{ x: 800 }}
                    />
                  ),
                },
                {
                  key: 'projects',
                  label: (
                    <span>
                      <ProjectOutlined />
                      项目列表 ({getCustomerProjects().length})
                    </span>
                  ),
                  children: (
                    <Table
                      size="small"
                      dataSource={getCustomerProjects()}
                      rowKey="id"
                      pagination={getCustomerProjects().length > 5 ? { pageSize: 5 } : false}
                      locale={{ emptyText: '暂无项目记录' }}
                      columns={projectColumns}
                      scroll={{ x: 1000 }}
                    />
                  ),
                },
              ]}
            />
          </div>
        )}
      </Modal>
    </PageContainer>
  );
};

export default CustomerListPage;
