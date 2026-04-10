import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, InputNumber, Tag, Space, message, Popconfirm, Row, Col } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import PageContainer from '@/components/common/PageContainer';
import { apiService } from '@/services/mockData';
import { DictionaryItem } from '@/types';

const DictionaryPage: React.FC = () => {
  const [data, setData] = useState<DictionaryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<DictionaryItem | null>(null);
  const [form] = Form.useForm();
  const [searchType, setSearchType] = useState<string>('');
  const [searchValue, setSearchValue] = useState<string>('');

  const dictionaryTypes = [
    { value: 'educationLevel', label: '办学层次' },
    { value: 'schoolType', label: '学校属性' },
    { value: 'universityCategory', label: '院校分类' },
    { value: 'secondaryDepartment', label: '二级部门' },
    { value: 'channelType', label: '渠道类型' },
    { value: 'projectAttribute', label: '项目属性' },
    { value: 'cooperationMode', label: '合作模式' },
    { value: 'opportunityStatus', label: '商机状态' },
    { value: 'cooperationForm', label: '合作形式' },
    { value: 'serviceLevel', label: '服务等级' },
    { value: 'projectType', label: '项目分类' },
    { value: 'cooperationStatus', label: '合作状态' },
    { value: 'projectStatus', label: '项目状态' },
    { value: 'projectProgress', label: '项目进展' },
    { value: 'renewalTargetType', label: '续约目标分类' },
    { value: 'renewalType', label: '续约类型' },
    { value: 'renewalStatus', label: '续约状态' },
    { value: 'managementType', label: '经营类型' },
    { value: 'reportType', label: '月报类型' },
    { value: 'demandStatus', label: '需求状态' },
    { value: 'demandType', label: '需求类型' },
    { value: 'businessImpact', label: '业务影响程度' },
    { value: 'urgency', label: '紧急程度' },
    { value: 'channelCooperationStatus', label: '渠道合作状态' },
    { value: 'presalesSupportType', label: '售前支持类型' },
    { value: 'channelPartnerType', label: '渠道伙伴类型' },
    { value: 'channelStatus', label: '渠道状态' },
    { value: 'channelProjectStatus', label: '渠道项目状态' },
    { value: 'collaborationProjectStatus', label: '协同项目状态' },
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const result = await apiService.getDictionaries();
      setData(result);
    } catch (error) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingItem(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: DictionaryItem) => {
    setEditingItem(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await apiService.deleteDictionary(id);
      message.success('删除成功');
      loadData();
    } catch (error) {
      message.error('删除失败');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingItem) {
        await apiService.updateDictionary(editingItem.id, values);
        message.success('更新成功');
      } else {
        await apiService.addDictionary(values);
        message.success('添加成功');
      }
      setModalVisible(false);
      loadData();
    } catch (error) {
      message.error('操作失败');
    }
  };

  const getTypeLabel = (type: string) => {
    const found = dictionaryTypes.find(t => t.value === type);
    return found ? found.label : type;
  };

  const filteredData = data.filter(item => {
    const typeMatch = !searchType || item.type === searchType;
    const valueMatch = !searchValue || item.label.includes(searchValue) || item.value.includes(searchValue);
    return typeMatch && valueMatch;
  });

  const columns = [
    { title: '类型', dataIndex: 'type', key: 'type', width: 150, render: (type: string) => getTypeLabel(type) },
    { title: '标签', dataIndex: 'label', key: 'label', width: 150 },
    { title: '值', dataIndex: 'value', key: 'value', width: 150 },
    { title: '排序', dataIndex: 'sort', key: 'sort', width: 80 },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => (
        <Tag color={status === 'active' ? 'green' : 'red'}>
          {status === 'active' ? '启用' : '停用'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_: any, record: DictionaryItem) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Popconfirm title="确定删除？" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <PageContainer
      title="字典维护"
      subtitle="管理系统中的所有数据字典，支持自定义创建和编辑"
      breadcrumb={[{ label: '系统管理' }, { label: '字典维护' }]}
      action={
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          添加字典
        </Button>
      }
    >
      <div style={{ marginBottom: 16 }}>
        <Row gutter={[16, 16]} wrap>
          <Col xs={24} sm={12} md={8}>
            <Select
              placeholder="选择字典类型"
              allowClear
              style={{ width: '100%' }}
              options={dictionaryTypes}
              value={searchType || undefined}
              onChange={setSearchType}
            />
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Input
              placeholder="搜索标签或值"
              prefix={<SearchOutlined />}
              value={searchValue}
              onChange={e => setSearchValue(e.target.value)}
              allowClear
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
        scroll={{ x: 800 }}
      />
      <Modal
        title={editingItem ? '编辑字典' : '添加字典'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="type" label="字典类型" rules={[{ required: true, message: '请选择字典类型' }]}>
            <Select placeholder="选择字典类型" options={dictionaryTypes} />
          </Form.Item>
          <Form.Item name="label" label="标签" rules={[{ required: true, message: '请输入标签' }]}>
            <Input placeholder="请输入标签" />
          </Form.Item>
          <Form.Item name="value" label="值" rules={[{ required: true, message: '请输入值' }]}>
            <Input placeholder="请输入值" />
          </Form.Item>
          <Form.Item name="sort" label="排序" initialValue={1}>
            <InputNumber min={1} max={999} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="status" label="状态" initialValue="active">
            <Select options={[{ value: 'active', label: '启用' }, { value: 'inactive', label: '停用' }]} />
          </Form.Item>
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default DictionaryPage;
