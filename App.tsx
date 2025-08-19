
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { SignInPage, ForgotPasswordPage, AuthLayout } from './components/Auth';
import { MainLayout } from './components/Layout';
import { DashboardPage } from './components/Dashboard';

function App(): React.ReactNode {
  return (
    <HashRouter>
      <Routes>
        <Route element={<AuthLayout />}>
          <Route path="/auth/sign-in" element={<SignInPage />} />
          <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />
        </Route>
        <Route element={<MainLayout />}>
          <Route path="/main/dashboard" element={<DashboardPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/main/dashboard" replace />} />
      </Routes>
    </HashRouter>
  );
}

export default App;
