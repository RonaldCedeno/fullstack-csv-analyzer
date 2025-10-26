import { Input } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { useState, useEffect } from "react";

interface TableFiltersProps {
  onFilterChange: (filters: {
    search?: string;
  }) => void;
}

export const TableFilters = ({
  onFilterChange,
}: TableFiltersProps) => {
  const [searchText, setSearchText] = useState("");

  // Debounce effect - wait 500ms after user stops typing
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      onFilterChange({
        search: searchText || undefined,
      });
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchText, onFilterChange]);

  return (
    <div style={{ marginBottom: "16px" }}>
      <Input
        placeholder="Search by Stock Code"
        prefix={<SearchOutlined />}
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
        allowClear
        style={{ maxWidth: "400px" }}
        size="large"
      />
    </div>
  );
};
