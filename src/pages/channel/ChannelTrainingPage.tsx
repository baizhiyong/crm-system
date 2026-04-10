import React, { useState, useEffect } from 'react';
import {
  Table, Button, Modal, Form, Input, Select, Space, Tag, message, Card, Descriptions,
  Row, Col, Divider, DatePicker, Timeline, Typography, Checkbox, Empty
} from 'antd';
import {
  PlusOutlined, EditOutlined, SearchOutlined, EyeOutlined, BookOutlined,
  CheckCircleOutlined, CloseCircleOutlined, TeamOutlined
} from '@ant-design/icons';
import { useMediaQuery } from 'react-responsive';
import dayjs from 'dayjs';
import PageContainer from '@/components/common/PageContainer';
import { apiService } from '@/services/mockData';
import { ChannelTrainingPlan, ChannelTrainingRecord, ChannelPartner } from '@/types';

const { Text } = Typography;
const { TextArea } = Input;

// 参训人员接口
interface ParticipantAttendance {
  partnerId: string;
  partnerName: string;
  participants: { name: string; attendance?: 'attended' | 'absent' }[];
}

// 培训状态映射
const statusMap: Record<string, { color: string; text: string }> = {
  planned: { color: 'default', text: '计划中' },
  executing: { color: 'processing', text: '执行中' },
  completed: { color: 'success', text: '已完成' },
  cancelled: { color: 'error', text: '已取消' },
};

