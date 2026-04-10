import React, { useState, useEffect, useMemo } from 'react';
import { Table, Button, Modal, Form, Input, Select, InputNumber, Space, Tag, message, Row, Col, Tabs, Switch, DatePicker, Descriptions, Card, Timeline, Empty, TreeSelect } from 'antd';
import type { DataNode } from 'antd/es/tree';
import { PlusOutlined, EditOutlined, SearchOutlined, CheckCircleOutlined, FileTextOutlined, EyeOutlined, SaveOutlined } from '@ant-design/icons';
import { useMediaQuery } from 'react-responsive';
import PageContainer from '@/components/common/PageContainer';
import { apiService, users, universityInfos } from '@/services/mockData';
import { Project, Customer, UniversityInfo, ProjectFollowUp } from '@/types';
import dayjs from 'dayjs';
import { CURRENT_USER_NAME } from '@/constant';

const ProjectListPage: React.FC = () => {
  const [data, setData] = useState<Project[]>([]);
  const [customerList, setCustomerList] = useState<Customer[]>([]);
  const [universityList, setUniversityList] = useState<UniversityInfo[]>([]);
  const [followUpRecords, setFollowUpRecords] = useState<ProjectFollowUp[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [setupModalVisible, setSetupModalVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [followUpModalVisible, setFollowUpModalVisible] = useState(false);
  const [recordModalVisible, setRecordModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<Project | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedRecordProject, setSelectedRecordProject] = useState<Project | null>(null);
  const [form] = Form.useForm();
  const [setupForm] = Form.useForm();
  const [followUpForm] = Form.useForm();
  const [searchName, setSearchName] = useState('');
  const [activeTab, setActiveTab] = useState('pending');

  // 响应式布局检测 - 移动端使用卡片视图
  const isMobile = useMediaQuery({ query: '(max-width: 768px)' });

  // 获取所有人员列表
  const allUsers = users.map(u => ({ value: u.name, label: u.name }));

  // 构建用户树形数据 - TreeSelect需要带有children的树形结构
  const userTreeData = useMemo(() => {
    // 创建一个父节点，所有用户作为子节点
    return [{
      title: '所有人员',
      value: 'all',
      key: 'all',
      children: users.map(user => ({
        title: user.name,
        value: user.name,
        key: user.id,
      })),
    }];
  }, []);

  // 合作模式选项
  const cooperationModeOptions = [
    { value: '平台+课程（人）', label: '平台+课程（人）' },
    { value: '平台+课程（人课）', label: '平台+课程（人课）' },
    { value: '平台销售（一次性）', label: '平台销售（一次性）' },
    { value: '平台销售（年服务）', label: '平台销售（年服务）' },
    { value: '平台销售（一次性+年服务）', label: '平台销售（一次性+年服务）' },
    { value: '平台服务（人）', label: '平台服务（人）' },
    { value: '大技术服务', label: '大技术服务' },
    { value: '按人次收费', label: '按人次收费' },
    { value: '课程销售（一次性）', label: '课程销售（一次性）' },
    { value: '业务分成', label: '业务分成' },
  ];

  // 项目属性选项
  const projectAttributeOptions = [
    { value: '未合作客户', label: '未合作客户' },
    { value: '已合作老客户', label: '已合作老客户' },
    { value: '已合作新客户', label: '已合作新客户' },
    { value: '老客户待续约', label: '老客户待续约' },
    { value: '老客户待渗透', label: '老客户待渗透' },
  ];

  // 续约目标分类选项
  const renewalTargetTypeOptions = [
    { value: '当年新目标', label: '当年新目标' },
    { value: '到期应续', label: '到期应续' },
    { value: '过期延续', label: '过期延续' },
    { value: '不签合同续约', label: '不签合同续约' },
    { value: '暂不计入', label: '暂不计入' },
    { value: '不续约', label: '不续约' },
  ];

  // 续约类型选项
  const renewalTypeOptions = [
    { value: '1年续约', label: '1年续约' },
    { value: '2年续约', label: '2年续约' },
    { value: '3年续约', label: '3年续约' },
    { value: '3年以上续约', label: '3年以上续约' },
    { value: '不续约', label: '不续约' },
    { value: '无', label: '无（流失+关闭）' },
  ];

  // 续约状态选项
  const renewalStatusOptions = [
    { value: '成功', label: '成功' },
    { value: '关闭', label: '关闭' },
    { value: '流失', label: '流失' },
    { value: '有风险', label: '有风险' },
    { value: '有需求', label: '有需求' },
    { value: '有意向', label: '有意向' },
    { value: '准合作', label: '准合作' },
  ];

  // 项目跟进类型选项
  const updateTypeOptions = [
    { value: '项目状态更新', label: '项目状态更新' },
    { value: '验收进展', label: '验收进展' },
    { value: '续约目标更新', label: '续约目标更新' },
    { value: '项目风险反馈', label: '项目风险反馈' },
    { value: '其他', label: '其他' },
  ];

  useEffect(() => {
    loadData();
    loadFollowUpRecords();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [projectResult, customerResult, universityResult] = await Promise.all([
        apiService.getProjects(),
        apiService.getCustomers(),
        apiService.getUniversityInfos(),
      ]);
      setData(projectResult);
      setCustomerList(customerResult);
      setUniversityList(universityResult);
    } catch (error) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  // 加载跟进记录（模拟数据）
  const loadFollowUpRecords = () => {
    const mockRecords: ProjectFollowUp[] = [
      {
        id: 'pfu_1',
        projectId: 'p_1',
        updateType: '项目状态更新',
        updateContent: '系统已完成部署，正在进行数据迁移工作，预计下周完成。',
        updatePerson: '张三',
        updateTime: '2024-03-25 10:30:00',
        nextPlan: '下周完成数据迁移，准备用户培训',
      },
      {
        id: 'pfu_2',
        projectId: 'p_1',
        updateType: '验收进展',
        updateContent: '已完成第一阶段验收，第二阶段验收材料准备中。',
        updatePerson: '李四',
        updateTime: '2024-03-20 14:20:00',
        nextPlan: '准备第二阶段验收材料',
      },
      {
        id: 'pfu_3',
        projectId: 'p_2',
        updateType: '续约目标更新',
        updateContent: '客户续约意向强烈，计划今年6月到期后续约2年。',
        updatePerson: '王五',
        updateTime: '2024-03-22 09:15:00',
        nextPlan: '提前准备续约合同',
      },
      {
        id: 'pfu_4',
        projectId: 'p_2',
        updateType: '项目风险反馈',
        updateContent: '客户反馈系统响应速度有待提升，已提交工单。',
        updatePerson: '赵六',
        updateTime: '2024-03-18 16:45:00',
        nextPlan: '跟进技术团队优化性能',
      },
      {
        id: 'pfu_5',
        projectId: 'p_3',
        updateType: '项目状态更新',
        updateContent: '试用项目进入正式运营阶段，各项功能运行稳定。',
        updatePerson: '张三',
        updateTime: '2024-03-15 11:00:00',
        nextPlan: '推进正式签约',
      },
    ];
    setFollowUpRecords(mockRecords);
  };

  const handleAdd = () => {
    setEditingRecord(null);
    form.resetFields();
    form.setFieldsValue({ setupStatus: '待立项' });
    setModalVisible(true);
  };

  const handleEdit = (record: Project) => {
    setEditingRecord(record);
    form.setFieldsValue({
      ...record,
      cooperationStartTime: record.cooperationStartTime ? dayjs(record.cooperationStartTime) : undefined,
      cooperationEndTime: record.cooperationEndTime ? dayjs(record.cooperationEndTime) : undefined,
      submitTime: record.submitTime ? dayjs(record.submitTime) : undefined,
      expectedOnlineTime: record.expectedOnlineTime ? dayjs(record.expectedOnlineTime) : undefined,
      renewalStartTime: record.renewalStartTime ? dayjs(record.renewalStartTime) : undefined,
    });
    setModalVisible(true);
  };

  const handleDetail = (record: Project) => {
    setSelectedProject(record);
    setDetailModalVisible(true);
  };

  // 打开项目跟进弹窗
  const handleFollowUp = (record: Project) => {
    setSelectedProject(record);
    followUpForm.resetFields();
    followUpForm.setFieldsValue({
      updateProject: record.customerName,
      updateTime: dayjs(),
      updatePerson: CURRENT_USER_NAME,
    });
    setFollowUpModalVisible(true);
  };

  // 提交项目跟进
  const handleFollowUpSubmit = async () => {
    try {
      const values = await followUpForm.validateFields();
      const newRecord: ProjectFollowUp = {
        id: `pfu_${Date.now()}`,
        projectId: selectedProject?.id || '',
        updateType: values.updateType,
        updateContent: values.updateContent,
        updatePerson: values.updatePerson,
        updateTime: values.updateTime.format('YYYY-MM-DD HH:mm:ss'),
        nextPlan: values.nextPlan,
      };

      // 添加到跟进记录
      setFollowUpRecords(prev => [newRecord, ...prev]);
      message.success('跟进记录已保存');
      setFollowUpModalVisible(false);
    } catch (error) {
      message.error('请填写必填项');
    }
  };

  // 查看跟进记录
  const handleViewRecords = (record: Project) => {
    setSelectedRecordProject(record);
    setRecordModalVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const formatValues = {
        ...values,
        cooperationStartTime: values.cooperationStartTime?.format('YYYY-MM-DD'),
        cooperationEndTime: values.cooperationEndTime?.format('YYYY-MM-DD'),
        submitTime: values.submitTime?.format('YYYY-MM-DD'),
        expectedOnlineTime: values.expectedOnlineTime?.format('YYYY-MM-DD'),
        renewalStartTime: values.renewalStartTime?.format('YYYY-MM-DD'),
      };
      if (editingRecord) {
        setData(prev => prev.map(item => item.id === editingRecord.id ? { ...item, ...formatValues, updateTime: new Date().toISOString() } : item));
        message.success('更新成功');
      } else {
        const newRecord: Project = {
          ...formatValues,
          id: `p_${Date.now()}`,
          createTime: new Date().toISOString(),
          updateTime: new Date().toISOString(),
        };
        setData(prev => [...prev, newRecord]);
        message.success('添加成功');
      }
      setModalVisible(false);
    } catch (error) {
      message.error('操作失败');
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      '合作中': 'green', '关闭结项保留': 'default', '关闭结项下线': 'default',
      '流失结项保留': 'orange', '流失结项下线': 'red',
    };
    return colors[status] || 'default';
  };

  const getProjectTypeColor = (type: string) => type === '正式项目' ? 'blue' : 'purple';

  const filteredData = data.filter(item => {
    const nameMatch = !searchName || item.universityName?.includes(searchName) || item.customerName.includes(searchName);
    const tabMatch =
      (activeTab === 'pending' && item.setupStatus !== '已立项') ||
      (activeTab === 'formal' && item.projectType === '正式项目' && item.setupStatus === '已立项') ||
      (activeTab === 'trial' && item.projectType === '试用项目' && item.setupStatus === '已立项');
    return nameMatch && tabMatch;
  });

  // 获取项目的跟进记录
  const getProjectRecords = (projectId: string) => {
    return followUpRecords.filter(r => r.projectId === projectId).sort((a, b) =>
      dayjs(b.updateTime).unix() - dayjs(a.updateTime).unix()
    );
  };

  // 获取关联的高校信息
  const getUniversityInfo = (universityName: string) => {
    return universityList.find(u => u.schoolName === universityName);
  };

  // 打开立项弹窗
  const handleSetup = (record: Project) => {
    setSelectedProject(record);
    setupForm.resetFields();
    // 如果客户属性中已有运维经理和售后负责人，自动填充
    setupForm.setFieldsValue({
      operationsManager: record.operationsManager || undefined,
      afterSalesManager: record.afterSalesManager || undefined,
    });
    setSetupModalVisible(true);
  };

  // 提交立项
  const handleSetupSubmit = async () => {
    try {
      const values = await setupForm.validateFields();
      // 提示信息：请确保项目信息已经填写完整
      Modal.confirm({
        title: '确认立项',
        content: '请确保项目信息已经填写完整！',
        okText: '确认',
        cancelText: '取消',
        onOk: () => {
          if (selectedProject) {
            setData(prev => prev.map(item =>
              item.id === selectedProject.id
                ? { ...item, ...values, setupStatus: '已立项', updateTime: new Date().toISOString() }
                : item
            ));
            message.success('立项成功');
          }
          setSetupModalVisible(false);
        },
      });
    } catch (error) {
      message.error('请填写必填项');
    }
  };

  const columns = [
    { title: '项目ID', dataIndex: 'id', key: 'id', width: 110, fixed: 'left' as const },
    { title: '客户名称', dataIndex: 'customerName', key: 'customerName', width: 180, fixed: 'left' as const },
    { title: '合作产品', dataIndex: 'cooperationProduct', key: 'cooperationProduct', width: 120 },
    { title: '项目分类', dataIndex: 'projectType', key: 'projectType', width: 100, render: (type: string) => <Tag color={getProjectTypeColor(type)}>{type}</Tag> },
    { title: '立项状态', dataIndex: 'setupStatus', key: 'setupStatus', width: 100, render: (status: string) => (
      <Tag color={status === '已立项' ? 'green' : 'orange'}>{status}</Tag>
    )},
    { title: '合作状态', dataIndex: 'cooperationStatus', key: 'cooperationStatus', width: 120, render: (status: string) => <Tag color={getStatusColor(status)}>{status}</Tag> },
    { title: '项目状态', dataIndex: 'projectStatus', key: 'projectStatus', width: 100 },
    { title: '项目进展', dataIndex: 'projectProgress', key: 'projectProgress', width: 90 },
    { title: '服务等级', dataIndex: 'serviceLevel', key: 'serviceLevel', width: 80, render: (level: string) => {
      const colorMap: Record<string, string> = { '超A': 'red', 'A': 'orange', 'B': 'blue', 'C': 'green' };
      return level ? <Tag color={colorMap[level] || 'default'}>{level}</Tag> : '-';
    }},
    { title: '预估收入', dataIndex: 'projectEstimatedRevenue', key: 'projectEstimatedRevenue', width: 110, render: (val: number) => val ? `¥${(val / 10000).toFixed(0)}万` : '-' },
    { title: '续约目标', dataIndex: 'hasRenewalTarget', key: 'hasRenewalTarget', width: 90, render: (val: boolean) => val ? <Tag color="green">是</Tag> : '-' },
    {
      title: '操作',
      key: 'action',
      width: 280,
      fixed: 'right' as const,
      render: (_: any, record: Project) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleDetail(record)} title="详情">
            详情
          </Button>
          {record.setupStatus === '已立项' && (
            <Button type="link" size="small" icon={<SaveOutlined />} onClick={() => handleFollowUp(record)} title="项目跟进">
              跟进
            </Button>
          )}
          <Button type="link" size="small" onClick={() => handleViewRecords(record)} title="查看跟进记录">
            跟进记录
          </Button>
          {record.setupStatus !== '已立项' && (
            <Button type="primary" size="small" icon={<FileTextOutlined />} onClick={() => handleSetup(record)}>
              立项
            </Button>
          )}
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <PageContainer
      title="项目列表"
      subtitle="管理所有已合作项目和试用项目"
      breadcrumb={[{ label: '项目管理' }, { label: '项目列表' }]}
      action={
        <Button type="primary" icon={<PlusOutlined />} disabled>
          新建项目
        </Button>
      }
    >
      <Tabs activeKey={activeTab} onChange={setActiveTab} style={{ marginBottom: 16 }}>
        <Tabs.TabPane tab="待立项项目" key="pending" />
        <Tabs.TabPane tab="正式项目" key="formal" />
        <Tabs.TabPane tab="试用项目" key="trial" />
      </Tabs>

      <div style={{ marginBottom: 16 }}>
        <Input
          placeholder="搜索客户名称"
          prefix={<SearchOutlined />}
          value={searchName}
          onChange={e => setSearchName(e.target.value)}
          allowClear
          style={{ width: isMobile ? '100%' : 300 }}
        />
      </div>

      {/* 移动端卡片视图 */}
      {isMobile ? (
        <div>
          {filteredData.length === 0 ? (
            <Empty description="暂无数据" />
          ) : (
            filteredData.map(record => (
              <Card
                key={record.id}
                size="small"
                style={{ marginBottom: 12 }}
                title={
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 500 }}>{record.customerName}</span>
                    <Tag color={getProjectTypeColor(record.projectType)}>{record.projectType}</Tag>
                  </div>
                }
              >
                <div style={{ fontSize: 12 }}>
                  <Row gutter={[8, 4]}>
                    <Col span={24}>
                      <span style={{ color: '#999' }}>项目ID：</span>{record.id}
                    </Col>
                    <Col span={24}>
                      <span style={{ color: '#999' }}>合作产品：</span>{record.cooperationProduct}
                    </Col>
                    <Col span={24}>
                      <span style={{ color: '#999' }}>立项状态：</span>
                      <Tag color={record.setupStatus === '已立项' ? 'green' : 'orange'}>{record.setupStatus}</Tag>
                    </Col>
                    <Col span={24}>
                      <span style={{ color: '#999' }}>合作状态：</span>
                      <Tag color={getStatusColor(record.cooperationStatus || '')}>{record.cooperationStatus || '-'}</Tag>
                    </Col>
                    <Col span={24}>
                      <span style={{ color: '#999' }}>项目状态：</span>{record.projectStatus || '-'}
                    </Col>
                    <Col span={24}>
                      <span style={{ color: '#999' }}>预估收入：</span>
                      {record.projectEstimatedRevenue ? `¥${(record.projectEstimatedRevenue / 10000).toFixed(0)}万` : '-'}
                    </Col>
                  </Row>
                </div>
                {/* 移动端功能按钮 */}
                <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #f0f0f0' }}>
                  <Space wrap size={[8, 8]}>
                    <Button type="text" size="small" icon={<EyeOutlined />} onClick={() => handleDetail(record)}>
                      详情
                    </Button>
                    {record.setupStatus === '已立项' && (
                      <Button type="text" size="small" icon={<SaveOutlined />} onClick={() => handleFollowUp(record)}>
                        跟进
                      </Button>
                    )}
                    <Button type="text" size="small" onClick={() => handleViewRecords(record)}>
                      跟进记录
                    </Button>
                    {record.setupStatus !== '已立项' && (
                      <Button type="primary" size="small" icon={<FileTextOutlined />} onClick={() => handleSetup(record)}>
                        立项
                      </Button>
                    )}
                    <Button type="text" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
                      编辑
                    </Button>
                  </Space>
                </div>
              </Card>
            ))
          )}
        </div>
      ) : (
        /* 桌面端表格视图 */
        <Table
          columns={columns}
          dataSource={filteredData}
          rowKey="id"
          loading={loading}
          pagination={{
            total: filteredData.length,
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
          scroll={{ x: 1600 }}
          size="middle"
        />
      )}

      {/* 项目跟进弹窗 */}
      <Modal
        title="项目跟进"
        open={followUpModalVisible}
        onOk={handleFollowUpSubmit}
        onCancel={() => setFollowUpModalVisible(false)}
        width={isMobile ? '95%' : 600}
      >
        <Form form={followUpForm} layout="vertical">
          <Row gutter={isMobile ? [8, 8] : [16, 16]}>
            <Col span={24}>
              <Form.Item label="项目名称">
                <Input disabled value={selectedProject?.customerName} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={isMobile ? [8, 8] : [16, 16]}>
            <Col xs={24} sm={12}>
              <Form.Item name="updateType" label="跟进类型" rules={[{ required: true, message: '请选择跟进类型' }]}>
                <Select placeholder="选择跟进类型" options={updateTypeOptions} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="updateTime" label="跟进时间" rules={[{ required: true, message: '请选择时间' }]}>
                <DatePicker showTime style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={isMobile ? [8, 8] : [16, 16]}>
            <Col span={24}>
              <Form.Item name="updateContent" label="跟进内容" rules={[{ required: true, message: '请填写跟进内容' }]}>
                <Input.TextArea rows={isMobile ? 6 : 4} placeholder="请填写项目跟进情况、进展描述等" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={isMobile ? [8, 8] : [16, 16]}>
            <Col span={24}>
              <Form.Item name="updatePerson" label="跟进人" rules={[{ required: true, message: '请填写跟进人' }]}>
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={isMobile ? [8, 8] : [16, 16]}>
            <Col span={24}>
              <Form.Item name="nextPlan" label="下一步计划">
                <Input.TextArea rows={isMobile ? 4 : 2} placeholder="请填写下一步工作计划" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

            {/* 跟进记录详情弹窗 - 只显示跟进历史 */}
      <Modal
        title="跟进记录"
        open={recordModalVisible}
        onCancel={() => setRecordModalVisible(false)}
        footer={null}
        width={isMobile ? '95%' : 800}
      >
        {selectedRecordProject && (
          <div>
            <Card size="small" style={{ marginBottom: 16, background: '#fafafa' }}>
              <Row gutter={[12, 8]}>
                <Col xs={24} sm={12}>
                  <span style={{ color: '#999' }}>项目ID：</span>
                  <span style={{ fontWeight: 500 }}>{selectedRecordProject.id}</span>
                </Col>
                <Col xs={24} sm={12}>
                  <span style={{ color: '#999' }}>客户名称：</span>
                  <span style={{ fontWeight: 500 }}>{selectedRecordProject.customerName}</span>
                </Col>
              </Row>
            </Card>

            {getProjectRecords(selectedRecordProject.id).length > 0 ? (
              <div>
                {getProjectRecords(selectedRecordProject.id).map((record) => (
                  <Card key={record.id} size="small" style={{ marginBottom: 12 }}>
                    <Row gutter={[8, 4]} justify="space-between" align="top">
                      <Col>
                        <Space>
                          <Tag color="blue">{record.updateType}</Tag>
                          <span style={{ color: '#999', fontSize: 12 }}>{record.updatePerson}</span>
                        </Space>
                      </Col>
                      <Col>
                        <span style={{ color: '#999', fontSize: 12 }}>{record.updateTime}</span>
                      </Col>
                    </Row>
                    <div style={{ marginTop: 8 }}>{record.updateContent}</div>
                    {record.nextPlan && (
                      <div style={{ color: '#52c41a', fontSize: 12, marginTop: 4 }}>
                        <strong>下一步计划：</strong>{record.nextPlan}
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            ) : (
              <Empty description="暂无跟进记录" />
            )}
          </div>
        )}
      </Modal>

      {/* 项目详情弹窗 */}
      <Modal
        title="项目详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>关闭</Button>,
          <Button type="primary" key="edit" icon={<EditOutlined />} onClick={() => {
            setDetailModalVisible(false);
            handleEdit(selectedProject!);
          }}>编辑</Button>
        ]}
        width={900}
      >
        {selectedProject && (
          <div>
            <Descriptions title="基本信息" bordered column={2} size="small">
              <Descriptions.Item label="项目ID">{selectedProject.id}</Descriptions.Item>
              <Descriptions.Item label="项目分类">
                <Tag color={getProjectTypeColor(selectedProject.projectType)}>{selectedProject.projectType}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="立项状态">
                <Tag color={selectedProject.setupStatus === '已立项' ? 'green' : 'orange'}>{selectedProject.setupStatus}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="合作状态">
                <Tag color={getStatusColor(selectedProject.cooperationStatus || '')}>{selectedProject.cooperationStatus || '-'}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="合作产品">{selectedProject.cooperationProduct}</Descriptions.Item>
              <Descriptions.Item label="合作模式">{selectedProject.cooperationMode || '-'}</Descriptions.Item>
              <Descriptions.Item label="项目属性">{selectedProject.projectAttribute || '-'}</Descriptions.Item>
              <Descriptions.Item label="合作形式">{selectedProject.cooperationForm || '-'}</Descriptions.Item>
            </Descriptions>

            <Descriptions title="客户信息" bordered column={2} size="small" style={{ marginTop: 16 }}>
              <Descriptions.Item label="高校名称">{selectedProject.universityName}</Descriptions.Item>
              <Descriptions.Item label="客户名称">{selectedProject.customerName}</Descriptions.Item>
              <Descriptions.Item label="服务等级">
                {selectedProject.serviceLevel ? <Tag color={selectedProject.serviceLevel === '超A' ? 'red' : 'orange'}>{selectedProject.serviceLevel}</Tag> : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="院校分类">{getUniversityInfo(selectedProject.universityName)?.category || '-'}</Descriptions.Item>
              <Descriptions.Item label="二级部门">{getUniversityInfo(selectedProject.universityName)?.secondaryDepartment || '-'}</Descriptions.Item>
              <Descriptions.Item label="渠道类型">{getUniversityInfo(selectedProject.universityName)?.channelType || '-'}</Descriptions.Item>
            </Descriptions>

            <Descriptions title="人员信息" bordered column={2} size="small" style={{ marginTop: 16 }}>
              <Descriptions.Item label="销售负责人">{selectedProject.salesPerson}</Descriptions.Item>
              <Descriptions.Item label="大区经理">{selectedProject.regionalManager}</Descriptions.Item>
              <Descriptions.Item label="部门长">{selectedProject.departmentHead}</Descriptions.Item>
              <Descriptions.Item label="运维经理">{selectedProject.operationsManager || '-'}</Descriptions.Item>
              <Descriptions.Item label="售后经理">{selectedProject.afterSalesManager || '-'}</Descriptions.Item>
            </Descriptions>

            <Descriptions title="商务信息" bordered column={2} size="small" style={{ marginTop: 16 }}>
              <Descriptions.Item label="业务规模">{selectedProject.businessScale || '-'}</Descriptions.Item>
              <Descriptions.Item label="在籍人数">{selectedProject.enrolledCount ? `${selectedProject.enrolledCount.toLocaleString()}人` : '-'}</Descriptions.Item>
              <Descriptions.Item label="项目预估收入">{selectedProject.projectEstimatedRevenue ? `¥${selectedProject.projectEstimatedRevenue.toLocaleString()}` : '-'}</Descriptions.Item>
              <Descriptions.Item label="合同编码">{selectedProject.contractCode || '-'}</Descriptions.Item>
              <Descriptions.Item label="合作开始时间">{selectedProject.cooperationStartTime || '-'}</Descriptions.Item>
              <Descriptions.Item label="协议结束时间">{selectedProject.cooperationEndTime || '-'}</Descriptions.Item>
              <Descriptions.Item label="合作时长">{selectedProject.cooperationDuration ? `${selectedProject.cooperationDuration}年` : '-'}</Descriptions.Item>
              <Descriptions.Item label="续约开始时间">{selectedProject.renewalStartTime || '-'}</Descriptions.Item>
            </Descriptions>

            <Descriptions title="项目状态" bordered column={2} size="small" style={{ marginTop: 16 }}>
              <Descriptions.Item label="项目状态">{selectedProject.projectStatus || '-'}</Descriptions.Item>
              <Descriptions.Item label="项目进展">{selectedProject.projectProgress || '-'}</Descriptions.Item>
              <Descriptions.Item label="重点筛查">{selectedProject.isKeyCheck ? '是' : '否'}</Descriptions.Item>
              <Descriptions.Item label="期望上线时间">{selectedProject.expectedOnlineTime || '-'}</Descriptions.Item>
            </Descriptions>

            <Descriptions title="续约信息" bordered column={2} size="small" style={{ marginTop: 16 }}>
              <Descriptions.Item label="续约目标">{selectedProject.hasRenewalTarget ? '是' : '否'}</Descriptions.Item>
              <Descriptions.Item label="续约目标分类">{selectedProject.renewalTargetType || '-'}</Descriptions.Item>
              <Descriptions.Item label="续约类型">{selectedProject.renewalType || '-'}</Descriptions.Item>
              <Descriptions.Item label="续约状态">{selectedProject.renewalStatus || '-'}</Descriptions.Item>
            </Descriptions>

            {/* 跟进记录 */}
            {getProjectRecords(selectedProject.id).length > 0 && (
              <>
                <h4 style={{ marginTop: 24, marginBottom: 8 }}>跟进记录</h4>
                <Timeline>
                  {getProjectRecords(selectedProject.id).slice(0, 3).map(record => (
                    <Timeline.Item key={record.id} color="blue">
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Tag color="blue">{record.updateType}</Tag>
                        <span style={{ color: '#999', fontSize: 12 }}>{record.updateTime}</span>
                      </div>
                      <p style={{ margin: '8px 0' }}>{record.updateContent}</p>
                      <p style={{ margin: 0, color: '#666', fontSize: 12 }}>跟进人：{record.updatePerson}</p>
                    </Timeline.Item>
                  ))}
                </Timeline>
              </>
            )}
          </div>
        )}
      </Modal>

      {/* 编辑/新建项目弹窗 - 简化版 */}
      <Modal
        title={editingRecord ? '编辑项目' : '新建项目'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={isMobile ? '95%' : 800}
      >
        <Form form={form} layout="vertical">
          {/* 项目ID */}
          <Row gutter={isMobile ? [8, 8] : [16, 16]}>
            <Col xs={24} sm={12}>
              <Form.Item name="id" label="项目ID" initialValue={editingRecord?.id}>
                <Input placeholder="输入项目ID" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="projectType" label="项目分类">
                <Select placeholder="选择项目分类" options={[
                  { value: '正式项目', label: '正式项目' },
                  { value: '试用项目', label: '试用项目' },
                ]} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={isMobile ? [8, 8] : [16, 16]}>
            <Col xs={24} sm={12}>
              <Form.Item name="submitTime" label="提交立项时间">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="expectedOnlineTime" label="期望上线时间">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={isMobile ? [8, 8] : [16, 16]}>
            <Col xs={24} sm={12}>
              <Form.Item name="contractCode" label="合同编码">
                <Input placeholder="输入合同编码" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="projectEstimatedRevenue" label="项目预估收入">
                <InputNumber style={{ width: '100%' }} placeholder="输入预估收入" min={0} formatter={value => `${value}元`} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={isMobile ? [8, 8] : [16, 16]}>
            <Col xs={24} sm={12}>
              <Form.Item name="cooperationStartTime" label="合作开始时间">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="cooperationEndTime" label="协议结束时间">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={isMobile ? [8, 8] : [16, 16]}>
            <Col xs={24} sm={12}>
              <Form.Item name="cooperationDuration" label="合作时长（年）">
                <InputNumber style={{ width: '100%' }} placeholder="输入合作时长" min={0} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="renewalStartTime" label="续约开始时间">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={isMobile ? [8, 8] : [16, 16]}>
            <Col xs={24} sm={12}>
              <Form.Item name="cooperationStatus" label="合作状态">
                <Select placeholder="选择合作状态" options={[
                  { value: '合作中', label: '合作中' },
                  { value: '关闭结项保留', label: '关闭结项保留' },
                  { value: '关闭结项下线', label: '关闭结项下线' },
                  { value: '流失结项保留', label: '流失结项保留' },
                  { value: '流失结项下线', label: '流失结项下线' },
                ]} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="isKeyCheck" label="重点筛查" valuePropName="checked">
                <Switch checkedChildren="是" unCheckedChildren="否" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={isMobile ? [8, 8] : [16, 16]}>
            <Col xs={24} sm={12}>
              <Form.Item name="projectStatus" label="项目状态">
                <Select mode="multiple" placeholder="选择项目状态" options={[
                  { value: '未投产', label: '未投产' },
                  { value: '已投产', label: '已投产' },
                  { value: '已验收', label: '已验收' },
                  { value: '未验收', label: '未验收' },
                  { value: '无', label: '无（关闭+流失）' },
                ]} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="projectProgress" label="项目进展">
                <Select placeholder="选择项目进展" options={[
                  { value: '开发中', label: '开发中' },
                  { value: '运维中', label: '运维中' },
                  { value: '数据准备', label: '数据准备' },
                  { value: '停用', label: '停用' },
                ]} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* 立项弹窗 */}
      <Modal
        title="项目立项"
        open={setupModalVisible}
        onOk={handleSetupSubmit}
        onCancel={() => setSetupModalVisible(false)}
        width={isMobile ? '95%' : 500}
      >
        <Form form={setupForm} layout="vertical">
          <Form.Item label="客户名称">
            <Input disabled value={selectedProject?.customerName} />
          </Form.Item>
          <Form.Item label="合作产品">
            <Input disabled value={selectedProject?.cooperationProduct} />
          </Form.Item>
          <Row gutter={isMobile ? [8, 8] : [16, 16]}>
            <Col span={isMobile ? 24 : 12}>
              <Form.Item name="operationsManager" label="运维经理" rules={[{ required: true, message: '请选择运维经理' }]}>
                <TreeSelect
                  showSearch
                  style={{ width: '100%' }}
                  placeholder="请选择运维经理"
                  treeData={userTreeData}
                  treeDefaultExpandAll
                  allowClear
                />
              </Form.Item>
            </Col>
            <Col span={isMobile ? 24 : 12}>
              <Form.Item name="afterSalesManager" label="售后负责人" rules={[{ required: true, message: '请选择售后负责人' }]}>
                <TreeSelect
                  showSearch
                  style={{ width: '100%' }}
                  placeholder="请选择售后负责人"
                  treeData={userTreeData}
                  treeDefaultExpandAll
                  allowClear
                />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default ProjectListPage;
