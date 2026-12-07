import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";

import { ROUTES } from "../../../constants/routes";
import { isAuthenticated } from "../../../utils/auth";

interface Props {
  children: ReactNode;
}

function ProtectedRoute({ children }: Props) {
  if (!isAuthenticated()) {
    return <Navigate to={ROUTES.login} replace />;
  }

  return children;
}

export default ProtectedRoute;