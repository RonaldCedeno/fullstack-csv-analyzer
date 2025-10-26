import { Table, Tag } from "antd";
import type { ColumnsType, TablePaginationConfig } from "antd/es/table";
import type { CsvResult } from "@/types/csvResult";
import {
  formatCurrency,
  formatDate,
  truncateFileName,
} from "@/utils/formatters";
import { TABLE_SCROLL } from "@/constants/config";

interface BadgerTableProps {
  data: CsvResult[];
  loading: boolean;
  pagination: {
    current: number;
    total: number;
  };
  onPaginationChange: (page: number) => void;
}

export const BadgerTable = ({
  data,
  loading,
  pagination,
  onPaginationChange,
}: BadgerTableProps) => {
  const columns: ColumnsType<CsvResult> = [
    {
      title: "Stock Code",
      dataIndex: "stock_code",
      key: "stock_code",
      width: 150,
      fixed: "left",
      render: (text: string) => <strong>{text}</strong>,
    },
    {
      title: "Quotes Found",
      dataIndex: "quotes_found",
      key: "quotes_found",
      width: 130,
      align: "center",
      render: (count: number) => (
        <Tag color={count > 0 ? "green" : "default"}>{count}</Tag>
      ),
    },
    {
      title: "Total Price",
      dataIndex: "total_price",
      key: "total_price",
      width: 130,
      align: "right",
      render: (price: string) => formatCurrency(price),
    },
    {
      title: "Average Price",
      dataIndex: "avg_price",
      key: "avg_price",
      width: 130,
      align: "right",
      render: (price: string) => formatCurrency(price),
    },
    {
      title: "Upload File",
      dataIndex: "file_uploaded",
      key: "file_uploaded",
      width: 200,
      ellipsis: true,
      render: (fileName: string) => (
        <span title={fileName}>{truncateFileName(fileName, 25)}</span>
      ),
    },
    {
      title: "Created At",
      dataIndex: "created_at",
      key: "created_at",
      width: 180,
      render: (date: string) => formatDate(date),
    },
  ];

  const handleTableChange = (paginationConfig: TablePaginationConfig) => {
    onPaginationChange(paginationConfig.current || 1);
  };

  return (
    <Table<CsvResult>
      columns={columns}
      dataSource={data}
      rowKey="id"
      loading={loading}
      scroll={TABLE_SCROLL}
      pagination={{
        current: pagination.current,
        pageSize: 10, // Fixed page size
        total: pagination.total,
        showSizeChanger: false, // Remove page size changer
        showTotal: (total, range) =>
          `${range[0]}-${range[1]} of ${total} items`,
      }}
      onChange={handleTableChange}
    />
  );
};
