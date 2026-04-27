import { useState } from 'react';
import { useClients, useCreateClient, useUpdateClient, useDeleteClient } from '@/hooks/useClients';
import { DataTable, Button, Modal, Input, ConfirmDialog } from '@/components/ui';
import type { Client, CreateClientPayload } from '@/types';

export default function ClientsPage() {
  const { data: clients, isLoading: isLoadingClients, refetch } = useClients();
  const { mutate: createClient, isLoading: isCreating } = useCreateClient();
  const { mutate: updateClient, isLoading: isUpdating } = useUpdateClient();
  const { mutate: deleteClient, isLoading: isDeleting } = useDeleteClient();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  
  const [formData, setFormData] = useState<CreateClientPayload>({ name: '', email: '', phone: '', companyName: '' });
  const [clientToDelete, setClientToDelete] = useState<Client | null>(null);

  const handleOpenModal = (client?: Client) => {
    if (client) {
      setEditingClient(client);
      setFormData({ 
        name: client.name, 
        email: client.email || '', 
        phone: client.phone || '', 
        companyName: client.companyName || '' 
      });
    } else {
      setEditingClient(null);
      setFormData({ name: '', email: '', phone: '', companyName: '' });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingClient(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingClient) {
        await updateClient(editingClient.id, formData);
      } else {
        await createClient(formData);
      }
      handleCloseModal();
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async () => {
    if (!clientToDelete) return;
    try {
      await deleteClient(clientToDelete.id);
      setClientToDelete(null);
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const columns = [
    { header: 'Client Name', cell: (item: Client) => <span className="font-medium text-slate-200">{item.name}</span> },
    { header: 'Company', accessor: 'companyName' as const },
    { header: 'Email', accessor: 'email' as const },
    { header: 'Phone', accessor: 'phone' as const },
    { 
      header: 'Actions', 
      cell: (item: Client) => (
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => handleOpenModal(item)}>Edit</Button>
          <Button variant="danger" size="sm" onClick={() => setClientToDelete(item)}>Delete</Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => handleOpenModal()}>New Global Client</Button>
      </div>

      <DataTable 
        data={clients} 
        columns={columns} 
        keyExtractor={(item) => item.id} 
        isLoading={isLoadingClients}
        emptyTitle="No clients found"
        emptyDescription="Add global clients here, then link them to specific teams."
      />

      <Modal 
        isOpen={isModalOpen} 
        onClose={handleCloseModal} 
        title={editingClient ? 'Edit Client' : 'New Client'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input 
            label="Client Name" 
            value={formData.name} 
            onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))} 
            required 
          />
          <Input 
            label="Company Name" 
            value={formData.companyName} 
            onChange={(e) => setFormData(p => ({ ...p, companyName: e.target.value }))} 
          />
          <Input 
            label="Email" 
            type="email" 
            value={formData.email} 
            onChange={(e) => setFormData(p => ({ ...p, email: e.target.value }))} 
          />
          <Input 
            label="Phone" 
            value={formData.phone} 
            onChange={(e) => setFormData(p => ({ ...p, phone: e.target.value }))} 
          />
          
          <div className="pt-4 flex justify-end gap-2">
            <Button variant="ghost" type="button" onClick={handleCloseModal}>Cancel</Button>
            <Button type="submit" isLoading={isCreating || isUpdating}>
              {editingClient ? 'Save Updates' : 'Create Client'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!clientToDelete}
        onClose={() => setClientToDelete(null)}
        onConfirm={handleDelete}
        title="Delete Client"
        message={`Are you sure you want to delete ${clientToDelete?.name}? This removes them globally from all teams.`}
        confirmLabel="Delete Client"
        isLoading={isDeleting}
      />
    </div>
  );
}
