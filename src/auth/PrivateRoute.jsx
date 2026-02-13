import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function PrivateRoute({ children }) {
  const { booting, isAuthed } = useAuth();

  if (booting) return <div style={{ padding: 24 }}>로딩중...</div>;
  if (!isAuthed) return <Navigate to="/login" replace />;

  return children;
}
