import React, { useState, useEffect } from 'react';
import {
  Table, Button, Modal, Form, Input, Select, Space, Tag, message, Card, Descriptions,
  Row, Col, Divider, DatePicker, Badge, Typography, Statistic
} from 'antd';
import {
  PlusOutlined, SearchOutlined, EyeOutlined, CheckCircleOutlined, DollarOutlined,
  ClockCircleOutlined, PrinterOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import PageContainer from '@/components/common/PageContainer';
import { apiService } from '@/services/mockData';
import { ChannelSettlement, ChannelPartner, ChannelCollaborationOrder, SETTLEMENT_STATUS } from '@/types';

const { Text } = Typography;

const ChannelSettlementPage: React.FC = () => {
  const [data, setData] = useState<ChannelSettlement[]>([]);
  const [partners, setPartners] = useState<ChannelPartner[]>([]);
  const [collaborationOrders, setCollaborationOrders] = useState<ChannelCollaborationOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<ChannelSettlement | null>(null);
  const [searchStatus, setSearchStatus] = useState<string | undefined>();
  const [searchPartner, setSearchPartner] = useState<string | undefined>();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [settlementData, partnerData, orderData] = await Promise.all([
        apiService.getChannelSettlements(),
        apiService.getChannelPartners(),
        apiService.getChannelCollaborationOrders()
      ]);
      setData(settlementData);
      setPartners(partnerData);
      setCollaborationOrders(orderData);
    } catch (error) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetail = (record: ChannelSettlement) => {
    setSelectedRecord(record);
    setDetailVisible(true);
  };

  const handleUpdateStatus = (record: ChannelSettlement, newStatus: string) => {
    const updatedRecord = {
      ...record,
      settlementStatus: newStatus,
      paymentDate: newStatus === 'paid' ? dayjs().format('YYYY-MM-DD') : record.paymentDate,
    };
    setData(data.map(item => item.id === record.id ? updatedRecord : item));
    setSelectedRecord(updatedRecord);
    message.success(`结算状态已更新为：${newStatus === 'paid' ? '已支付' : newStatus}`);
  };

  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = {
      pending: 'default',
      calculated: 'processing',
      pending_approval: 'warning',
      approved: 'success',
      paid: 'green',
      rejected: 'error',
    };
    return colorMap[status] || 'default';
  };

  const getStatusText = (status: string) => {
    const textMap: Record<string, string> = {
      pending: '待计算',
      calculated: '已计算',
      pending_approval: '待审批',
      approved: '已审批',
      paid: '已支付',
      rejected: '已驳回',
    };
    return textMap[status] || status;
  };

  const filteredData = data.filter(item => {
    if (searchStatus && item.settlementStatus !== searchStatus) return false;
    if (searchPartner && item.channelPartnerId !== searchPartner) return false;
    return true;
  });

  // 计算统计数据
  const totalAmount = data.reduce((sum, d) => sum + d.commissionAmount, 0);
  const pendingAmount = data.filter(d => d.settlementStatus === 'pending' || d.settlementStatus === 'calculated' || d.settlementStatus === 'pending_approval')
    .reduce((sum, d) => sum + d.commissionAmount, 0);
  const paidAmount = data.filter(d => d.settlementStatus === 'paid')
    .reduce((sum, d) => sum + d.commissionAmount, 0);

  const columns = [
    {
      title: '结算单编号',
      dataIndex: 'settlementCode',
      key: 'settlementCode',
      width: 140,
      render: (text: string, record: ChannelSettlement) => (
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
      title: '协同单',
      dataIndex: 'collaborationOrderId',
      key: 'collaborationOrderId',
      width: 120,
      render: (id: string) => {
        const order = collaborationOrders.find(o => o.id === id);
        return order ? order.orderCode : '-';
      },
    },
    {
      title: '合同金额',
      dataIndex: 'contractAmount',
      key: 'contractAmount',
      width: 120,
      render: (amount: number) => amount ? `¥${amount.toLocaleString()}` : '-',
    },
    {
      title: '基础金额',
      dataIndex: 'baseAmount',
      key: 'baseAmount',
      width: 120,
      render: (amount: number) => amount ? `¥${amount.toLocaleString()}` : '-',
    },
    {
      title: '佣金比例',
      dataIndex: 'commissionRatio',
      key: 'commissionRatio',
      width: 100,
      render: (ratio: number) => ratio ? `${ratio}%` : '-',
    },
    {
      title: '应结算金额',
      dataIndex: 'commissionAmount',
      key: 'commissionAmount',
      width: 120,
      render: (amount: number) => <Text strong type="success">¥{amount?.toLocaleString() || 0}</Text>,
    },
    {
      title: '结算状态',
      dataIndex: 'settlementStatus',
      key: 'settlementStatus',
      width: 100,
      render: (status: string) => (
        <Badge status={getStatusColor(status) as any} text={getStatusText(status)} />
      ),
    },
    {
      title: '付款状态',
      dataIndex: 'paymentStatus',
      key: 'paymentStatus',
      width: 100,
      render: (status: string) => (
        status === 'paid'
          ? <Tag color="green">已付款</Tag>
          : status === 'unpaid'
            ? <Tag color="default">未付款</Tag>
            : '-'
      ),
    },
    {
      title: '结算日期',
      dataIndex: 'settlementDate',
      key: 'settlementDate',
      width: 120,
      render: (date: string) => date || '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_: unknown, record: ChannelSettlement) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
            详情
          </Button>
          {record.settlementStatus === 'calculated' && (
            <Button type="link" size="small" icon={<CheckCircleOutlined />} onClick={() => handleUpdateStatus(record, 'pending_approval')}>
              提交审批
            </Button>
          )}
          {record.settlementStatus === 'pending_approval' && (
            <Button type="link" size="small" icon={<CheckCircleOutlined />} onClick={() => handleUpdateStatus(record, 'approved')}>
              审批通过
            </Button>
          )}
          {record.settlementStatus === 'approved' && (
            <Button type="link" size="small" icon={<DollarOutlined />} onClick={() => handleUpdateStatus(record, 'paid')}>
              确认付款
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <PageContainer title="渠道结算管理">
      <Card>
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={4}>
            <Statistic title="结算单总数" value={data.length} prefix={<DollarOutlined />} />
          </Col>
          <Col span={4}>
            <Statistic
              title="待结算金额"
              value={pendingAmount}
              prefix="¥"
              precision={0}
              valueStyle={{ color: '#faad14' }}
            />
          </Col>
          <Col span={4}>
            <Statistic
              title="已结算金额"
              value={paidAmount}
              prefix="¥"
              precision={0}
              valueStyle={{ color: '#52c41a' }}
            />
          </Col>
          <Col span={4}>
            <Statistic
              title="结算总额"
              value={totalAmount}
              prefix="¥"
              precision={0}
            />
          </Col>
          <Col span={4}>
            <Statistic
              title="待审批"
              value={data.filter(d => d.settlementStatus === 'pending_approval').length}
              valueStyle={{ color: '#1890ff' }}
            />
          </Col>
          <Col span={4}>
            <Statistic
              title="已支付"
              value={data.filter(d => d.settlementStatus === 'paid').length}
              valueStyle={{ color: '#52c41a' }}
            />
          </Col>
        </Row>

        <Space style={{ marginBottom: 16 }} wrap>
          <Select
            placeholder="结算状态"
            allowClear
            style={{ width: 140 }}
            value={searchStatus}
            onChange={setSearchStatus}
            options={SETTLEMENT_STATUS.map(s => ({ label: s, value: s }))}
          />
          <Select
            placeholder="渠道伙伴"
            allowClear
            style={{ width: 180 }}
            value={searchPartner}
            onChange={setSearchPartner}
            options={partners.map(p => ({ label: p.channelName, value: p.id }))}
          />
        </Space>

        <Table
          columns={columns}
          dataSource={filteredData}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `共 ${total} 条` }}
        />
      </Card>

      {/* 详情弹窗 */}
      <Modal
        title="结算单详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailVisible(false)}>关闭</Button>,
          <Button key="print" icon={<PrinterOutlined />} onClick={() => message.info('打印功能开发中')}>
            打印
          </Button>,
        ]}
        width={800}
      >
        {selectedRecord && (
          <div>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="结算单编号">{selectedRecord.settlementCode}</Descriptions.Item>
              <Descriptions.Item label="结算状态">
                <Badge status={getStatusColor(selectedRecord.settlementStatus) as any} text={getStatusText(selectedRecord.settlementStatus)} />
              </Descriptions.Item>
              <Descriptions.Item label="渠道伙伴">{selectedRecord.channelPartnerName}</Descriptions.Item>
              <Descriptions.Item label="伙伴类型">{selectedRecord.channelPartnerType}</Descriptions.Item>
              <Descriptions.Item label="协同单">
                {collaborationOrders.find(o => o.id === selectedRecord.collaborationOrderId)?.orderCode || '-'}
              </Descriptions.Item>
            </Descriptions>

            <Divider>结算依据</Divider>
            <Descriptions column={3} size="small">
              <Descriptions.Item label="合同金额">
                {selectedRecord.contractAmount ? `¥${selectedRecord.contractAmount.toLocaleString()}` : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="基础金额">
                {selectedRecord.baseAmount ? `¥${selectedRecord.baseAmount.toLocaleString()}` : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="佣金比例">
                {selectedRecord.commissionRatio ? `${selectedRecord.commissionRatio}%` : '-'}
              </Descriptions.Item>
            </Descriptions>

            <Divider>结算金额</Divider>
            <Row gutter={16}>
              <Col span={8}>
                <Card size="small">
                  <Statistic
                    title="应结算金额"
                    value={selectedRecord.commissionAmount}
                    precision={2}
                    prefix="¥"
                    valueStyle={{ color: '#52c41a', fontSize: 24 }}
                  />
                </Card>
              </Col>
            </Row>

            <Divider>付款信息</Divider>
            <Descriptions column={2} size="small">
              <Descriptions.Item label="付款状态">
                {selectedRecord.paymentStatus === 'paid' ? <Tag color="green">已付款</Tag> : <Tag>未付款</Tag>}
              </Descriptions.Item>
              <Descriptions.Item label="付款日期">{selectedRecord.paymentDate || '-'}</Descriptions.Item>
              <Descriptions.Item label="付款方式">{selectedRecord.paymentMethod || '-'}</Descriptions.Item>
              <Descriptions.Item label="结算日期">{selectedRecord.settlementDate || '-'}</Descriptions.Item>
            </Descriptions>

            {selectedRecord.remark && (
              <>
                <Divider>备注</Divider>
                <p>{selectedRecord.remark}</p>
              </>
            )}

            {selectedRecord.approvalHistory && selectedRecord.approvalHistory.length > 0 && (
              <>
                <Divider>审批记录</Divider>
                {selectedRecord.approvalHistory.map((approval, index) => (
                  <div key={index} style={{ marginBottom: 8 }}>
                    <Text>{approval.approveTime || '-'} - {approval.approver}</Text>
                    <Tag color={approval.status === 'approved' ? 'green' : approval.status === 'rejected' ? 'red' : 'default'}>
                      {approval.status === 'approved' ? '已通过' : approval.status === 'rejected' ? '已驳回' : '待审批'}
                    </Tag>
                    {approval.opinion && <Text type="secondary"> - {approval.opinion}</Text>}
                  </div>
                ))}
              </>
            )}
          </div>
        )}
      </Modal>
    </PageContainer>
  );
};

export default ChannelSettlementPage;
