import { Provider } from "react-redux";
import { ConfigProvider } from "antd";
import { store } from "@/store/store";
import { Dashboard } from "@/pages/Dashboard";

// Ant Design theme configuration (optional)
const theme = {
  token: {
    colorPrimary: "#1890ff",
    borderRadius: 6,
  },
};

function App() {
  return (
    <Provider store={store}>
      <ConfigProvider theme={theme}>
        <Dashboard />
      </ConfigProvider>
    </Provider>
  );
}

export default App;
