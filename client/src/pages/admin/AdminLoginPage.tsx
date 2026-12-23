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
 * Password Recovery Flow:
 * - Clicking "Recuperar contraseña" switches to a 2-step recovery form:
 *   1. User enters their email → `POST /api/auth/forgot-password` emails a random 6-digit code.
 *   2. User enters the 6-digit code → `POST /api/auth/verify-recovery-code` authenticates
 *      the session and redirects to `/admin/settings` to set a new password.
 */
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Cake, KeyRound, Lock, Mail } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { requestPasswordRecovery } from "../../services/adminApi";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";

export const AdminLoginPage: React.FC = () => {
  const { login, loginWithRecoveryCode } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  // Recovery mode state: "login" | "request_code" | "verify_code"
  const [mode, setMode] = useState<"login" | "request_code" | "verify_code">(
    "login"
  );
  const [recoveryCode, setRecoveryCode] = useState("");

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

  /**
   * Step 1 of password recovery: sends a random 6-digit code to the user's email.
   */
  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const res = await requestPasswordRecovery(email);
      setInfo(res.message);
      setMode("verify_code");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || "No se pudo enviar el código de recuperación.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Step 2 of password recovery: validates the 6-digit code, logs the user in,
   * and redirects them to `/admin/settings` where they can update their password.
   */
  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await loginWithRecoveryCode(email, recoveryCode);
      navigate("/admin/settings", { replace: true });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || "Código inválido o expirado.";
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
            Panel de Administración ·{" "}
            {mode === "login" ? "Acceso Privado" : "Recuperación de Contraseña"}
          </p>
        </div>

        {mode === "login" && (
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
              <div className="flex items-center justify-between">
                <Label htmlFor="admin-password">Contraseña</Label>
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setInfo("");
                    setMode("request_code");
                  }}
                  className="text-xs font-medium text-rose hover:underline transition-colors"
                >
                  Recuperar contraseña
                </button>
              </div>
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
        )}

        {mode === "request_code" && (
          <form onSubmit={handleRequestCode} className="space-y-4">
            <p className="text-xs text-gray-600 leading-relaxed">
              Ingresá tu correo electrónico de administrador y te enviaremos un
              código de verificación de 6 dígitos para acceder a la configuración
              y actualizar tu contraseña.
            </p>
            <div>
              <Label htmlFor="recovery-email">Correo electrónico</Label>
              <Input
                id="recovery-email"
                type="email"
                placeholder="admin@analiapasteleria.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
              <Mail size={16} />
              {loading ? "Enviando código..." : "Enviar código de 6 dígitos"}
            </Button>

            <button
              type="button"
              onClick={() => {
                setError("");
                setMode("login");
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 text-xs text-gray-500 hover:text-rose transition-colors pt-1"
            >
              <ArrowLeft size={14} />
              Volver al inicio de sesión
            </button>
          </form>
        )}

        {mode === "verify_code" && (
          <form onSubmit={handleVerifyCode} className="space-y-4">
            {info && (
              <div className="p-3 rounded-lg bg-pastel-pink/60 border border-blush text-xs text-gray-700">
                {info}
              </div>
            )}
            <div>
              <Label htmlFor="recovery-code">Código de 6 dígitos</Label>
              <Input
                id="recovery-code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="123456"
                value={recoveryCode}
                onChange={(e) =>
                  setRecoveryCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                required
                className="mt-1.5 text-center text-lg tracking-[0.4em] font-semibold"
              />
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full gap-2"
              disabled={loading || recoveryCode.length !== 6}
            >
              <KeyRound size={16} />
              {loading ? "Verificando..." : "Verificar código e ingresar"}
            </Button>

            <button
              type="button"
              onClick={() => {
                setError("");
                setMode("request_code");
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 text-xs text-gray-500 hover:text-rose transition-colors pt-1"
            >
              <ArrowLeft size={14} />
              Reenviar o cambiar correo
            </button>
          </form>
        )}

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
