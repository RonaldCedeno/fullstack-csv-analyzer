import { Row, Col, Card, Statistic } from "antd";
import {
  FileTextOutlined,
  ShoppingCartOutlined,
  DollarOutlined,
  BarChartOutlined,
} from "@ant-design/icons";
import type { CsvStats } from "@/types/csvResult";
import { formatCurrency, formatNumber } from "@/utils/formatters";

interface StatsCardsProps {
  stats: CsvStats;
  loading?: boolean;
}

export const StatsCards = ({ stats, loading = false }: StatsCardsProps) => {
  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} sm={12} lg={6}>
        <Card loading={loading}>
          <Statistic
            title="Total Results"
            value={formatNumber(stats.totalResults)}
            prefix={<FileTextOutlined />}
            valueStyle={{ color: "#1890ff" }}
          />
        </Card>
      </Col>

      <Col xs={24} sm={12} lg={6}>
        <Card loading={loading}>
          <Statistic
            title="Total Quotes Found"
            value={formatNumber(stats.totalQuotes)}
            prefix={<ShoppingCartOutlined />}
            valueStyle={{ color: "#52c41a" }}
          />
        </Card>
      </Col>

      <Col xs={24} sm={12} lg={6}>
        <Card loading={loading}>
          <Statistic
            title="Total Price"
            value={formatCurrency(stats.totalPrice)}
            prefix={<DollarOutlined />}
            valueStyle={{ color: "#faad14" }}
          />
        </Card>
      </Col>

      <Col xs={24} sm={12} lg={6}>
        <Card loading={loading}>
          <Statistic
            title="Average Price"
            value={formatCurrency(stats.avgPrice)}
            prefix={<BarChartOutlined />}
            valueStyle={{ color: "#722ed1" }}
          />
        </Card>
      </Col>
    </Row>
  );
};
