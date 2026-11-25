"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Check, Plus } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Button } from "@/components/ui/Button";
import { Checkbox, Input, Select } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { MetaBadge } from "@/components/ui/StatusBadge";
import { Notice } from "@/components/ui/States";
import { Spinner } from "@/components/ui/Spinner";
import { changePassword } from "@/lib/api/auth.api";
import { getAdminErrorMessage } from "@/lib/api/errors";
import { createStaff, listStaff, updateStaff } from "@/lib/api/staff.api";
import { changePasswordSchema, staffSchema } from "@/lib/schemas";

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
      toast.success("Password changed.");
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
    defaultValues: { username: "", password: "", name: "", role: "staff" },
  });

  const onSubmit = async (v) => {
    setBusy(true);
    try {
      await createStaff(v);
      toast.success("User created.");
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
        <Select label="Role" error={errors.role?.message} {...register("role")}>
          <option value="staff">Staff (view and manage bookings/rooms)</option>
          <option value="owner">Owner (full access including user management)</option>
        </Select>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={busy}>Create user</Button>
        </div>
      </form>
    </Modal>
  );
}

function StaffCard() {
  const { user } = useAdmin();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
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
      ) : null}

      <ul className="divide-y divide-line pt-2">
        {staff.map((u) => (
          <li key={u.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div>
              <p className="font-semibold text-primary-900">{u.name}</p>
              <p className="text-sm text-muted">{u.username} · <span className="capitalize">{u.role}</span></p>
            </div>
            <div className="flex items-center gap-3">
              <MetaBadge value={u.isActive ? "active" : "inactive"} meta={{ active: { label: "Active", tone: "green" }, inactive: { label: "Inactive", tone: "gray" } }} />
              {u.id !== user?.id ? (
                <Button variant="outline" size="sm" onClick={() => toggleActive(u)}>{u.isActive ? "Deactivate" : "Activate"}</Button>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
      <StaffDialog open={adding} onClose={() => setAdding(false)} onCreated={() => setVersion((v) => v + 1)} />
    </section>
  );
}

export function SettingsView() {
  const { isOwner } = useAdmin();
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Settings"
        description="Manage your admin account credentials and authorized lodge staff members."
      />
      <PasswordCard />
      {isOwner ? <StaffCard /> : <Notice tone="info">User management is available to the owner only.</Notice>}
    </div>
  );
}
