import React, { useState, useEffect } from 'react';
import { Tree, Button, Modal, Form, Input, Select, Space, message, Row, Col, Card, Typography, Tag } from 'antd';
import { PlusOutlined, EditOutlined, TeamOutlined, ApartmentOutlined, BankOutlined } from '@ant-design/icons';
import type { DataNode } from 'antd/es/tree';
import PageContainer from '@/components/common/PageContainer';
import { apiService } from '@/services/mockData';
import { Organization } from '@/types';

const { Text } = Typography;

const OrganizationPage: React.FC = () => {
  const [data, setData] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingOrg, setEditingOrg] = useState<Organization | null>(null);
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const result = await apiService.getOrganizations();
      setData(result);
    } catch (error) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const convertToTreeData = (orgs: Organization[], parentId?: string): DataNode[] => {
    return orgs
      .filter(org => org.parentId === parentId)
      .map(org => ({
        key: org.id,
        title: (
          <Space>
            {org.type === 'company' && <BankOutlined />}
            {org.type === 'department' && <ApartmentOutlined />}
            {org.type === 'team' && <TeamOutlined />}
            <span>{org.name}</span>
            {org.manager && <Tag color="blue">{org.manager}</Tag>}
            {org.memberCount && <Text type="secondary">({org.memberCount}人)</Text>}
          </Space>
        ),
        children: convertToTreeData(orgs, org.id),
        data: org,
      }));
  };

  const getAllOrganizations = (orgs: Organization[]): Organization[] => {
    let result: Organization[] = [];
    orgs.forEach(org => {
      result.push(org);
      if (org.children) {
        result = result.concat(getAllOrganizations(org.children));
      }
    });
    return result;
  };

  const handleSelect = (selectedKeys: React.Key[]) => {
    if (selectedKeys.length > 0) {
      const allOrgs = getAllOrganizations(data);
      const selected = allOrgs.find(org => org.id === selectedKeys[0]);
      setSelectedOrg(selected || null);
    } else {
      setSelectedOrg(null);
    }
  };

  const handleAdd = () => {
    setEditingOrg(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleAddChild = () => {
    if (!selectedOrg) {
      message.warning('请先选择一个组织');
      return;
    }
    setEditingOrg(null);
    form.resetFields();
    form.setFieldsValue({ parentId: selectedOrg.id });
    setModalVisible(true);
  };

  const handleEdit = () => {
    if (!selectedOrg) {
      message.warning('请先选择一个组织');
      return;
    }
    setEditingOrg(selectedOrg);
    form.setFieldsValue(selectedOrg);
    setModalVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingOrg) {
        setData(prev => updateOrganization(prev, editingOrg.id, values));
        message.success('更新成功');
      } else {
        const newOrg = { ...values, id: `org_${Date.now()}`, children: [] };
        if (values.parentId) {
          setData(prev => addChildOrganization(prev, values.parentId, newOrg));
        } else {
          setData(prev => [...prev, newOrg as Organization]);
        }
        message.success('添加成功');
      }
      setModalVisible(false);
    } catch (error) {
      message.error('操作失败');
    }
  };

  const updateOrganization = (orgs: Organization[], id: string, updates: Partial<Organization>): Organization[] => {
    return orgs.map(org => {
      if (org.id === id) {
        return { ...org, ...updates };
      }
      if (org.children) {
        return { ...org, children: updateOrganization(org.children, id, updates) };
      }
      return org;
    });
  };

  const addChildOrganization = (orgs: Organization[], parentId: string, newOrg: Organization): Organization[] => {
    return orgs.map(org => {
      if (org.id === parentId) {
        return { ...org, children: [...(org.children || []), newOrg as Organization] };
      }
      if (org.children) {
        return { ...org, children: addChildOrganization(org.children, parentId, newOrg) };
      }
      return org;
    });
  };

  const allOrgs = getAllOrganizations(data);
  const treeData = convertToTreeData(data);

  return (
    <PageContainer
      title="组织架构管理"
      subtitle="管理系统中的组织架构，支持树形结构展示和编辑"
      breadcrumb={[{ label: '系统管理' }, { label: '组织架构' }]}
      action={
        <Space>
          <Button icon={<PlusOutlined />} onClick={handleAdd}>
            添加顶级组织
          </Button>
          <Button icon={<PlusOutlined />} onClick={handleAddChild} disabled={!selectedOrg}>
            添加下级组织
          </Button>
          <Button icon={<EditOutlined />} onClick={handleEdit} disabled={!selectedOrg}>
            编辑
          </Button>
        </Space>
      }
    >
      <Row gutter={24}>
        <Col xs={24} lg={selectedOrg ? 12 : 24}>
          <Tree
            showTreeLine
            showIcon
            defaultExpandAll
            treeData={treeData}
            onSelect={handleSelect}
            loading={loading}
            style={{ background: '#fff', padding: 16, borderRadius: 8 }}
          />
        </Col>
        {selectedOrg && (
          <Col xs={24} lg={12}>
            <Card title="组织详情" bordered={false}>
              <Form layout="vertical" disabled>
                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item label="组织名称">
                      <Input value={selectedOrg.name} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item label="组织类型">
                      <Select value={selectedOrg.type} options={[
                        { value: 'company', label: '公司' },
                        { value: 'department', label: '部门' },
                        { value: 'team', label: '团队' },
                      ]} />
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item label="负责人">
                      <Input value={selectedOrg.manager || '-'} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item label="成员数量">
                      <Input value={selectedOrg.memberCount ? `${selectedOrg.memberCount}人` : '-'} />
                    </Form.Item>
                  </Col>
                </Row>
              </Form>
            </Card>
          </Col>
        )}
      </Row>

      <Modal
        title={editingOrg ? '编辑组织' : '添加组织'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="parentId" label="上级组织" hidden>
            <Input />
          </Form.Item>
          <Form.Item name="name" label="组织名称" rules={[{ required: true, message: '请输入组织名称' }]}>
            <Input placeholder="请输入组织名称" />
          </Form.Item>
          <Form.Item name="type" label="组织类型" rules={[{ required: true, message: '请选择组织类型' }]}>
            <Select placeholder="请选择组织类型" options={[
              { value: 'company', label: '公司' },
              { value: 'department', label: '部门' },
              { value: 'team', label: '团队' },
            ]} />
          </Form.Item>
          <Form.Item name="manager" label="负责人">
            <Input placeholder="请输入负责人" />
          </Form.Item>
          <Form.Item name="memberCount" label="成员数量">
            <Input type="number" placeholder="请输入成员数量" />
          </Form.Item>
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default OrganizationPage;
