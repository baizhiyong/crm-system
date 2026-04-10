import React from 'react';
import { Card, Typography, Space, Breadcrumb } from 'antd';
import { Link } from 'react-router-dom';
import {
  HomeOutlined,
} from '@ant-design/icons';

const { Title, Text } = Typography;

interface PageContainerProps {
  title: string;
  subtitle?: string;
  breadcrumb?: { label: string; path?: string }[];
  action?: React.ReactNode;
  children: React.ReactNode;
}

const PageContainer: React.FC<PageContainerProps> = ({
  title,
  subtitle,
  breadcrumb,
  action,
  children,
}) => {
  const breadcrumbItems = [
    {
      title: (
        <Link to="/dashboard">
          <HomeOutlined />
        </Link>
      ),
    },
    ...(breadcrumb || []).map((item, index) => ({
      title: item.path ? (
        <Link to={item.path}>{item.label}</Link>
      ) : (
        item.label
      ),
    })),
  ];

  return (
    <div className="page-container">
      <div className="page-header" style={{ marginBottom: 16 }}>
        {breadcrumb && breadcrumb.length > 0 && (
          <Breadcrumb items={breadcrumbItems} style={{ marginBottom: 12 }} />
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <Title level={4} style={{ margin: 0 }}>{title}</Title>
            {subtitle && <Text type="secondary">{subtitle}</Text>}
          </div>
          {action && <div>{action}</div>}
        </div>
      </div>
      <Card className="page-content">
        {children}
      </Card>
      <style>{`
        .page-container {
          width: 100%;
        }
        @media (max-width: 768px) {
          .page-header > div {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>
    </div>
  );
};

export default PageContainer;
