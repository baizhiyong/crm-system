import React, { useState, useEffect } from 'react';
import {
  Table, Button, Modal, Form, Input, Select, Space, Tag, message, Card, Descriptions,
  Row, Col, Divider, DatePicker, Badge, Typography, Steps, Alert
} from 'antd';
import {
  PlusOutlined, SearchOutlined, EyeOutlined, CheckCircleOutlined, CloseCircleOutlined,
  ExclamationCircleOutlined, UserOutlined, HistoryOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import PageContainer from '@/components/common/PageContainer';
import { apiService } from '@/services/mockData';
import { ChannelExitAudit, ChannelPartner, EXIT_REASONS } from '@/types';

const { Text } = Typography;
const { TextArea } = Input;

const ChannelExitAuditPage: React.FC = () => {
  const [data, setData] = useState<ChannelExitAudit[]>([]);
  const [partners, setPartners] = useState<ChannelPartner[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<ChannelExitAudit | null>(null);
  const [editingRecord, setEditingRecord] = useState<ChannelExitAudit | null>(null);
  const [form] = Form.useForm();
  const [searchResult, setSearchResult] = useState<string | undefined>();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [auditData, partnerData] = await Promise.all([
        apiService.getChannelExitAudits(),
        apiService.getChannelPartners()
      ]);
      setData(auditData);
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
    form.setFieldsValue({
      approvalChain: [
        { stage: '渠道部', status: 'pending' },
        { stage: '部门长', status: 'pending' },
        { stage: '事业部负责人', status: 'pending' },
      ],
    });
    setModalVisible(true);
  };

  const handleViewDetail = (record: ChannelExitAudit) => {
    setSelectedRecord(record);
    setDetailVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const submitData = {
        ...values,
      };

      if (editingRecord) {
        setData(data.map(item =>
          item.id === editingRecord.id ? { ...item, ...submitData, updateTime: new Date().toISOString() } : item
        ));
        message.success('更新成功');
      } else {
        const newRecord: ChannelExitAudit = {
          ...submitData,
          id: `exit_${Date.now()}`,
          auditCode: `TC${Date.now()}`,
          partnerName: partners.find(p => p.id === values.channelPartnerId)?.channelName || '',
          partnerType: partners.find(p => p.id === values.channelPartnerId)?.channelType || '',
          createTime: new Date().toISOString(),
          updateTime: new Date().toISOString(),
        };
        setData([newRecord, ...data]);
        message.success('创建成功');
      }
      setModalVisible(false);
    } catch (error) {
      console.error('表单验证失败:', error);
    }
  };

  const getResultColor = (result: string) => {
    const colorMap: Record<string, string> = {
      approved: 'success',
      rejected: 'error',
      pending: 'processing',
    };
    return colorMap[result] || 'default';
  };

  const getResultText = (result: string) => {
    const textMap: Record<string, string> = {
      approved: '已通过',
      rejected: '已驳回',
      pending: '审核中',
    };
    return textMap[result] || result;
  };

  const filteredData = data.filter(item => {
    if (searchResult && item.auditResult !== searchResult) return false;
    return true;
  });

  const getApprovalStepStatus = (record: ChannelExitAudit) => {
    if (record.auditResult === 'approved') return 'finish';
    if (record.auditResult === 'rejected') return 'error';
    const pendingIndex = record.approvalChain?.findIndex(a => a.status === 'pending');
    if (pendingIndex === 0) return 'process';
    if (pendingIndex && pendingIndex > 0) return 'wait';
    return 'wait';
  };

  const columns = [
    {
      title: '审核编号',
      dataIndex: 'auditCode',
      key: 'auditCode',
      width: 140,
      render: (text: string, record: ChannelExitAudit) => (
        <a onClick={() => handleViewDetail(record)}>{text}</a>
      ),
    },
    {
      title: '渠道伙伴',
      dataIndex: 'channelPartnerName',
      key: 'channelPartnerName',
      width: 150,
    },
    {
      title: '伙伴类型',
      dataIndex: 'channelPartnerType',
      key: 'channelPartnerType',
      width: 100,
      render: (type: string) => <Tag>{type}</Tag>,
    },
    {
      title: '退出原因',
      dataIndex: 'exitReason',
      key: 'exitReason',
      width: 120,
      render: (reason: string) => <Tag color="orange">{reason}</Tag>,
    },
    {
      title: '改进期限',
      dataIndex: 'improvementPeriod',
      key: 'improvementPeriod',
      width: 120,
      render: (period: string) => period || '-',
    },
    {
      title: '改进结果',
      dataIndex: 'improvementResult',
      key: 'improvementResult',
      width: 100,
      render: (result: string) => {
        if (!result) return '-';
        return result === 'improved'
          ? <Tag color="green">已改进</Tag>
          : <Tag color="red">未改进</Tag>;
      },
    },
    {
      title: '审核进度',
      key: 'approvalProgress',
      width: 200,
      render: (_: unknown, record: ChannelExitAudit) => {
        const currentStep = record.approvalChain?.findIndex(a => a.status === 'pending');
        return (
          <div>
            {record.approvalChain?.slice(0, 3).map((approval, index) => (
              <Tag
                key={index}
                color={approval.status === 'approved' ? 'green' : approval.status === 'rejected' ? 'red' : currentStep === index ? 'blue' : 'default'}
              >
                {approval.stage}: {approval.status === 'approved' ? '通过' : approval.status === 'rejected' ? '驳回' : '待审'}
              </Tag>
            ))}
          </div>
        );
      },
    },
    {
      title: '审核结果',
      dataIndex: 'auditResult',
      key: 'auditResult',
      width: 100,
      render: (result: string) => (
        result
          ? <Badge status={getResultColor(result) as any} text={getResultText(result)} />
          : <Badge status="processing" text="审核中" />
      ),
    },
    {
      title: '退出时间',
      dataIndex: 'exitTime',
      key: 'exitTime',
      width: 120,
      render: (time: string) => time || '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_: unknown, record: ChannelExitAudit) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
            详情
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <PageContainer title="渠道退出审核">
      <Card>
        <Alert
          message="退出审核说明"
          description="渠道退出审核用于对考核不达标或违反合作协议的渠道进行退出处理。审核通过后，渠道伙伴档案将被归档，所有协议将失效，不再参与后续合作与统计。"
          type="info"
          showIcon
          icon={<ExclamationCircleOutlined />}
          style={{ marginBottom: 16 }}
        />

        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={4}>
            <Descriptions size="small">
              <Descriptions.Item label="审核总数">{data.length}</Descriptions.Item>
            </Descriptions>
          </Col>
          <Col span={4}>
            <Descriptions size="small">
              <Descriptions.Item label="审核中">
                <Text type="processing">{data.filter(d => !d.auditResult).length}</Text>
              </Descriptions.Item>
            </Descriptions>
          </Col>
          <Col span={4}>
            <Descriptions size="small">
              <Descriptions.Item label="已通过">
                <Text type="success">{data.filter(d => d.auditResult === 'approved').length}</Text>
              </Descriptions.Item>
            </Descriptions>
          </Col>
          <Col span={4}>
            <Descriptions size="small">
              <Descriptions.Item label="已驳回">
                <Text type="danger">{data.filter(d => d.auditResult === 'rejected').length}</Text>
              </Descriptions.Item>
            </Descriptions>
          </Col>
        </Row>

        <Space style={{ marginBottom: 16 }} wrap>
          <Select
            placeholder="审核结果"
            allowClear
            style={{ width: 140 }}
            value={searchResult}
            onChange={setSearchResult}
            options={[
              { label: '审核中', value: undefined },
              { label: '已通过', value: 'approved' },
              { label: '已驳回', value: 'rejected' },
            ]}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            新建退出审核
          </Button>
        </Space>

        <Table
          columns={columns}
          dataSource={filteredData}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `共 ${total} 条` }}
        />
      </Card>

      {/* 新建弹窗 */}
      <Modal
        title="新建退出审核"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={handleSubmit}
        width={700}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="channelPartnerId" label="渠道伙伴" rules={[{ required: true }]}>
            <Select
              showSearch
              options={partners
                .filter(p => p.cooperationStatus === '已合作')
                .map(p => ({ label: `${p.channelName} (${p.channelType})`, value: p.id }))}
            />
          </Form.Item>

          <Form.Item name="exitReason" label="退出原因" rules={[{ required: true }]}>
            <Select options={EXIT_REASONS.map(r => ({ label: r, value: r }))} />
          </Form.Item>

          <Form.Item name="unqualifiedDescription" label="不达标说明" rules={[{ required: true }]}>
            <TextArea rows={3} placeholder="请详细说明渠道不达标的情况" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="improvementAttempts" label="改进尝试">
                <TextArea rows={2} placeholder="请说明已采取的改进措施" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="improvementPeriod" label="改进期限">
                <Input placeholder="如: 30天" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="improvementResult" label="改进结果">
            <Select
              allowClear
              options={[
                { label: '已改进', value: 'improved' },
                { label: '未改进', value: 'no_improvement' },
              ]}
            />
          </Form.Item>

          <Divider>审批链</Divider>
          <Form.List name="approvalChain">
            {(fields, { add, remove }) => (
              <>
                {fields.map(({ key, name, ...restField }) => (
                  <Card key={key} size="small" style={{ marginBottom: 8 }}>
                    <Row gutter={16}>
                      <Col span={12}>
                        <Form.Item {...restField} name={[name, 'stage']} label="审批阶段">
                          <Input disabled />
                        </Form.Item>
                      </Col>
                      <Col span={12}>
                        <Form.Item {...restField} name={[name, 'status']} label="状态">
                          <Select
                            options={[
                              { label: '待审批', value: 'pending' },
                              { label: '已通过', value: 'approved' },
                              { label: '已驳回', value: 'rejected' },
                            ]}
                          />
                        </Form.Item>
                      </Col>
                    </Row>
                    <Form.Item {...restField} name={[name, 'opinion']} label="审批意见">
                      <Input placeholder="请输入审批意见" />
                    </Form.Item>
                  </Card>
                ))}
              </>
            )}
          </Form.List>
        </Form>
      </Modal>

      {/* 详情弹窗 */}
      <Modal
        title="退出审核详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailVisible(false)}>关闭</Button>,
        ]}
        width={800}
      >
        {selectedRecord && (
          <div>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="审核编号">{selectedRecord.auditCode}</Descriptions.Item>
              <Descriptions.Item label="审核结果">
                {selectedRecord.auditResult
                  ? <Badge status={getResultColor(selectedRecord.auditResult) as any} text={getResultText(selectedRecord.auditResult)} />
                  : <Badge status="processing" text="审核中" />
                }
              </Descriptions.Item>
              <Descriptions.Item label="渠道伙伴">{selectedRecord.channelPartnerName}</Descriptions.Item>
              <Descriptions.Item label="伙伴类型">{selectedRecord.channelPartnerType}</Descriptions.Item>
              <Descriptions.Item label="退出原因">
                <Tag color="orange">{selectedRecord.exitReason}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="退出时间">{selectedRecord.exitTime || '-'}</Descriptions.Item>
            </Descriptions>

            <Divider>不达标说明</Divider>
            <p>{selectedRecord.unqualifiedDescription}</p>

            <Divider>改进情况</Divider>
            <Descriptions column={2} size="small">
              <Descriptions.Item label="改进尝试">{selectedRecord.improvementAttempts || '-'}</Descriptions.Item>
              <Descriptions.Item label="改进期限">{selectedRecord.improvementPeriod || '-'}</Descriptions.Item>
              <Descriptions.Item label="改进结果">
                {selectedRecord.improvementResult
                  ? selectedRecord.improvementResult === 'improved'
                    ? <Tag color="green">已改进</Tag>
                    : <Tag color="red">未改进</Tag>
                  : '-'}
              </Descriptions.Item>
            </Descriptions>

            <Divider>审批进度</Divider>
            <Steps
              current={selectedRecord.approvalChain?.findIndex(a => a.status === 'pending') || 2}
              status={selectedRecord.auditResult === 'approved' ? 'finish' : selectedRecord.auditResult === 'rejected' ? 'error' : 'process'}
              items={selectedRecord.approvalChain?.map(approval => ({
                title: approval.stage,
                description: approval.approver || '待指定',
                status: approval.status === 'approved' ? 'finish' : approval.status === 'rejected' ? 'error' : 'wait',
              }))}
            />

            {selectedRecord.approvalChain?.map((approval, index) => (
              <Card key={index} size="small" style={{ marginTop: 8 }}>
                <Row gutter={16}>
                  <Col span={8}>
                    <Text strong>{approval.stage}</Text>
                    <Tag color={approval.status === 'approved' ? 'green' : approval.status === 'rejected' ? 'red' : 'default'}>
                      {approval.status === 'approved' ? '已通过' : approval.status === 'rejected' ? '已驳回' : '待审批'}
                    </Tag>
                  </Col>
                  <Col span={8}>
                    <Text type="secondary">审批人: {approval.approver || '-'}</Text>
                  </Col>
                  <Col span={8}>
                    <Text type="secondary">时间: {approval.approveTime || '-'}</Text>
                  </Col>
                </Row>
                {approval.opinion && (
                  <div style={{ marginTop: 8 }}>
                    <Text type="secondary">意见: </Text>{approval.opinion}
                  </div>
                )}
              </Card>
            ))}

            {selectedRecord.exitArchiveRemark && (
              <>
                <Divider>归档备注</Divider>
                <p>{selectedRecord.exitArchiveRemark}</p>
              </>
            )}
          </div>
        )}
      </Modal>
    </PageContainer>
  );
};

export default ChannelExitAuditPage;
