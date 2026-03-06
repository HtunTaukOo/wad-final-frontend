import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useUser } from "../contexts/UserContext";

export default function Logout() {
  const { logout } = useUser();

  useEffect(() => {
    logout();
  }, [logout]);

  return <Navigate to="/login" replace />;
}
