import { useState } from 'react';
import { useRoles, useCreateRole, useUpdateRole, useDeleteRole } from '@/hooks/useRoles';
import { DataTable, Button, Modal, Input, Textarea, ConfirmDialog } from '@/components/ui';
import { PERMISSION_GROUPS, PERMISSION_LABELS } from '@/constants';
import { type SanitizedRole, Permission, type CreateRolePayload } from '@/types';

export default function RolesPage() {
  const { data: roles, isLoading: isLoadingRoles, refetch } = useRoles();
  const { mutate: createRole, isLoading: isCreating } = useCreateRole();
  const { mutate: updateRole, isLoading: isUpdating } = useUpdateRole();
  const { mutate: deleteRole, isLoading: isDeleting } = useDeleteRole();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<SanitizedRole | null>(null);
  
  const [formData, setFormData] = useState<CreateRolePayload>({ name: '', description: '', permissions: [] });
  const [roleToDelete, setRoleToDelete] = useState<SanitizedRole | null>(null);

  const handleOpenModal = (role?: SanitizedRole) => {
    if (role) {
      setEditingRole(role);
      setFormData({ name: role.name, description: role.description || '', permissions: [...role.permissions] });
    } else {
      setEditingRole(null);
      setFormData({ name: '', description: '', permissions: [] });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingRole(null);
  };

  const handleTogglePermission = (checked: boolean, permission: Permission) => {
    setFormData(prev => ({
      ...prev,
      permissions: checked 
        ? [...prev.permissions, permission] 
        : prev.permissions.filter(p => p !== permission)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingRole) {
        await updateRole(editingRole.id, formData);
      } else {
        await createRole(formData);
      }
      handleCloseModal();
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async () => {
    if (!roleToDelete) return;
    try {
      await deleteRole(roleToDelete.id);
      setRoleToDelete(null);
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const columns = [
    { header: 'Role Name', cell: (item: SanitizedRole) => <span className="font-medium text-slate-200">{item.name}</span> },
    { 
      header: 'System Lock', 
      cell: (item: SanitizedRole) => item.isSystem ? (
        <span className="flex items-center gap-1 text-xs font-semibold text-rose-400">
          <svg className="w-3 h-3" viewBox="0 0 16 16" fill="currentColor">
            <path d="M11 6V5a3 3 0 00-6 0v1a2 2 0 00-2 2v5a2 2 0 002 2h6a2 2 0 002-2V8a2 2 0 00-2-2zM6 5a2 2 0 014 0v1H6V5zm1 6.5a.5.5 0 01-1 0v-2a.5.5 0 011 0v2z"/>
          </svg>
          Protected
        </span>
      ) : <span className="text-slate-500">—</span>
    },
    { 
      header: 'Permissions', 
      cell: (item: SanitizedRole) => (
        <span className="text-slate-400">{item.permissions.length} flag(s)</span>
      )
    },
    { 
      header: 'Actions', 
      cell: (item: SanitizedRole) => (
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => handleOpenModal(item)}>Edit</Button>
          <Button variant="danger" size="sm" onClick={() => setRoleToDelete(item)} disabled={item.isSystem}>Delete</Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => handleOpenModal()}>New Role</Button>
      </div>

      <DataTable 
        data={roles} 
        columns={columns} 
        keyExtractor={(item) => item.id} 
        isLoading={isLoadingRoles}
      />

      <Modal 
        isOpen={isModalOpen} 
        onClose={handleCloseModal} 
        title={editingRole ? 'Edit Role' : 'New Role'}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <Input 
              label="Role Name" 
              value={formData.name} 
              onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))} 
              required 
            />
            <Textarea 
              label="Description (Optional)" 
              value={formData.description} 
              onChange={(e) => setFormData(p => ({ ...p, description: e.target.value }))} 
            />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-300 font-display mb-4">Permissions</h3>
            <div className="space-y-6 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
              {PERMISSION_GROUPS.map(group => (
                <div key={group.label} className="bg-slate-900 border border-slate-800 rounded-lg p-4">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">{group.label}</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {group.keys.map(key => (
                      <label key={key} className="flex items-start gap-3 cursor-pointer group/label">
                        <input 
                          type="checkbox" 
                          className="mt-0.5 rounded border-slate-700 bg-slate-800 text-forge-500 focus:ring-forge-500/50 focus:ring-offset-slate-900 transition-colors"
                          checked={formData.permissions.includes(key as Permission)}
                          onChange={(e) => handleTogglePermission(e.target.checked, key as Permission)}
                        />
                        <span className="text-sm text-slate-300 group-hover/label:text-slate-100 transition-colors">
                          {PERMISSION_LABELS[key] || key}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="pt-4 flex justify-end gap-2 border-t border-slate-800">
            <Button variant="ghost" type="button" onClick={handleCloseModal}>Cancel</Button>
            <Button type="submit" isLoading={isCreating || isUpdating}>
              {editingRole ? 'Save Updates' : 'Create Role'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!roleToDelete}
        onClose={() => setRoleToDelete(null)}
        onConfirm={handleDelete}
        title="Delete Role"
        message={`Are you sure you want to delete the ${roleToDelete?.name} role? Users assigned to this role may lose access.`}
        confirmLabel="Delete Role"
        isLoading={isDeleting}
      />
    </div>
  );
}
