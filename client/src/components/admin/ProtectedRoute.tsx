import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { UserRole } from "../../types";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
}) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-pastel-pink/40 text-gray-600 text-sm">
        Verificando sesión...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="p-8 max-w-lg mx-auto mt-12 bg-white rounded-xl shadow-sm border border-blush/40 text-center">
        <h2 className="text-xl font-bold text-gray-900 mb-2">
          Acceso Restringido
        </h2>
        <p className="text-sm text-gray-600">
          Tu rol actual (<strong>{user.role}</strong>) no tiene permisos para
          ver esta sección.
        </p>
      </div>
    );
  }

  return <>{children}</>;
};
