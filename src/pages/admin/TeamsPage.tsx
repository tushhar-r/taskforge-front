import { useState, useEffect } from 'react';
import { useTeams, useCreateTeam, useUpdateTeam, useDeleteTeam, useTeamMembers, useTeamClients, useTeamMutations } from '@/hooks/useTeams';
import { useUsers } from '@/hooks/useUsers';
import { useClients } from '@/hooks/useClients';
import { DataTable, Button, Modal, Input, Textarea, ConfirmDialog, Select } from '@/components/ui';
import type { Team, CreateTeamPayload } from '@/types';

export default function TeamsPage() {
  const { data: teams, isLoading: isLoadingTeams, refetch } = useTeams();
  const { mutate: createTeam, isLoading: isCreating } = useCreateTeam();
  const { mutate: updateTeam, isLoading: isUpdating } = useUpdateTeam();
  const { mutate: deleteTeam, isLoading: isDeleting } = useDeleteTeam();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  
  const [formData, setFormData] = useState<CreateTeamPayload>({ name: '', description: '' });
  const [teamToDelete, setTeamToDelete] = useState<Team | null>(null);

  // Drawer / Side Panel State
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const selectedTeamDetails = teams.find(t => t.id === selectedTeamId) || null;

  // Render variables
  const handleOpenModal = (team?: Team) => {
    if (team) {
      setEditingTeam(team);
      setFormData({ name: team.name, description: team.description || '' });
    } else {
      setEditingTeam(null);
      setFormData({ name: '', description: '' });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTeam(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingTeam) {
        await updateTeam(editingTeam.id, formData);
      } else {
        await createTeam(formData);
      }
      handleCloseModal();
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async () => {
    if (!teamToDelete) return;
    try {
      await deleteTeam(teamToDelete.id);
      setTeamToDelete(null);
      if (selectedTeamId === teamToDelete.id) setSelectedTeamId(null);
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const columns = [
    { header: 'Team Name', cell: (item: Team) => <span className="font-medium text-slate-200">{item.name}</span> },
    { header: 'Description', cell: (item: Team) => <span className="text-slate-400 truncate max-w-[200px] block">{item.description || '—'}</span> },
    { 
      header: 'Actions', 
      cell: (item: Team) => (
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setSelectedTeamId(item.id)}>Manage</Button>
          <Button variant="ghost" size="sm" onClick={() => handleOpenModal(item)}>Edit</Button>
          <Button variant="danger" size="sm" onClick={() => setTeamToDelete(item)}>Delete</Button>
        </div>
      )
    }
  ];

  return (
    <div className="flex gap-6 h-[calc(100vh-14rem)]">
      {/* Main Table */}
      <div className={`flex-1 transition-all duration-300 ${selectedTeamId ? 'hidden lg:block lg:w-1/2' : 'w-full'}`}>
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => handleOpenModal()}>New Team</Button>
          </div>
          <DataTable 
            data={teams} 
            columns={columns} 
            keyExtractor={(item) => item.id} 
            isLoading={isLoadingTeams}
          />
        </div>
      </div>

      {/* Slide-in Detail Panel */}
      {selectedTeamId && selectedTeamDetails && (
        <div className="flex-1 lg:w-1/2 bg-slate-925 shadow-card border border-slate-800 rounded-xl overflow-hidden flex flex-col animate-fade-in">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/50">
            <h2 className="text-lg font-bold text-slate-200 font-display">Manage: {selectedTeamDetails.name}</h2>
            <button onClick={() => setSelectedTeamId(null)} className="text-slate-400 hover:text-slate-200">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M15 5L5 15M5 5l10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">
            <TeamDetailPanel teamId={selectedTeamId} />
          </div>
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingTeam ? 'Edit Team' : 'New Team'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Team Name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
          <Textarea label="Description" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
          <div className="pt-4 flex justify-end gap-2">
            <Button variant="ghost" type="button" onClick={handleCloseModal}>Cancel</Button>
            <Button type="submit" isLoading={isCreating || isUpdating}>{editingTeam ? 'Save' : 'Create'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!teamToDelete}
        onClose={() => setTeamToDelete(null)}
        onConfirm={handleDelete}
        title="Delete Team"
        message={`Are you sure you want to delete ${teamToDelete?.name}?`}
        confirmLabel="Delete"
        isLoading={isDeleting}
      />
    </div>
  );
}

function TeamDetailPanel({ teamId }: { teamId: string }) {
  const [activeTab, setActiveTab] = useState<'members' | 'clients'>('members');
  
  const { data: members, isLoading: loadingMembers, refetch: refetchMembers } = useTeamMembers(teamId);
  const { data: teamClients, isLoading: loadingTeamClients, refetch: refetchTeamClients } = useTeamClients(teamId);
  const { data: allClients } = useClients();
  const { data: allUsers } = useUsers();
  
  const { addMember, removeMember, linkClient, unlinkClient, isLoading: mutating } = useTeamMutations();

  const [addUserId, setAddUserId] = useState('');
  const [addRoleId, setAddRoleId] = useState<'manager' | 'employee'>('employee');
  const [addClientId, setAddClientId] = useState('');

  // Auto-select first user/client when lists load to enable buttons
  useEffect(() => {
    if (!addUserId && allUsers && allUsers.length > 0) {
      setAddUserId(allUsers[0].id);
    }
  }, [allUsers, addUserId]);

  useEffect(() => {
    if (!addClientId && allClients) {
      const linkableClients = allClients.filter(c => !teamClients.find(tc => tc.id === c.id));
      if (linkableClients.length > 0) {
        setAddClientId(linkableClients[0].id);
      }
    }
  }, [allClients, teamClients, addClientId]);

  const handleAddMember = async () => {
    if (!addUserId) return;
    try {
      await addMember(teamId, { userId: addUserId, role: addRoleId });
      setAddUserId('');
      refetchMembers();
    } catch {}
  };

  const handleLinkClient = async () => {
    if (!addClientId) return;
    try {
      await linkClient(teamId, addClientId);
      setAddClientId('');
      refetchTeamClients();
    } catch {}
  };

  const handleRemoveMember = async (userId: string) => {
    try {
      await removeMember(teamId, userId);
      refetchMembers();
    } catch {}
  };

  const handleUnlinkClient = async (clientId: string) => {
    try {
      await unlinkClient(teamId, clientId);
      refetchTeamClients();
    } catch {}
  };

  return (
    <div className="p-6 space-y-6">
      {/* Mini Tabs */}
      <div className="flex gap-4 border-b border-slate-800 pb-2">
        <button 
          onClick={() => setActiveTab('members')}
          className={`text-sm font-medium pb-2 border-b-2 transition-colors ${activeTab === 'members' ? 'border-forge-500 text-forge-400' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
        >
          Members ({(members || []).length})
        </button>
        <button 
          onClick={() => setActiveTab('clients')}
          className={`text-sm font-medium pb-2 border-b-2 transition-colors ${activeTab === 'clients' ? 'border-forge-500 text-forge-400' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
        >
          Linked Clients ({(teamClients || []).length})
        </button>
      </div>

      {activeTab === 'members' && (
        <div className="space-y-6">
          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <Select 
                label="User" 
                options={(allUsers || []).map(u => ({ label: u.name, value: u.id }))}
                value={addUserId}
                onChange={e => setAddUserId(e.target.value)}
              />
            </div>
            <div className="w-32">
              <Select 
                label="Team Role" 
                options={[{ label: 'Employee', value: 'employee' }, { label: 'Manager', value: 'manager' }]}
                value={addRoleId}
                onChange={e => setAddRoleId(e.target.value as any)}
              />
            </div>
            <Button onClick={handleAddMember} disabled={!addUserId || mutating} size="sm" className="mb-0.5">Add User</Button>
          </div>

          <div className="border border-slate-800 rounded-lg overflow-hidden">
            {loadingMembers ? <div className="p-4 text-center text-sm text-slate-500">Loading...</div> : members.length === 0 ? <div className="p-4 text-center text-sm text-slate-500">No members in this team.</div> : (
              <ul className="divide-y divide-slate-800">
                {members.map(m => {
                  const userObj = typeof m.userId === 'object' ? m.userId : null;
                  return (
                    <li key={m.id} className="p-3 flex items-center justify-between hover:bg-slate-900/50">
                      <div>
                        <p className="text-sm font-medium text-slate-200">{userObj?.name || 'Unknown User'}</p>
                        <p className="text-xs text-slate-500 capitalize">{m.role}</p>
                      </div>
                      <Button variant="danger" size="sm" onClick={() => handleRemoveMember(userObj?.id || m.userId as string)} disabled={mutating}>Remove</Button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>
      )}

      {activeTab === 'clients' && (
        <div className="space-y-6">
          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <Select 
                label="Global Client" 
                options={(allClients || [])
                  .filter(c => !(teamClients || []).find(tc => (typeof tc.clientId === 'object' ? tc.clientId.id : tc.clientId) === c.id))
                  .map(c => ({ label: c.name, value: c.id }))}
                value={addClientId}
                onChange={e => setAddClientId(e.target.value)}
              />
            </div>
            <Button onClick={handleLinkClient} disabled={!addClientId || mutating} size="sm" className="mb-0.5">Link Client</Button>
          </div>

          <div className="border border-slate-800 rounded-lg overflow-hidden">
            {loadingTeamClients ? <div className="p-4 text-center text-sm text-slate-500">Loading...</div> : (teamClients || []).length === 0 ? <div className="p-4 text-center text-sm text-slate-500">No linked clients.</div> : (
              <ul className="divide-y divide-slate-800">
                {(teamClients || []).map(tc => {
                  const clientObj = typeof tc.clientId === 'object' ? tc.clientId : null;
                  return (
                    <li key={tc.id} className="p-3 flex items-center justify-between hover:bg-slate-900/50">
                      <div>
                        <p className="text-sm font-medium text-slate-200">{clientObj?.name || 'Unknown Client'}</p>
                      </div>
                      <Button variant="danger" size="sm" onClick={() => handleUnlinkClient(clientObj?.id || tc.clientId as string)} disabled={mutating}>Unlink</Button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
