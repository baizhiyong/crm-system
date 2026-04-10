import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, DatePicker, Space, Tag, message, Card, Row, Col, Timeline, Typography } from 'antd';
import { PlusOutlined, EditOutlined, SearchOutlined } from '@ant-design/icons';
import PageContainer from '@/components/common/PageContainer';
import { apiService } from '@/services/mockData';
import { Project, ProjectFollowUp } from '@/types';

const { Text } = Typography;

const ProjectFollowupPage: React.FC = () => {
  const [data] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [followups, setFollowups] = useState<ProjectFollowUp[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [searchName, setSearchName] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const result = await apiService.getProjects();
      if (result.length > 0) {
        setSelectedProject(result[0]);
        setFollowups([
          { id: 'pf_1', projectId: result[0].id, updateType: '进展更新', updateContent: '完成第一阶段开发任务', updatePerson: '赵经理', updateTime: '2024-02-01', nextPlan: '准备第二阶段开发' },
          { id: 'pf_2', projectId: result[0].id, updateType: '验收进展', updateContent: '客户确认第一阶段验收', updatePerson: '刘商务', updateTime: '2024-02-15' },
        ]);
      }
    } catch (error) {
      message.error('加载数据失败');
    }
  };

  const handleSelectProject = (project: Project) => {
    setSelectedProject(project);
    setFollowups([
      { id: 'pf_1', projectId: project.id, updateType: '进展更新', updateContent: '项目进展正常', updatePerson: '赵经理', updateTime: '2024-02-01', nextPlan: '继续推进' },
    ]);
  };

  const handleAddFollowup = () => {
    form.resetFields();
    setModalVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const newFollowup: ProjectFollowUp = {
        ...values,
        id: `pf_${Date.now()}`,
        projectId: selectedProject?.id || '',
        updatePerson: '当前用户',
        updateTime: new Date().toISOString().split('T')[0],
      };
      setFollowups(prev => [newFollowup, ...prev]);
      message.success('添加成功');
      setModalVisible(false);
    } catch (error) {
      message.error('操作失败');
    }
  };

  const columns = [
    { title: '客户名称', dataIndex: 'customerName', key: 'customerName' },
    { title: '合作产品', dataIndex: 'cooperationProduct', key: 'cooperationProduct' },
    { title: '合作状态', dataIndex: 'cooperationStatus', key: 'cooperationStatus', render: (status: string) => <Tag color="green">{status}</Tag> },
    { title: '项目进展', dataIndex: 'projectProgress', key: 'projectProgress' },
    { title: '销售负责人', dataIndex: 'salesPerson', key: 'salesPerson' },
    { title: '售后经理', dataIndex: 'afterSalesManager', key: 'afterSalesManager' },
  ];

  const followupColumns = [
    { title: '更新类型', dataIndex: 'updateType', key: 'updateType', width: 100 },
    { title: '更新内容', dataIndex: 'updateContent', key: 'updateContent' },
    { title: '更新人', dataIndex: 'updatePerson', key: 'updatePerson', width: 100 },
    { title: '更新时间', dataIndex: 'updateTime', key: 'updateTime', width: 120 },
    { title: '下一步计划', dataIndex: 'nextPlan', key: 'nextPlan', width: 150 },
  ];

  return (
    <PageContainer
      title="项目跟进"
      subtitle="管理项目实施状态、验收进展和续约目标"
      breadcrumb={[{ label: '项目管理' }, { label: '项目跟进' }]}
    >
      <Row gutter={24}>
        <Col xs={24} lg={selectedProject ? 10 : 24}>
          <Card title="项目列表" size="small">
            <div style={{ marginBottom: 16 }}>
              <Input placeholder="搜索客户名称" prefix={<SearchOutlined />} value={searchName} onChange={e => setSearchName(e.target.value)} allowClear />
            </div>
            <Table columns={columns} dataSource={data} rowKey="id" size="small" pagination={{ pageSize: 5 }} onRow={(record) => ({ onClick: () => handleSelectProject(record), style: { cursor: 'pointer', background: selectedProject?.id === record.id ? '#e6f7ff' : undefined } })} />
          </Card>
        </Col>
        {selectedProject && (
          <Col xs={24} lg={14}>
            <Card title={`项目跟进 - ${selectedProject.customerName}`} extra={<Button type="primary" icon={<PlusOutlined />} onClick={handleAddFollowup}>添加跟进</Button>}>
              <Table columns={followupColumns} dataSource={followups} rowKey="id" pagination={false} />
            </Card>
          </Col>
        )}
      </Row>
      <Modal title="添加项目跟进" open={modalVisible} onOk={handleSubmit} onCancel={() => setModalVisible(false)}>
        <Form form={form} layout="vertical">
          <Form.Item name="updateType" label="更新类型" rules={[{ required: true }]}>
            <Select options={[{ value: '进展更新', label: '进展更新' }, { value: '验收进展', label: '验收进展' }, { value: '续约更新', label: '续约更新' }, { value: '风险预警', label: '风险预警' }]} />
          </Form.Item>
          <Form.Item name="updateContent" label="更新内容" rules={[{ required: true }]}>
            <Input.TextArea rows={4} />
          </Form.Item>
          <Form.Item name="nextPlan" label="下一步计划">
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default ProjectFollowupPage;
