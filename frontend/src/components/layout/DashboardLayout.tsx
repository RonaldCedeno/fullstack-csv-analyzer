import { Layout, Typography, Space, Badge } from "antd";
import { FileTextOutlined, WifiOutlined } from "@ant-design/icons";
import type { ReactNode } from "react";

const { Header, Content } = Layout;
const { Title } = Typography;

interface DashboardLayoutProps {
  children: ReactNode;
  wsConnected?: boolean;
}

export const DashboardLayout = ({
  children,
  wsConnected = false,
}: DashboardLayoutProps) => {
  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Header
        style={{
          background: "#001529",
          padding: "0 50px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Space>
          <FileTextOutlined style={{ fontSize: "20px", paddingTop: "24px", color: "#fff" }} />
          <Title level={3} style={{ color: "#fff", margin: 0 }}>
            CSV Analyzer
          </Title>
        </Space>

        <Space>
          <Badge
            status={wsConnected ? "success" : "default"}
            text={
              <span style={{ color: "#fff" }}>
                <WifiOutlined />{" "}
                {wsConnected ? "Real-time Connected" : "Connecting..."}
              </span>
            }
          />
        </Space>
      </Header>

      <Content style={{ padding: "24px 50px" }}>{children}</Content>
    </Layout>
  );
};
