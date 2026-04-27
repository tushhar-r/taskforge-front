import { useState } from 'react';
import { useUsers, useCreateUser, useUpdateUser, useDeleteUser } from '@/hooks/useUsers';
import { useRoles } from '@/hooks/useRoles';
import { DataTable, Button, Modal, Input, Select, ConfirmDialog } from '@/components/ui';
import type { User, CreateUserPayload } from '@/types';

export default function UsersPage() {
  const { data: usersData, isLoading: isLoadingUsers, refetch } = useUsers();
  const { data: roles, isLoading: isLoadingRoles } = useRoles();
  const { mutate: createUser, isLoading: isCreating } = useCreateUser();
  const { mutate: updateUser, isLoading: isUpdating } = useUpdateUser();
  const { mutate: deleteUser, isLoading: isDeleting } = useDeleteUser();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  
  const [formData, setFormData] = useState<CreateUserPayload>({ name: '', email: '', password: '', roleId: '' });
  
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  const roleOptions = roles.map(r => ({ label: r.name, value: r.id }));

  const handleOpenModal = (user?: User) => {
    if (user) {
      setEditingUser(user);
      setFormData({ name: user.name, email: user.email, password: '', roleId: user.role.id });
    } else {
      setEditingUser(null);
      // Pre-select first role if available
      const defaultRole = roles && roles.length > 0 ? roles[0].id : '';
      setFormData({ name: '', email: '', password: '', roleId: defaultRole });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingUser(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingUser) {
        // password cannot be updated here
        const payload = { name: formData.name, email: formData.email, roleId: formData.roleId };
        await updateUser(editingUser.id, payload);
      } else {
        await createUser(formData);
      }
      handleCloseModal();
      refetch();
    } catch (err) {
      // API client throws errors which we could catch/display globally or via toast
      console.error(err);
    }
  };

  const handleDelete = async () => {
    if (!userToDelete) return;
    try {
      await deleteUser(userToDelete.id);
      setUserToDelete(null);
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const columns = [
    { header: 'Name', accessor: 'name' as const },
    { header: 'Email', accessor: 'email' as const },
    { 
      header: 'Role', 
      cell: (item: User) => (
        <span className="inline-flex items-center rounded-sm bg-forge-500/10 px-2 py-1 text-xs font-medium text-forge-400 ring-1 ring-inset ring-forge-500/20 uppercase">
          {item.role.name}
        </span>
      ) 
    },
    { 
      header: 'Actions', 
      cell: (item: User) => (
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); handleOpenModal(item); }}>Edit</Button>
          <Button variant="danger" size="sm" onClick={(e) => { e.stopPropagation(); setUserToDelete(item); }}>Delete</Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => handleOpenModal()}>New User</Button>
      </div>

      <DataTable 
        data={usersData ?? []} 
        columns={columns} 
        keyExtractor={(item) => item.id} 
        isLoading={isLoadingUsers}
        emptyTitle="No users found"
        emptyDescription="Create a new user to get started."
      />

      <Modal 
        isOpen={isModalOpen} 
        onClose={handleCloseModal} 
        title={editingUser ? 'Edit User' : 'New User'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input 
            label="Name" 
            value={formData.name} 
            onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))} 
            required 
          />
          <Input 
            label="Email" 
            type="email" 
            value={formData.email} 
            onChange={(e) => setFormData(p => ({ ...p, email: e.target.value }))} 
            required 
          />
          {!editingUser && (
            <Input 
              label="Password" 
              type="password" 
              value={formData.password} 
              onChange={(e) => setFormData(p => ({ ...p, password: e.target.value }))} 
              required 
            />
          )}
          <Select 
            label="Role" 
            options={roleOptions} 
            value={formData.roleId || ''} 
            placeholder="Select a role"
            onChange={(e) => setFormData(p => ({ ...p, roleId: e.target.value }))} 
            disabled={isLoadingRoles}
            required
          />
          
          <div className="pt-4 flex justify-end gap-2">
            <Button variant="ghost" type="button" onClick={handleCloseModal}>Cancel</Button>
            <Button type="submit" isLoading={isCreating || isUpdating}>
              {editingUser ? 'Save Updates' : 'Create User'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!userToDelete}
        onClose={() => setUserToDelete(null)}
        onConfirm={handleDelete}
        title="Delete User"
        message={`Are you sure you want to delete ${userToDelete?.name}? This action cannot be undone.`}
        confirmLabel="Delete User"
        isLoading={isDeleting}
      />
    </div>
  );
}
