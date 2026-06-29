import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Layout components
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';

// Page components
import Login from './pages/Login';
import Profile from './pages/Profile';
import Dashboard from './pages/Dashboard';

// Client pages
import ClientList from './pages/Clients/ClientList';
import ClientForm from './pages/Clients/ClientForm';
import ClientDetails from './pages/Clients/ClientDetails';

// Case pages
import CaseBoard from './pages/Cases/CaseBoard';
import CaseForm from './pages/Cases/CaseForm';
import CaseDetails from './pages/Cases/CaseDetails';

// Hearings pages
import HearingsCalendar from './pages/Hearings/HearingsCalendar';
import HearingsList from './pages/Hearings/HearingsList';

// Financial pages
import FinancialOverview from './pages/Financials/FinancialOverview';
import ExpenseTracker from './pages/Financials/ExpenseTracker';

// Document Vault page
import DocumentVault from './pages/Documents/DocumentVault';

// Admin pages
import StaffManagement from './pages/Admin/StaffManagement';
import SystemSettings from './pages/Admin/SystemSettings';

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="min-h-screen bg-background text-on-surface">
      {/* Sidebar navigation */}
      <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />

      {/* Main content viewport */}
      <div className="md:ml-64 min-h-screen flex flex-col transition-all duration-300">
        <Navbar toggleSidebar={toggleSidebar} />
        
        <main className="flex-1 p-margin-mobile md:p-margin-desktop relative z-10">
          <div className="relative z-10">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Unprotected Login */}
          <Route path="/login" element={<Login />} />

          {/* Protected Routes inside layout */}
          <Route path="/*" element={
            <ProtectedRoute>
              <Layout>
                <Routes>
                  {/* Dashboard */}
                  <Route path="/" element={<Dashboard />} />

                  {/* Profile Settings */}
                  <Route path="/profile" element={<Profile />} />

                  {/* Clients CRM */}
                  <Route path="/clients" element={<ClientList />} />
                  <Route path="/clients/new" element={
                    <ProtectedRoute allowedRoles={['admin', 'employee']}>
                      <ClientForm />
                    </ProtectedRoute>
                  } />
                  <Route path="/clients/:id" element={<ClientDetails />} />
                  <Route path="/clients/:id/edit" element={
                    <ProtectedRoute allowedRoles={['admin', 'employee']}>
                      <ClientForm />
                    </ProtectedRoute>
                  } />

                  {/* Cases Board */}
                  <Route path="/cases" element={<CaseBoard />} />
                  <Route path="/cases/new" element={
                    <ProtectedRoute allowedRoles={['admin', 'employee']}>
                      <CaseForm />
                    </ProtectedRoute>
                  } />
                  <Route path="/cases/:id" element={<CaseDetails />} />

                  {/* Hearings / Agenda */}
                  <Route path="/calendar" element={<HearingsCalendar />} />
                  <Route path="/hearings-list" element={<HearingsList />} />

                  {/* Accounting financials & Ledger */}
                  <Route path="/financials" element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <FinancialOverview />
                    </ProtectedRoute>
                  } />

                  {/* Expenses */}
                  <Route path="/expenses" element={<ExpenseTracker />} />

                  {/* Secure Vault */}
                  <Route path="/vault" element={<DocumentVault />} />

                  {/* Admin controls */}
                  <Route path="/staff" element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <StaffManagement />
                    </ProtectedRoute>
                  } />
                  <Route path="/settings" element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <SystemSettings />
                    </ProtectedRoute>
                  } />

                  {/* Fallback to dashboard */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Layout>
            </ProtectedRoute>
          } />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
