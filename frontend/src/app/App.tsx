import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext";
import { SupportProvider } from "../context/SupportContext";
import AppRoutes from "./AppRoutes";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SupportProvider>
          <AppRoutes />
        </SupportProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