const ChannelTrainingPage: React.FC = () => {
  const [data, setData] = useState<ChannelTrainingPlan[]>([]);
  const [partners, setPartners] = useState<ChannelPartner[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [recordModalVisible, setRecordModalVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<ChannelTrainingPlan | null>(null);
  const [editingRecord, setEditingRecord] = useState<ChannelTrainingPlan | null>(null);
  const [form] = Form.useForm();
  const [recordForm] = Form.useForm();
  const [searchStatus, setSearchStatus] = useState<string | undefined>();
  const [searchPartner, setSearchPartner] = useState<string | undefined>();

  // 参训人员列表
  const [participants, setParticipants] = useState<ParticipantAttendance[]>([]);
  const [selectedRegions, setSelectedRegions] = useState<string[]>([]);

  // 渠道选择弹窗状态
  const [channelSelectVisible, setChannelSelectVisible] = useState(false);
  const [channelSearchRegion, setChannelSearchRegion] = useState<string | undefined>();
  const [channelSearchKeyword, setChannelSearchKeyword] = useState<string>('');
  const [tempSelectedPartnerIds, setTempSelectedPartnerIds] = useState<string[]>([]);

  // 响应式布局检测
  const isMobile = useMediaQuery({ query: '(max-width: 768px)' });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [trainingData, partnerData] = await Promise.all([
        apiService.getChannelTrainingPlans(),
        apiService.getChannelPartners()
      ]);
      setData(trainingData);
      setPartners(partnerData);
    } catch (error) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingRecord(null);
    form.resetFields();
    setParticipants([]);
    setSelectedRegions([]);
    setTempSelectedPartnerIds([]);
    form.setFieldsValue({
      status: 'planned',
      trainingMethod: 'offline',
      planDate: dayjs().add(7, 'day'),
    });
    setModalVisible(true);
  };

  const handleEdit = (record: ChannelTrainingPlan) => {
    setEditingRecord(record);
    form.setFieldsValue({
      ...record,
      planDate: record.planDate ? dayjs(record.planDate) : undefined,
      actualDate: record.actualDate ? dayjs(record.actualDate) : undefined,
    });
    // 恢复参训人员
    if (record.participantAttendance) {
      setParticipants(record.participantAttendance);
      setTempSelectedPartnerIds(record.participantAttendance.map((pa: ParticipantAttendance) => pa.partnerId));
      const regions = [...new Set(partners.filter(p => record.participantAttendance?.some((pa: ParticipantAttendance) => pa.partnerId === p.id)).map(p => p.region))];
      setSelectedRegions(regions);
    } else {
      setParticipants([]);
      setSelectedRegions([]);
      setTempSelectedPartnerIds([]);
    }
    setModalVisible(true);
  };

  const handleViewDetail = (record: ChannelTrainingPlan) => {
    setSelectedRecord(record);
    setDetailVisible(true);
  };

  // 打开渠道选择弹窗
  const handleOpenChannelSelect = () => {
    // 初始化已选中的渠道ID
    setTempSelectedPartnerIds(participants.map(p => p.partnerId));
    setChannelSearchRegion(undefined);
    setChannelSearchKeyword('');
    setChannelSelectVisible(true);
  };

  // 确认选择渠道
  const handleConfirmChannelSelect = () => {
    const newParticipants: ParticipantAttendance[] = [];
    tempSelectedPartnerIds.forEach(partnerId => {
      const partner = partners.find(p => p.id === partnerId);
      if (partner) {
        const existing = participants.find(p => p.partnerId === partnerId);
        newParticipants.push({
          partnerId: partner.id,
          partnerName: partner.channelName,
          participants: existing?.participants || [{ name: '' }],
        });
      }
    });
    setParticipants(newParticipants);
    setChannelSelectVisible(false);
  };

  // 过滤后的渠道列表（用于弹窗选择）
  const filteredPartners = partners.filter(p => {
    if (channelSearchRegion && p.region !== channelSearchRegion) return false;
    if (channelSearchKeyword && !p.channelName.toLowerCase().includes(channelSearchKeyword.toLowerCase())) return false;
    return true;
  });

  // 更新某个渠道的参训人员
  const updateParticipant = (partnerId: string, names: string[]) => {
    setParticipants(prev => prev.map(p =>
      p.partnerId === partnerId
        ? { ...p, participants: names.map(name => ({ name })) }
        : p
    ));
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const submitData = {
        ...values,
        planDate: values.planDate?.format('YYYY-MM-DD') || undefined,
        actualDate: values.actualDate?.format('YYYY-MM-DD') || undefined,
        participantAttendance: participants,
        // 生成参训伙伴名称汇总
        channelPartnerName: participants.map(p => p.partnerName).join('、'),
      };

      if (editingRecord) {
        setData(data.map(item =>
          item.id === editingRecord.id ? { ...item, ...submitData, updateTime: new Date().toISOString() } : item
        ));
        message.success('更新成功');
      } else {
        const newRecord: ChannelTrainingPlan = {
          ...submitData,
          id: `train_${Date.now()}`,
          planCode: `PX${dayjs().format('YYYYMM')}-${String(data.length + 1).padStart(3, '0')}`,
          channelPartnerType: participants[0] ? partners.find(p => p.id === participants[0].partnerId)?.channelType || '' : '',
          trainingRecords: [],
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

  const handleAddRecord = () => {
    recordForm.resetFields();
    recordForm.setFieldsValue({
      trainingDate: dayjs(),
      effectEvaluation: 'good',
      needRetraining: false,
    });
    setRecordModalVisible(true);
  };

  const handleRecordSubmit = async () => {
    try {
      const values = await recordForm.validateFields();
      if (!selectedRecord) return;

      const newRecord: ChannelTrainingRecord = {
        ...values,
        trainingDate: values.trainingDate?.format('YYYY-MM-DD') || '',
        id: `trecord_${Date.now()}`,
        planId: selectedRecord.id,
        recordedBy: '当前用户',
        recordTime: new Date().toISOString(),
      };

      const updatedRecord = {
        ...selectedRecord,
        trainingRecords: [...selectedRecord.trainingRecords, newRecord],
        status: values.effectEvaluation === 'excellent' || values.effectEvaluation === 'good' ? 'completed' : 'executing',
        actualDate: values.trainingDate?.format('YYYY-MM-DD'),
      };

      setData(data.map(item =>
        item.id === selectedRecord.id ? updatedRecord : item
      ));
      setSelectedRecord(updatedRecord);
      setRecordModalVisible(false);
      message.success('添加培训记录成功');
    } catch (error) {
      console.error('表单验证失败:', error);
    }
  };

  // 更新参训人员考勤状态
  const updateAttendance = (partnerId: string, participantName: string, attendance: 'attended' | 'absent') => {
    setParticipants(prev => prev.map(p => {
      if (p.partnerId === partnerId) {
        return {
          ...p,
          participants: p.participants.map(pp =>
            pp.name === participantName ? { ...pp, attendance } : pp
          ),
        };
      }
      return p;
    }));
    // 更新选中记录的参训人员
    if (selectedRecord) {
      const updatedRecord = {
        ...selectedRecord,
        participantAttendance: participants,
      };
      setSelectedRecord(updatedRecord);
      setData(data.map(item => item.id === selectedRecord.id ? updatedRecord : item));
    }
  };

  const getStatusColor = (status: string) => {
    return statusMap[status]?.color || 'default';
  };

  const getStatusText = (status: string) => {
    return statusMap[status]?.text || status;
  };

  const filteredData = data.filter(item => {
    if (searchStatus && item.status !== searchStatus) return false;
    if (searchPartner && item.channelPartnerId !== searchPartner && !item.channelPartnerName?.includes(searchPartner)) return false;
    return true;
  });

  // 所有区域列表
  const allRegions = [...new Set(partners.map(p => p.region).filter(Boolean))];

  // 列表字段调整: 培训计划, 培训主题, 参训伙伴, 培训方式, 计划日期, 实施日期, 培训讲师, 状态, 记录, 操作
  const columns = [
    {
      title: '培训计划',
      dataIndex: 'planCode',
      key: 'planCode',
      width: 140,
      render: (text: string, record: ChannelTrainingPlan) => (
        <a onClick={() => handleViewDetail(record)}>{text}</a>
      ),
    },
    {
      title: '培训主题',
      dataIndex: 'trainingTheme',
      key: 'trainingTheme',
      width: 150,
      ellipsis: true,
    },
    {
      title: '参训伙伴',
      dataIndex: 'channelPartnerName',
      key: 'channelPartnerName',
      width: 150,
      ellipsis: true,
      render: (text: string) => text || '-',
    },
    {
      title: '培训方式',
      dataIndex: 'trainingMethod',
      key: 'trainingMethod',
      width: 100,
      render: (method: string) => {
        const methodMap: Record<string, string> = {
          'offline': '线下',
          'online': '线上',
          'both': '线上+线下',
        };
        return <Tag>{methodMap[method] || method}</Tag>;
      },
    },
    {
      title: '计划日期',
      dataIndex: 'planDate',
      key: 'planDate',
      width: 110,
    },
    {
      title: '实施日期',
      dataIndex: 'actualDate',
      key: 'actualDate',
      width: 110,
      render: (date: string) => date || '-',
    },
    {
      title: '培训讲师',
      dataIndex: 'trainer',
      key: 'trainer',
      width: 100,
      render: (text: string) => text || '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 90,
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>{getStatusText(status)}</Tag>
      ),
    },
    {
      title: '记录',
      key: 'trainingRecords',
      width: 80,
      render: (_: unknown, record: ChannelTrainingPlan) => (
        <Tag color="blue">{record.trainingRecords?.length || 0} 条</Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      fixed: isMobile ? undefined : 'right' as const,
      render: (_: unknown, record: ChannelTrainingPlan) => (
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
  const mobileColumns = [
    { title: '培训计划', dataIndex: 'planCode', key: 'planCode' },
    { title: '状态', dataIndex: 'status', key: 'status', render: (status: string) => <Tag color={getStatusColor(status)}>{getStatusText(status)}</Tag> },
  ];

  return (
    <PageContainer title="渠道培训管理">
      <Card>
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={6}>
            <Descriptions size="small">
              <Descriptions.Item label="培训计划总数">{data.length}</Descriptions.Item>
            </Descriptions>
          </Col>
          <Col span={6}>
            <Descriptions size="small">
              <Descriptions.Item label="计划中">
                <Text type="processing">{data.filter(d => d.status === 'planned').length}</Text>
              </Descriptions.Item>
            </Descriptions>
          </Col>
          <Col span={6}>
            <Descriptions size="small">
              <Descriptions.Item label="已完成">
                <Text type="success">{data.filter(d => d.status === 'completed').length}</Text>
              </Descriptions.Item>
            </Descriptions>
          </Col>
          <Col span={6}>
            <Descriptions size="small">
              <Descriptions.Item label="需复训">
                <Text type="danger">{data.filter(d => d.needRetraining).length}</Text>
              </Descriptions.Item>
            </Descriptions>
          </Col>
        </Row>

        <Space style={{ marginBottom: 16 }} wrap>
          <Select
            placeholder="培训状态"
            allowClear
            style={{ width: isMobile ? '100%' : 120 }}
            value={searchStatus}
            onChange={setSearchStatus}
            options={[
              { value: 'planned', label: '计划中' },
              { value: 'executing', label: '执行中' },
              { value: 'completed', label: '已完成' },
              { value: 'cancelled', label: '已取消' },
            ]}
          />
          <Input
            placeholder="搜索参训伙伴"
            allowClear
            style={{ width: isMobile ? '100%' : 150 }}
            value={searchPartner}
            onChange={e => setSearchPartner(e.target.value)}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            新建培训计划
          </Button>
        </Space>

        <Table
          columns={isMobile ? mobileColumns : columns}
          dataSource={filteredData}
          rowKey="id"
          loading={loading}
          scroll={{ x: isMobile ? undefined : 1300 }}
          pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `共 ${total} 条` }}
        />
      </Card>

      {/* 新建/编辑弹窗 */}
      <Modal
        title={editingRecord ? '编辑培训计划' : '新建培训计划'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={handleSubmit}
        width={isMobile ? '95%' : 800}
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="planCode" label="计划编号">
                <Input disabled placeholder="系统自动生成" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="status" label="状态" rules={[{ required: true }]}>
                <Select options={[
                  { value: 'planned', label: '计划中' },
                  { value: 'executing', label: '执行中' },
                  { value: 'completed', label: '已完成' },
                  { value: 'cancelled', label: '已取消' },
                ]} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="planName" label="计划名称" rules={[{ required: true, message: '请输入培训计划名称' }]}>
            <Input placeholder="请输入培训计划名称" />
          </Form.Item>

          <Form.Item name="trainingTheme" label="培训主题" rules={[{ required: true, message: '请输入培训主题' }]}>
            <Input placeholder="请输入培训主题" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="trainingMethod" label="培训方式" rules={[{ required: true }]}>
                <Select options={[
                  { value: 'offline', label: '线下' },
                  { value: 'online', label: '线上' },
                  { value: 'both', label: '线上+线下' },
                ]} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="trainer" label="培训讲师" rules={[{ required: true, message: '请输入培训讲师' }]}>
                <Input placeholder="请输入培训讲师" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="planDate" label="计划培训时间" rules={[{ required: true, message: '请选择计划培训时间' }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="actualDate" label="实施日期">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="trainingContent" label="培训内容" rules={[{ required: true, message: '请输入培训内容' }]}>
            <TextArea rows={3} placeholder="请输入培训内容" />
          </Form.Item>

          {/* 按区域多选渠道伙伴 */}
          <Divider orientation="left">
            参训渠道
            <Button
              type="link"
              icon={<TeamOutlined />}
              onClick={handleOpenChannelSelect}
              style={{ marginLeft: 8 }}
            >
              选择渠道
            </Button>
          </Divider>
          <Text type="secondary" style={{ display: 'block', marginBottom: 8 }}>
            已选择 {participants.length} 个渠道
          </Text>

          {/* 渠道伙伴及参训人员列表 */}
          {participants.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              {participants.map((item, index) => (
                <Card key={item.partnerId} size="small" style={{ marginBottom: 8 }}>
                  <Row gutter={16} align="middle">
                    <Col span={8}>
                      <Text strong>{item.partnerName}</Text>
                    </Col>
                    <Col span={16}>
                      <Select
                        mode="tags"
                        placeholder="请输入参训人员姓名（回车确认）"
                        value={item.participants.map(p => p.name).filter(Boolean)}
                        onChange={(values) => updateParticipant(item.partnerId, values)}
                        style={{ width: '100%' }}
                      />
                    </Col>
                  </Row>
                </Card>
              ))}
            </div>
          )}

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="needRetraining" label="是否需要复训" valuePropName="checked">
                <Select
                  options={[
                    { label: '是', value: true },
                    { label: '否', value: false },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* 渠道选择弹窗 */}
      <Modal
        title="选择参训渠道"
        open={channelSelectVisible}
        onCancel={() => setChannelSelectVisible(false)}
        onOk={handleConfirmChannelSelect}
        width={isMobile ? '95%' : 700}
        okText="确认"
        cancelText="取消"
      >
        {/* 查询条件 */}
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={8}>
            <Select
              placeholder="按大区筛选"
              allowClear
              style={{ width: '100%' }}
              value={channelSearchRegion}
              onChange={setChannelSearchRegion}
              options={allRegions.map(r => ({ label: r, value: r }))}
            />
          </Col>
          <Col span={12}>
            <Input
              placeholder="搜索渠道名称"
              prefix={<SearchOutlined />}
              value={channelSearchKeyword}
              onChange={e => setChannelSearchKeyword(e.target.value)}
            />
          </Col>
          <Col span={4}>
            <Text type="secondary">共 {filteredPartners.length} 个</Text>
          </Col>
        </Row>

        {/* 渠道列表（可多选） */}
        <div style={{ maxHeight: 400, overflowY: 'auto' }}>
          <Checkbox.Group
            value={tempSelectedPartnerIds}
            onChange={(values) => setTempSelectedPartnerIds(values as string[])}
            style={{ width: '100%' }}
          >
            <Row gutter={[8, 8]}>
              {filteredPartners.map(partner => (
                <Col span={isMobile ? 24 : 12} key={partner.id}>
                  <Checkbox value={partner.id} style={{ width: '100%' }}>
                    <Card size="small" style={{ marginBottom: 0 }}>
                      <Row gutter={8}>
                        <Col span={20}>
                          <Text strong>{partner.channelName}</Text>
                          <br />
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {partner.region} | {partner.channelType}
                          </Text>
                        </Col>
                        <Col span={4} style={{ textAlign: 'right' }}>
                          <CheckCircleOutlined
                            style={{
                              fontSize: 18,
                              color: tempSelectedPartnerIds.includes(partner.id) ? '#1890ff' : '#d9d9d9'
                            }}
                          />
                        </Col>
                      </Row>
                    </Card>
                  </Checkbox>
                </Col>
              ))}
            </Row>
          </Checkbox.Group>
          {filteredPartners.length === 0 && (
            <Empty description="暂无符合条件的渠道" style={{ marginTop: 40 }} />
          )}
        </div>

        <Divider style={{ margin: '16px 0' }} />
        <Text type="secondary">已选择 {tempSelectedPartnerIds.length} 个渠道</Text>
      </Modal>

      {/* 详情弹窗 */}
      <Modal
        title="培训计划详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailVisible(false)}>关闭</Button>,
          <Button key="addRecord" type="primary" icon={<PlusOutlined />} onClick={handleAddRecord}>
            添加培训记录
          </Button>,
        ]}
        width={isMobile ? '95%' : 900}
      >
        {selectedRecord && (
          <div>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="计划编号">{selectedRecord.planCode}</Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={getStatusColor(selectedRecord.status)}>{getStatusText(selectedRecord.status)}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="培训主题">{selectedRecord.trainingTheme}</Descriptions.Item>
              <Descriptions.Item label="培训方式">
                {selectedRecord.trainingMethod === 'offline' ? '线下' : selectedRecord.trainingMethod === 'online' ? '线上' : '线上+线下'}
              </Descriptions.Item>
              <Descriptions.Item label="计划日期">{selectedRecord.planDate}</Descriptions.Item>
              <Descriptions.Item label="实施日期">{selectedRecord.actualDate || '-'}</Descriptions.Item>
              <Descriptions.Item label="培训讲师">{selectedRecord.trainer}</Descriptions.Item>
              <Descriptions.Item label="是否需要复训">
                {selectedRecord.needRetraining ? <Tag color="orange">需要</Tag> : <Tag color="green">不需要</Tag>}
              </Descriptions.Item>
            </Descriptions>

            <Divider>培训内容</Divider>
            <p>{selectedRecord.trainingContent}</p>

            {/* 参训渠道和人员考勤 */}
            <Divider>参训人员考勤</Divider>
            {selectedRecord.participantAttendance && selectedRecord.participantAttendance.length > 0 ? (
              <div>
                {selectedRecord.participantAttendance.map((item: ParticipantAttendance) => (
                  <Card key={item.partnerId} size="small" style={{ marginBottom: 12 }}>
                    <Row gutter={16} style={{ marginBottom: 8 }}>
                      <Col span={24}>
                        <Text strong>{item.partnerName}</Text>
                      </Col>
                    </Row>
                    {item.participants.map((p: { name: string; attendance?: 'attended' | 'absent' }, idx: number) => (
                      <Row key={idx} gutter={16} align="middle" style={{ marginBottom: 4 }}>
                        <Col span={12}>
                          <Text>{p.name || '未填写'}</Text>
                        </Col>
                        <Col span={12}>
                          <Select
                            placeholder="请选择考勤"
                            value={p.attendance}
                            onChange={(value) => updateAttendance(item.partnerId, p.name, value)}
                            style={{ width: '100%' }}
                            options={[
                              { value: 'attended', label: '出席' },
                              { value: 'absent', label: '缺席' },
                            ]}
                          />
                        </Col>
                      </Row>
                    ))}
                  </Card>
                ))}
              </div>
            ) : (
              <Text type="secondary">暂无参训人员信息</Text>
            )}

            <Divider>培训记录 ({selectedRecord.trainingRecords?.length || 0})</Divider>
            {selectedRecord.trainingRecords && selectedRecord.trainingRecords.length > 0 ? (
              <Timeline
                items={selectedRecord.trainingRecords.map(record => ({
                  color: record.effectEvaluation === 'excellent' ? 'green' : record.effectEvaluation === 'good' ? 'blue' : 'orange',
                  children: (
                    <div>
                      <Text strong>{record.trainingDate}</Text>
                      <Text type="secondary"> - {record.recordedBy}</Text>
                      <br />
                      <Text>评价: {record.effectEvaluation === 'excellent' ? '优秀' : record.effectEvaluation === 'good' ? '良好' : record.effectEvaluation === 'average' ? '一般' : '较差'}</Text>
                      <br />
                      <Text>{record.trainingSummary}</Text>
                      {record.needRetraining && (
                        <>
                          <br />
                          <Text type="warning">需要复训: {record.retrainingReason}</Text>
                        </>
                      )}
                    </div>
                  ),
                }))}
              />
            ) : (
              <Text type="secondary">暂无培训记录</Text>
            )}
          </div>
        )}
      </Modal>

      {/* 添加培训记录弹窗 */}
      <Modal
        title="添加培训记录"
        open={recordModalVisible}
        onCancel={() => setRecordModalVisible(false)}
        onOk={handleRecordSubmit}
      >
        <Form form={recordForm} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="trainingDate" label="培训日期" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="effectEvaluation" label="效果评价" rules={[{ required: true }]}>
                <Select
                  options={[
                    { label: '优秀', value: 'excellent' },
                    { label: '良好', value: 'good' },
                    { label: '一般', value: 'average' },
                    { label: '较差', value: 'poor' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="trainingSummary" label="培训总结" rules={[{ required: true }]}>
            <TextArea rows={4} placeholder="请输入培训总结" />
          </Form.Item>

          <Form.Item name="participantFeedback" label="学员反馈">
            <TextArea rows={2} placeholder="请输入学员反馈" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="needRetraining" label="是否需要复训" valuePropName="checked">
                <Select
                  options={[
                    { label: '是', value: true },
                    { label: '否', value: false },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="retrainingReason" label="复训原因">
                <Input placeholder="如需复训，请说明原因" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default ChannelTrainingPage;
