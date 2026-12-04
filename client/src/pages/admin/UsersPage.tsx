/**
 * UsersPage (/admin/users)
 *
 * Admin-only module for managing staff accounts, roles, and passwords.
 *
 * How to Edit User Accounts & Passwords:
 * 1. Click the pencil icon on any user row to open the edit modal (`openEdit`).
 * 2. Update name, email, role (`admin`, `editor`, `author`, `order_manager`),
 *    or active status (`isActive`).
 * 3. To change the user's password, type a new one in the Password field.
 *    Leave the Password field empty to keep the existing password unchanged.
 * 4. Submit to persist changes via `PUT /api/users/:id` (hashed with bcryptjs on the server).
 */
import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import {
  createUser,
  deleteUser,
  fetchUsers,
  updateUser,
} from "../../services/adminApi";
import { AdminUser, UserRole } from "../../types";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";

const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Administrador",
  editor: "Editor",
  author: "Autor",
  order_manager: "Gestor de Pedidos",
};

export const UsersPage: React.FC = () => {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminUser | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("order_manager");
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");

  const load = () => fetchUsers().then(setUsers);

  useEffect(() => {
    load();
  }, []);

  /** Opens the modal in creation mode with default `order_manager` role. */
  const openCreate = () => {
    setEditing(null);
    setName("");
    setEmail("");
    setPassword("");
    setRole("order_manager");
    setIsActive(true);
    setError("");
    setModalOpen(true);
  };

  /** Opens the modal pre-filled with the selected user; password stays blank unless changing it. */
  const openEdit = (u: AdminUser) => {
    setEditing(u);
    setName(u.name);
    setEmail(u.email);
    setPassword("");
    setRole(u.role);
    setIsActive(u.isActive ?? true);
    setError("");
    setModalOpen(true);
  };

  /** Creates a new user or updates an existing account (only sends password if non-empty). */
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      if (editing) {
        await updateUser(editing.id, {
          name,
          email,
          role,
          isActive,
          ...(password ? { password } : {}),
        });
      } else {
        await createUser({ name, email, password, role, isActive });
      }
      setModalOpen(false);
      load();
    } catch (err: unknown) {
      setError(
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || "Error al guardar usuario."
      );
    }
  };

  const handleDelete = async (u: AdminUser) => {
    if (!window.confirm(`¿Eliminar al usuario "${u.email}"?`)) return;
    try {
      await deleteUser(u.id);
      load();
    } catch (err: unknown) {
      alert(
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || "No se pudo eliminar el usuario."
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Gestión de Usuarios y Roles
          </h1>
          <p className="text-sm text-gray-500">
            Asigná permisos diferenciados para administradores, editores,
            autores y empleados de pedidos.
          </p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus size={16} />
          Nuevo Usuario
        </Button>
      </div>

      <div className="bg-white rounded-xl border border-blush/40 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-pastel-pink/40 text-xs uppercase text-gray-600">
            <tr>
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Rol</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-pastel-pink/10">
                <td className="px-4 py-3 font-semibold text-gray-900">
                  {u.name}
                </td>
                <td className="px-4 py-3 text-gray-600">{u.email}</td>
                <td className="px-4 py-3">
                  <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium bg-pastel-pink text-rose">
                    {ROLE_LABELS[u.role]}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                      u.isActive
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {u.isActive ? "Activo" : "Inactivo"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    onClick={() => openEdit(u)}
                    className="p-1.5 rounded-lg text-gray-600 hover:bg-pastel-pink hover:text-rose"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(u)}
                    className="p-1.5 rounded-lg text-gray-600 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl">
            <h2 className="text-lg font-bold text-gray-900 mb-4">
              {editing ? "Editar Usuario" : "Nuevo Usuario"}
            </h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <Label>Nombre</Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Email</Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label>
                  Contraseña {editing && "(dejar vacío para no cambiar)"}
                </Label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required={!editing}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Rol</Label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="mt-1 w-full h-10 rounded-lg border border-blush bg-white px-3 text-sm"
                >
                  <option value="admin">Administrador (Acceso total)</option>
                  <option value="editor">Editor (Catálogo y Contenido)</option>
                  <option value="author">Autor (Solo Artículos y Media)</option>
                  <option value="order_manager">
                    Gestor de Pedidos (Solo Pedidos y Mensajes)
                  </option>
                </select>
              </div>
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                Cuenta activa
              </label>

              {error && (
                <p className="text-xs text-red-600 bg-red-50 p-2 rounded">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                >
                  Cancelar
                </Button>
                <Button type="submit">Guardar</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
