/**
 * AdminLoginPage
 *
 * Authentication entry point for the Analia Pasteleria Admin Panel (/admin/login).
 *
 * Managing User Accounts & Passwords:
 * - Administrators can create, edit, activate/deactivate accounts, and reset
 *   passwords from the "Usuarios & Roles" section (`/admin/users`, see `UsersPage.tsx`).
 * - When editing an existing user, leaving the password field blank preserves
 *   their current password; entering a new password hashes and updates it via `PUT /api/users/:id`.
 * - Default seeded accounts for initial setup are defined in `server/prisma/seed.ts`.
 */
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Cake, Lock } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";

export const AdminLoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  /**
   * Submits email and password to `/api/auth/login` via `AuthContext.login`.
   * On success, stores the JWT and redirects to `/admin`.
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/admin", { replace: true });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || "No se pudo iniciar sesión. Verificá tus credenciales.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-pastel-pink p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-blush/40 p-8">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-pastel-pink border border-blush flex items-center justify-center text-rose mb-3">
            <Cake size={26} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            Analia <span className="text-rose font-normal">Pasteleria</span>
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Panel de Administración · Acceso Privado
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="admin-email">Correo electrónico</Label>
            <Input
              id="admin-email"
              type="email"
              placeholder="admin@analiapasteleria.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-1.5"
            />
          </div>

          <div>
            <Label htmlFor="admin-password">Contraseña</Label>
            <Input
              id="admin-password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="mt-1.5"
            />
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          <Button type="submit" className="w-full gap-2" disabled={loading}>
            <Lock size={16} />
            {loading ? "Ingresando..." : "Ingresar al Panel"}
          </Button>
        </form>

        <div className="mt-6 pt-4 border-t border-blush/30 text-center">
          <a
            href="/"
            className="text-xs text-gray-500 hover:text-rose transition-colors"
          >
            ← Volver a la tienda pública
          </a>
        </div>
      </div>
    </div>
  );
};
