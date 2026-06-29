import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <span className="material-symbols-outlined text-[48px] text-primary animate-spin">sync</span>
        <p className="mt-4 text-outline text-label-md tracking-widest uppercase">Decryption in progress...</p>
      </div>
    );
  }

  if (!user) {
    // Redirect to login if not logged in
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to home/dashboard if not authorized
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
