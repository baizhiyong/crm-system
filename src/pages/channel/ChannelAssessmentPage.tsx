import React, { useState, useEffect } from 'react';
import {
  Table, Button, Modal, Form, Input, Select, Space, Tag, message, Card, Descriptions,
  Row, Col, Divider, DatePicker, Timeline, Typography, InputNumber, TableColumnsType
} from 'antd';
import {
  PlusOutlined, EditOutlined, SearchOutlined, EyeOutlined, CheckCircleOutlined, StopOutlined
} from '@ant-design/icons';
import { useMediaQuery } from 'react-responsive';
import dayjs from 'dayjs';
import PageContainer from '@/components/common/PageContainer';
import { apiService } from '@/services/mockData';
import { ChannelAssessmentTarget, ChannelPartner, AssessmentProjectItem, ChannelCollaborationOrder, ChannelTrainingPlan } from '@/types';

const { Text } = Typography;
const { TextArea } = Input;

const ChannelAssessmentPage: React.FC = () => {
  const [data, setData] = useState<ChannelAssessmentTarget[]>([]);
  const [partners, setPartners] = useState<ChannelPartner[]>([]);
  const [collaborationOrders, setCollaborationOrders] = useState<ChannelCollaborationOrder[]>([]);
  const [trainingPlans, setTrainingPlans] = useState<ChannelTrainingPlan[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<ChannelAssessmentTarget | null>(null);
  const [editingRecord, setEditingRecord] = useState<ChannelAssessmentTarget | null>(null);
  const [form] = Form.useForm();
  const [searchStatus, setSearchStatus] = useState<string | undefined>();
  const [searchKeyword, setSearchKeyword] = useState<string>('');

  // 项目配置列表（编辑时使用）
  const [projectItems, setProjectItems] = useState<AssessmentProjectItem[]>([]);

  // 响应式布局检测
  const isMobile = useMediaQuery({ query: '(max-width: 768px)' });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [targetData, partnerData, collabData, trainingData] = await Promise.all([
        apiService.getChannelAssessmentTargets(),
        apiService.getChannelPartners(),
        apiService.getChannelCollaborationOrders(),
        apiService.getChannelTrainingPlans()
      ]);
      setData(targetData);
      setPartners(partnerData);
      setCollaborationOrders(collabData);
      setTrainingPlans(trainingData);
    } catch (error) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingRecord(null);
    form.resetFields();
    setProjectItems([]);
    form.setFieldsValue({
      channelEvaluation: 'continue',
      projectYear: dayjs().year().toString(),
    });
    setModalVisible(true);
  };

  const handleEdit = (record: ChannelAssessmentTarget) => {
    setEditingRecord(record);
    // 根据渠道ID获取该渠道的协同订单和培训计划作为可选项目
    const partnerCollaborations = collaborationOrders.filter(c => c.channelPartnerId === record.channelPartnerId);
    const partnerTrainings = trainingPlans.filter(t => t.channelPartnerId === record.channelPartnerId);

    // 生成项目列表
    const items: AssessmentProjectItem[] = [];
    partnerCollaborations.forEach((collab, idx) => {
      items.push({
        id: `proj_collab_${collab.id}`,
        projectName: `${collab.projectName || '协同项目'}-${collab.customerName || ''}`,
        projectRevenue: collab.projectRevenue || 0,
        configuredAmount: record.projectItems?.find(i => i.id === `proj_collab_${collab.id}`)?.configuredAmount || 0,
        configuredRatio: record.projectItems?.find(i => i.id === `proj_collab_${collab.id}`)?.configuredRatio || 0,
      });
    });

    setProjectItems(items);
    form.setFieldsValue({
      ...record,
      evaluationDate: record.evaluationDate ? dayjs(record.evaluationDate) : undefined,
    });
    setModalVisible(true);
  };

  const handleViewDetail = (record: ChannelAssessmentTarget) => {
    setSelectedRecord(record);
    setDetailVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const submitData = {
        ...values,
        evaluationDate: values.evaluationDate?.format('YYYY-MM-DD'),
      };

      // 计算总配置金额
      const totalAmount = projectItems.reduce((sum, item) => sum + (item.configuredAmount || 0), 0);

      if (editingRecord) {
        setData(data.map(item =>
          item.id === editingRecord.id ? {
            ...item,
            ...submitData,
            projectItems,
            shareAmount: totalAmount,
            updateTime: new Date().toISOString()
          } : item
        ));
        message.success('更新成功');
      } else {
        const partner = partners.find(p => p.id === values.channelPartnerId);
        const newRecord: ChannelAssessmentTarget = {
          ...submitData,
          id: `assess_${Date.now()}`,
          channelPartnerName: partner?.channelName || '',
          channelPartnerType: partner?.channelType || '',
          region: partner?.region || '',
          projectItems,
          shareAmount: totalAmount,
          collaborationInfo: {
            collaborationCount: collaborationOrders.filter(c => c.channelPartnerId === values.channelPartnerId).length,
            collaborationRecords: collaborationOrders
              .filter(c => c.channelPartnerId === values.channelPartnerId)
              .flatMap(c => c.collaborationRecords.map(r => ({
                collaborationDate: r.recordTime,
                collaborationContent: r.recordContent,
                collaborationPerson: r.recordPerson,
              }))),
          },
          trainingInfo: {
            trainingCount: trainingPlans.filter(t => t.channelPartnerId === values.channelPartnerId).length,
            trainingRecords: trainingPlans
              .filter(t => t.channelPartnerId === values.channelPartnerId)
              .map(t => ({
                trainingDate: t.planDate || '',
                trainingTheme: t.trainingTheme,
                trainer: t.trainer,
                participants: t.participantAttendance?.flatMap(p => p.participants.map(pp => pp.name)) || [],
              })),
          },
          createTime: new Date().toISOString(),
          updateTime: new Date().toISOString(),
        };
        setData([newRecord, ...data]);
        message.success('创建成功');
      }
      setModalVisible(false);
    } catch (error) {
      console.error('表单验证失败:', error);
      message.error('表单验证失败，请检查必填项');
    }
  };

  // 更新项目配置
  const updateProjectItem = (id: string, field: keyof AssessmentProjectItem, value: number) => {
    setProjectItems(prev => prev.map(item =>
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  // 过滤数据
  const filteredData = data.filter(item => {
    if (searchStatus && item.channelEvaluation !== searchStatus) return false;
    if (searchKeyword) {
      const kw = searchKeyword.toLowerCase();
      return (
        item.channelPartnerName?.toLowerCase().includes(kw) ||
        item.contractCode?.toLowerCase().includes(kw) ||
        item.targetCustomer?.toLowerCase().includes(kw) ||
        item.projectName?.toLowerCase().includes(kw)
      );
    }
    return true;
  });

  // 获取渠道评估选项（基于合作伙伴数据）
  const partnerOptions = partners.map(p => ({
    label: `${p.channelName} (${p.region})`,
    value: p.id,
    channelName: p.channelName,
    channelType: p.channelType,
    region: p.region,
  }));

  // 获取选中渠道的目标客户选项
  const getTargetCustomerOptions = (partnerId: string) => {
    const collaborations = collaborationOrders.filter(c => c.channelPartnerId === partnerId);
    const customers = [...new Set(collaborations.map(c => c.customerName).filter(Boolean))];
    return customers.map(c => ({ label: c, value: c }));
  };

  // 获取选中渠道的项目选项
  const getProjectNameOptions = (partnerId: string, customerName?: string) => {
    let collaborations = collaborationOrders.filter(c => c.channelPartnerId === partnerId);
    if (customerName) {
      collaborations = collaborations.filter(c => c.customerName === customerName);
    }
    const projects = [...new Set(collaborations.map(c => c.projectName).filter(Boolean))];
    return projects.map(p => ({ label: p, value: p }));
  };

  // 列表字段
  const columns: TableColumnsType<ChannelAssessmentTarget> = [
    {
      title: '合同编号',
      dataIndex: 'contractCode',
      key: 'contractCode',
      width: 140,
      render: (text: string, record: ChannelAssessmentTarget) => (
        <a onClick={() => handleViewDetail(record)}>{text || '-'}</a>
      ),
    },
    {
      title: '渠道名称',
      dataIndex: 'channelPartnerName',
      key: 'channelPartnerName',
      width: 150,
      ellipsis: true,
    },
    {
      title: '渠道类型',
      dataIndex: 'channelPartnerType',
      key: 'channelPartnerType',
      width: 100,
      render: (type: string) => <Tag>{type || '-'}</Tag>,
    },
    {
      title: '所属区域',
      dataIndex: 'region',
      key: 'region',
      width: 100,
    },
    {
      title: '目标客户',
      dataIndex: 'targetCustomer',
      key: 'targetCustomer',
      width: 120,
      ellipsis: true,
    },
    {
      title: '项目名称',
      dataIndex: 'projectName',
      key: 'projectName',
      width: 150,
      ellipsis: true,
    },
    {
      title: '项目收入',
      dataIndex: 'projectRevenue',
      key: 'projectRevenue',
      width: 100,
      render: (value: number) => value ? `¥${value.toLocaleString()}` : '-',
    },
    {
      title: '项目年度',
      dataIndex: 'projectYear',
      key: 'projectYear',
      width: 90,
    },
    {
      title: '项目状态',
      dataIndex: 'projectStatus',
      key: 'projectStatus',
      width: 100,
      render: (status: string) => {
        const colorMap: Record<string, string> = {
          '初步接触': 'default',
          '深度拜访': 'blue',
          '产品演示': 'cyan',
          '实施方案': 'geekblue',
          '招投标': 'purple',
          '成单': 'green',
          '已回款': 'success',
          '丢单关闭': 'red',
        };
        return <Tag color={colorMap[status] || 'default'}>{status || '-'}</Tag>;
      },
    },
    {
      title: '渠道评估',
      dataIndex: 'channelEvaluation',
      key: 'channelEvaluation',
      width: 110,
      render: (evaluation: string) => {
        if (evaluation === 'continue') {
          return <Tag color="green" icon={<CheckCircleOutlined />}>继续合作</Tag>;
        } else if (evaluation === 'exit') {
          return <Tag color="red" icon={<StopOutlined />}>无效退出</Tag>;
        }
        return '-';
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      fixed: isMobile ? undefined : 'right' as const,
      render: (_: unknown, record: ChannelAssessmentTarget) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
            详情
          </Button>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
        </Space>
      ),
    },
  ];

  // 移动端简化列
  const mobileColumns: TableColumnsType<ChannelAssessmentTarget> = [
    { title: '合同编号', dataIndex: 'contractCode', key: 'contractCode' },
    { title: '渠道评估', dataIndex: 'channelEvaluation', key: 'channelEvaluation', render: (v: string) => v === 'continue' ? '继续合作' : '无效退出' },
  ];

  // 计算统计数据
  const totalAssessment = data.length;
  const continueCount = data.filter(d => d.channelEvaluation === 'continue').length;
  const exitCount = data.filter(d => d.channelEvaluation === 'exit').length;

  return (
    <PageContainer title="考核管理">
      <Card>
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={isMobile ? 12 : 4}>
            <Text type="secondary">考核总数</Text>
            <div style={{ fontSize: 24, fontWeight: 'bold' }}>{totalAssessment}</div>
          </Col>
          <Col span={isMobile ? 12 : 4}>
            <Text type="secondary">继续合作</Text>
            <div style={{ fontSize: 24, fontWeight: 'bold', color: '#52c41a' }}>{continueCount}</div>
          </Col>
          <Col span={isMobile ? 12 : 4}>
            <Text type="secondary">无效退出</Text>
            <div style={{ fontSize: 24, fontWeight: 'bold', color: '#ff4d4f' }}>{exitCount}</div>
          </Col>
          <Col span={isMobile ? 12 : 4}>
            <Text type="secondary">总收入</Text>
            <div style={{ fontSize: 24, fontWeight: 'bold' }}>
              ¥{data.reduce((sum, d) => sum + (d.projectRevenue || 0), 0).toLocaleString()}
            </div>
          </Col>
        </Row>

        <Space style={{ marginBottom: 16 }} wrap>
          <Select
            placeholder="渠道评估"
            allowClear
            style={{ width: isMobile ? '100%' : 120 }}
            value={searchStatus}
            onChange={setSearchStatus}
            options={[
              { value: 'continue', label: '继续合作' },
              { value: 'exit', label: '无效退出' },
            ]}
          />
          <Input
            placeholder="搜索关键词"
            allowClear
            style={{ width: isMobile ? '100%' : 200 }}
            value={searchKeyword}
            onChange={e => setSearchKeyword(e.target.value)}
            prefix={<SearchOutlined />}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            新建考核
          </Button>
        </Space>

        <Table
          columns={isMobile ? mobileColumns : columns}
          dataSource={filteredData}
          rowKey="id"
          loading={loading}
          scroll={{ x: isMobile ? undefined : 1400 }}
          pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `共 ${total} 条` }}
        />
      </Card>

      {/* 新建/编辑弹窗 */}
      <Modal
        title={editingRecord ? '编辑考核' : '新建考核'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={handleSubmit}
        width={isMobile ? '95%' : 800}
      >
        <Form form={form} layout="vertical">
          <Divider orientation="left">基本信息</Divider>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="contractCode" label="合同编号" rules={[{ required: true, message: '请输入合同编号' }]}>
                <Input placeholder="请输入合同编号" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="channelPartnerId" label="渠道" rules={[{ required: true, message: '请选择渠道' }]}>
                <Select
                  showSearch
                  placeholder="请选择渠道"
                  options={partnerOptions}
                  onChange={() => {
                    form.setFieldsValue({ targetCustomer: undefined, projectName: undefined });
                  }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="targetCustomer" label="目标客户" rules={[{ required: true, message: '请选择目标客户' }]}>
                <Select
                  showSearch
                  placeholder="请选择目标客户"
                  options={getTargetCustomerOptions(form.getFieldValue('channelPartnerId'))}
                  onChange={() => form.setFieldsValue({ projectName: undefined })}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="projectName" label="项目名称" rules={[{ required: true, message: '请选择项目' }]}>
                <Select
                  showSearch
                  placeholder="请选择项目"
                  options={getProjectNameOptions(
                    form.getFieldValue('channelPartnerId'),
                    form.getFieldValue('targetCustomer')
                  )}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="projectRevenue" label="项目收入" rules={[{ required: true, message: '请输入项目收入' }]}>
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="请输入项目收入"
                  formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={value => value!.replace(/¥\s?|(,*)/g, '') as unknown as number}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="projectYear" label="项目年度" rules={[{ required: true, message: '请选择项目年度' }]}>
                <Select placeholder="请选择项目年度">
                  {[dayjs().year(), dayjs().year() - 1, dayjs().year() - 2].map(y => (
                    <Select.Option key={y} value={y.toString()}>{y}年</Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="projectStatus" label="项目状态" rules={[{ required: true, message: '请选择项目状态' }]}>
                <Select placeholder="请选择项目状态">
                  <Select.Option value="初步接触">初步接触</Select.Option>
                  <Select.Option value="深度拜访">深度拜访</Select.Option>
                  <Select.Option value="产品演示">产品演示</Select.Option>
                  <Select.Option value="实施方案">实施方案</Select.Option>
                  <Select.Option value="招投标">招投标</Select.Option>
                  <Select.Option value="成单">成单</Select.Option>
                  <Select.Option value="已回款">已回款</Select.Option>
                  <Select.Option value="丢单关闭">丢单关闭</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="shareRatio" label="分成比例">
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="请输入分成比例"
                  suffix="%"
                  min={0}
                  max={100}
                />
              </Form.Item>
            </Col>
          </Row>

          {/* 项目配置列表 */}
          <Divider orientation="left">项目金额配置</Divider>
          <Text type="secondary" style={{ display: 'block', marginBottom: 8 }}>
            编辑时可配置该渠道商各项目的金额
          </Text>
          {projectItems.length > 0 ? (
            <Table
              dataSource={projectItems}
              rowKey="id"
              size="small"
              pagination={false}
              columns={[
                { title: '项目名称', dataIndex: 'projectName', key: 'projectName' },
                {
                  title: '项目收入',
                  dataIndex: 'projectRevenue',
                  key: 'projectRevenue',
                  render: (v: number) => `¥${v.toLocaleString()}`
                },
                {
                  title: '配置金额',
                  dataIndex: 'configuredAmount',
                  key: 'configuredAmount',
                  width: 150,
                  render: (v: number, record: AssessmentProjectItem) => (
                    <InputNumber
                      value={v}
                      onChange={(value) => updateProjectItem(record.id, 'configuredAmount', value || 0)}
                      formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                      parser={value => value!.replace(/¥\s?|(,*)/g, '') as unknown as number}
                    />
                  )
                },
                {
                  title: '配置比例',
                  dataIndex: 'configuredRatio',
                  key: 'configuredRatio',
                  width: 100,
                  render: (v: number, record: AssessmentProjectItem) => (
                    <InputNumber
                      value={v}
                      onChange={(value) => updateProjectItem(record.id, 'configuredRatio', value || 0)}
                      suffix="%"
                      min={0}
                      max={100}
                    />
                  )
                },
              ]}
            />
          ) : (
            <Text type="secondary">选择渠道后，此处将显示该渠道商的项目列表</Text>
          )}

          <Divider orientation="left">渠道评估</Divider>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="channelEvaluation" label="评估结果" rules={[{ required: true, message: '请选择评估结果' }]}>
                <Select placeholder="请选择评估结果">
                  <Select.Option value="continue">
                    <Tag color="green" icon={<CheckCircleOutlined />}>继续合作</Tag>
                  </Select.Option>
                  <Select.Option value="exit">
                    <Tag color="red" icon={<StopOutlined />}>无效退出</Tag>
                  </Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="evaluationDate" label="评估日期">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="evaluationRemark" label="评估备注">
            <TextArea rows={3} placeholder="请输入评估备注" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 详情弹窗 */}
      <Modal
        title="考核详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailVisible(false)}>关闭</Button>,
          <Button key="edit" type="primary" icon={<EditOutlined />} onClick={() => {
            setDetailVisible(false);
            handleEdit(selectedRecord!);
          }}>
            编辑
          </Button>,
        ]}
        width={isMobile ? '95%' : 900}
      >
        {selectedRecord && (
          <div>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="合同编号">{selectedRecord.contractCode || '-'}</Descriptions.Item>
              <Descriptions.Item label="项目年度">{selectedRecord.projectYear || '-'}</Descriptions.Item>
              <Descriptions.Item label="渠道名称">{selectedRecord.channelPartnerName || '-'}</Descriptions.Item>
              <Descriptions.Item label="渠道类型">
                <Tag>{selectedRecord.channelPartnerType || '-'}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="所属区域">{selectedRecord.region || '-'}</Descriptions.Item>
              <Descriptions.Item label="项目状态">
                <Tag color={
                  selectedRecord.projectStatus === '已回款' ? 'success' :
                  selectedRecord.projectStatus === '成单' ? 'green' :
                  selectedRecord.projectStatus === '丢单关闭' ? 'red' : 'blue'
                }>
                  {selectedRecord.projectStatus || '-'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="目标客户">{selectedRecord.targetCustomer || '-'}</Descriptions.Item>
              <Descriptions.Item label="项目名称">{selectedRecord.projectName || '-'}</Descriptions.Item>
              <Descriptions.Item label="项目收入">
                <Text strong>{selectedRecord.projectRevenue ? `¥${selectedRecord.projectRevenue.toLocaleString()}` : '-'}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="分成比例">
                {selectedRecord.shareRatio ? `${selectedRecord.shareRatio}%` : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="分成金额">
                <Text strong style={{ color: '#1890ff' }}>
                  {selectedRecord.shareAmount ? `¥${selectedRecord.shareAmount.toLocaleString()}` : '-'}
                </Text>
              </Descriptions.Item>
            </Descriptions>

            {/* 渠道评估结果 */}
            <Divider orientation="left">渠道评估</Divider>
            <Row gutter={16}>
              <Col span={12}>
                <Card size="small">
                  <Text type="secondary">评估结果</Text>
                  <div style={{ marginTop: 8 }}>
                    {selectedRecord.channelEvaluation === 'continue' ? (
                      <Tag color="green" icon={<CheckCircleOutlined />} style={{ fontSize: 16 }}>
                        继续合作
                      </Tag>
                    ) : (
                      <Tag color="red" icon={<StopOutlined />} style={{ fontSize: 16 }}>
                        无效退出
                      </Tag>
                    )}
                  </div>
                </Card>
              </Col>
              <Col span={12}>
                <Card size="small">
                  <Text type="secondary">评估信息</Text>
                  <div style={{ marginTop: 8 }}>
                    <Text>评估人：{selectedRecord.evaluator || '-'}</Text>
                    <br />
                    <Text>评估日期：{selectedRecord.evaluationDate || '-'}</Text>
                  </div>
                </Card>
              </Col>
            </Row>
            {selectedRecord.evaluationRemark && (
              <Card size="small" style={{ marginTop: 8 }}>
                <Text type="secondary">评估备注：</Text>
                <p>{selectedRecord.evaluationRemark}</p>
              </Card>
            )}

            {/* 分成比例 */}
            {selectedRecord.shareRatio && (
              <>
                <Divider orientation="left">分成比例设定</Divider>
                <Row gutter={16}>
                  <Col span={12}>
                    <Card size="small">
                      <Text type="secondary">分成比例</Text>
                      <div style={{ fontSize: 24, fontWeight: 'bold', color: '#1890ff' }}>
                        {selectedRecord.shareRatio}%
                      </div>
                    </Card>
                  </Col>
                  <Col span={12}>
                    <Card size="small">
                      <Text type="secondary">分成金额</Text>
                      <div style={{ fontSize: 24, fontWeight: 'bold', color: '#52c41a' }}>
                        ¥{selectedRecord.shareAmount?.toLocaleString() || 0}
                      </div>
                    </Card>
                  </Col>
                </Row>
              </>
            )}

            {/* 协同信息 */}
            {selectedRecord.collaborationInfo && selectedRecord.collaborationInfo.collaborationRecords.length > 0 && (
              <>
                <Divider orientation="left">
                  协同信息
                  <Tag color="blue" style={{ marginLeft: 8 }}>
                    共{selectedRecord.collaborationInfo.collaborationCount}次
                  </Tag>
                </Divider>
                <Timeline
                  items={selectedRecord.collaborationInfo.collaborationRecords.slice(0, 5).map((record, idx) => ({
                    color: 'blue',
                    children: (
                      <div>
                        <Text strong>{record.collaborationDate}</Text>
                        <Text type="secondary"> - {record.collaborationPerson}</Text>
                        <br />
                        <Text>{record.collaborationContent}</Text>
                      </div>
                    ),
                  }))}
                />
              </>
            )}

            {/* 培训信息 */}
            {selectedRecord.trainingInfo && selectedRecord.trainingInfo.trainingRecords.length > 0 && (
              <>
                <Divider orientation="left">
                  培训信息
                  <Tag color="green" style={{ marginLeft: 8 }}>
                    共{selectedRecord.trainingInfo.trainingCount}次
                  </Tag>
                </Divider>
                <Timeline
                  items={selectedRecord.trainingInfo.trainingRecords.slice(0, 5).map((record, idx) => ({
                    color: 'green',
                    children: (
                      <div>
                        <Text strong>{record.trainingDate}</Text>
                        <Text type="secondary"> - {record.trainer}</Text>
                        <br />
                        <Text>{record.trainingTheme}</Text>
                        <br />
                        <Text type="secondary">
                          参训人员：{record.participants.join('、')}
                        </Text>
                      </div>
                    ),
                  }))}
                />
              </>
            )}
          </div>
        )}
      </Modal>
    </PageContainer>
  );
};

export default ChannelAssessmentPage;
