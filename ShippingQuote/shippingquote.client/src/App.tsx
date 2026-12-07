import { Navigate, Route, Routes } from "react-router-dom";

import { Login, ProtectedRoute, Register } from "./components/Auth";

import AppShell from "./components/AppShell";
import Carriers from "./components/Carriers";
import Dashboard from "./components/Dashboard/Dashboard";
import DeliveryServices from "./components/DeliveryServices";
import PricingRules from "./components/PricingRules";
import { ROUTES } from "./constants/routes";

function App() {
  return (
    <Routes>
      <Route path={ROUTES.login} element={<Login />} />
      <Route path={ROUTES.register} element={<Register />} />

      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route path={ROUTES.dashboard} element={<Dashboard />} />

        <Route path={ROUTES.carriers} element={<Carriers />} />

        <Route path={ROUTES.deliveryServices} element={<DeliveryServices />} />

        <Route path={ROUTES.pricingRules} element={<PricingRules />} />
      </Route>

      <Route
        path={ROUTES.home}
        element={<Navigate to={ROUTES.dashboard} replace />}
      />

      <Route path="*" element={<Navigate to={ROUTES.dashboard} replace />} />
    </Routes>
  );
}

export default App;
