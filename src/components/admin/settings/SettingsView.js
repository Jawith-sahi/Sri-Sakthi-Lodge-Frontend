"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Check, Pencil, Plus, Trash2 } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { Spinner } from "@/components/ui/Spinner";
import { changePassword } from "@/lib/api/auth.api";
import { getAdminErrorMessage } from "@/lib/api/errors";
import { createStaff, deleteStaff, listStaff, updateStaff } from "@/lib/api/staff.api";
import { changePasswordSchema, editStaffSchema, staffSchema } from "@/lib/schemas";

function PasswordCard() {
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const onSubmit = async (v) => {
    setBusy(true);
    try {
      await changePassword({ currentPassword: v.currentPassword, newPassword: v.newPassword });
      toast.success("Password changed successfully.");
      reset();
    } catch (e) {
      toast.error(getAdminErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
      <h2 className="font-serif text-xl font-bold text-primary-900">Change password</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-4 max-w-md space-y-4">
        <Input type="password" label="Current password" error={errors.currentPassword?.message} required {...register("currentPassword")} />
        <Input type="password" label="New password" hint="At least 8 characters." error={errors.newPassword?.message} required {...register("newPassword")} />
        <Input type="password" label="Confirm new password" error={errors.confirmPassword?.message} required {...register("confirmPassword")} />
        <Button type="submit" loading={busy}>Update password</Button>
      </form>
    </section>
  );
}

function StaffDialog({ open, onClose, onCreated }) {
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(staffSchema),
    defaultValues: { username: "", password: "", name: "" },
  });

  const onSubmit = async (v) => {
    setBusy(true);
    try {
      await createStaff({
        name: v.name.trim(),
        username: v.username.trim(),
        password: v.password.trim(),
        role: "owner",
      });
      toast.success("User created successfully.");
      reset();
      onCreated();
      onClose();
    } catch (e) {
      toast.error(getAdminErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Add team member">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Full name" error={errors.name?.message} required {...register("name")} />
        <Input label="Username" hint="Used to sign in." error={errors.username?.message} required {...register("username")} />
        <Input type="password" label="Initial password" hint="At least 8 characters." error={errors.password?.message} required {...register("password")} />
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" type="button" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button type="submit" loading={busy}>Create user</Button>
        </div>
      </form>
    </Modal>
  );
}

function EditStaffDialog({ user: targetUser, open, onClose, onUpdated }) {
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(editStaffSchema),
    defaultValues: {
      name: targetUser?.name || "",
      username: targetUser?.username || "",
      password: "",
    },
  });

  useEffect(() => {
    if (targetUser) {
      reset({
        name: targetUser.name || "",
        username: targetUser.username || "",
        password: "",
      });
    }
  }, [targetUser, reset]);

  const onSubmit = async (v) => {
    if (!targetUser) return;
    setBusy(true);
    try {
      const payload = {
        name: v.name.trim(),
        username: v.username.trim(),
      };
      if (v.password && v.password.trim()) {
        payload.password = v.password.trim();
      }
      await updateStaff(targetUser.id, payload);
      toast.success("User updated successfully.");
      reset();
      onUpdated();
      onClose();
    } catch (e) {
      toast.error(getAdminErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={`Edit user - ${targetUser?.name || ""}`}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Full name" error={errors.name?.message} required {...register("name")} />
        <Input label="Username" hint="Used to sign in." error={errors.username?.message} required {...register("username")} />
        <Input
          type="password"
          label="New password"
          hint="Leave empty to keep existing password. At least 8 characters if changing."
          error={errors.password?.message}
          {...register("password")}
        />
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" type="button" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button type="submit" loading={busy}>Save changes</Button>
        </div>
      </form>
    </Modal>
  );
}

function DeleteStaffDialog({ user: targetUser, open, onClose, onDeleted }) {
  const [busy, setBusy] = useState(false);

  const handleDelete = async () => {
    if (!targetUser) return;
    setBusy(true);
    try {
      await deleteStaff(targetUser.id);
      toast.success(`User "${targetUser.name}" deleted.`);
      onDeleted();
      onClose();
    } catch (e) {
      toast.error(getAdminErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Delete user account" size="sm">
      <div className="space-y-4">
        <p className="text-sm text-ink leading-relaxed">
          Are you sure you want to delete user <strong className="font-bold text-primary-950">{targetUser?.name}</strong> (@{targetUser?.username})?
        </p>
        <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 p-2.5 rounded-xl">
          This user will immediately lose access to the admin panel. This action cannot be undone.
        </p>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" type="button" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button variant="danger" type="button" loading={busy} onClick={handleDelete}>
            Delete user
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function StaffCard() {
  const { user } = useAdmin();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let alive = true;
    listStaff()
      .then((data) => {
        if (alive) setStaff(data || []);
      })
      .catch((e) => {
        toast.error(getAdminErrorMessage(e));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [version]);

  const toggleActive = async (u) => {
    try {
      await updateStaff(u.id, { isActive: !u.isActive });
      toast.success(u.isActive ? "User deactivated." : "User activated.");
      setVersion((v) => v + 1);
    } catch (e) {
      toast.error(getAdminErrorMessage(e));
    }
  };

  return (
    <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div>
          <h2 className="font-serif text-xl font-bold text-primary-900">Users</h2>
          <p className="text-xs text-muted">Who can sign in to this admin panel.</p>
        </div>
        <Button onClick={() => setAdding(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" /> Add user
        </Button>
      </div>

      {loading ? (
        <div className="py-8 flex justify-center"><Spinner size="md" /></div>
      ) : staff.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted">No users found.</p>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden sm:block overflow-x-auto mt-2">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs font-bold uppercase tracking-wider text-muted">
                  <th className="py-3 px-3">User</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {staff.map((u) => {
                  const isSelf = u.id === user?.id;
                  return (
                    <tr key={u.id} className="hover:bg-surface/50 transition-colors">
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-900 text-xs font-bold text-[#E4C987]">
                            {(u.name || "U")[0].toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-primary-900 flex items-center gap-2">
                              {u.name}
                              {isSelf ? (
                                <span className="text-[10px] font-bold text-accent-700 bg-accent-50 border border-accent-200 px-1.5 py-0.2 rounded">
                                  You
                                </span>
                              ) : null}
                            </p>
                            <p className="text-xs text-muted">@{u.username}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        {u.isActive ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" /> Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 border border-gray-200">
                            <span className="h-2 w-2 rounded-full bg-gray-400" /> Inactive
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 px-2.5 text-xs font-medium text-primary-800 hover:text-accent-700 hover:border-accent-400"
                            onClick={() => setEditingUser(u)}
                            title="Edit user details"
                          >
                            <Pencil className="h-3.5 w-3.5 mr-1" /> Edit
                          </Button>

                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isSelf}
                            className={`h-8 px-2.5 text-xs font-medium ${
                              u.isActive
                                ? "text-amber-700 hover:bg-amber-50 hover:border-amber-300"
                                : "text-emerald-700 hover:bg-emerald-50 hover:border-emerald-300"
                            }`}
                            onClick={() => toggleActive(u)}
                            title={isSelf ? "You cannot deactivate your own account" : u.isActive ? "Deactivate user" : "Activate user"}
                          >
                            {u.isActive ? "Deactivate" : "Activate"}
                          </Button>

                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isSelf}
                            className="h-8 px-2.5 text-xs font-medium text-rose-600 hover:bg-rose-50 hover:border-rose-300 disabled:opacity-40"
                            onClick={() => setDeletingUser(u)}
                            title={isSelf ? "You cannot delete your own account" : "Delete user"}
                          >
                            <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="sm:hidden divide-y divide-line pt-2">
            {staff.map((u) => {
              const isSelf = u.id === user?.id;
              return (
                <div key={u.id} className="py-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-900 text-xs font-bold text-[#E4C987]">
                        {(u.name || "U")[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-primary-900 flex items-center gap-1.5">
                          {u.name}
                          {isSelf ? (
                            <span className="text-[10px] font-bold text-accent-700 bg-accent-50 border border-accent-200 px-1.5 py-0.2 rounded">
                              You
                            </span>
                          ) : null}
                        </p>
                        <p className="text-xs text-muted">@{u.username}</p>
                      </div>
                    </div>

                    {u.isActive ? (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 border border-gray-200">
                        <span className="h-1.5 w-1.5 rounded-full bg-gray-400" /> Inactive
                      </span>
                    )}
                  </div>

                  {/* Actions on Mobile */}
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full text-xs font-medium py-1.5 text-primary-800"
                      onClick={() => setEditingUser(u)}
                    >
                      <Pencil className="h-3.5 w-3.5 mr-1" /> Edit
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isSelf}
                      className={`w-full text-xs font-medium py-1.5 ${
                        u.isActive
                          ? "text-amber-700 hover:bg-amber-50"
                          : "text-emerald-700 hover:bg-emerald-50"
                      }`}
                      onClick={() => toggleActive(u)}
                    >
                      {u.isActive ? "Deactivate" : "Activate"}
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isSelf}
                      className="w-full text-xs font-medium py-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-40"
                      onClick={() => setDeletingUser(u)}
                    >
                      <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      <StaffDialog open={adding} onClose={() => setAdding(false)} onCreated={() => setVersion((v) => v + 1)} />
      <EditStaffDialog user={editingUser} open={Boolean(editingUser)} onClose={() => setEditingUser(null)} onUpdated={() => setVersion((v) => v + 1)} />
      <DeleteStaffDialog user={deletingUser} open={Boolean(deletingUser)} onClose={() => setDeletingUser(null)} onDeleted={() => setVersion((v) => v + 1)} />
    </section>
  );
}

export function SettingsView() {
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Settings"
        description="Manage your admin account credentials and authorized lodge staff members."
      />
      <PasswordCard />
      <StaffCard />
    </div>
  );
}
