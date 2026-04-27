import { useState, useMemo } from 'react';
import { useMyTimesheets, useCreateTimesheet, useUpdateTimesheet, useTimesheetMutations } from '@/hooks/useTimesheet';
import { useTeams, useTeamClients } from '@/hooks/useTeams';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader, StatCard, Select, MultiSelect, DataTable, Button, Badge, Modal, Input, Textarea, ConfirmDialog } from '@/components/ui';
import { TIMESHEET_STATUS_COLORS } from '@/constants';
import type { TimesheetEntry, CreateTaskLogPayload, CreateTimesheetPayload } from '@/types';

// Grouped display type — multiple clients merged into one row
interface GroupedEntry {
  // Use the first entry's ID as the group key (for the table)
  id: string;
  // All individual entry IDs (for delete/submit actions)
  ids: string[];
  teamId: string;
  teamName?: string;
  clientNames: string;
  date: string;
  totalHours: number;
  notes?: string;
  status: string;
  // The first entry, used for editing
  entry: TimesheetEntry;
}

export default function TimesheetPage() {
  const [filters, setFilters] = useState<{ status: string }>({ status: 'all' });
  
  const { data: timesheetsData, isLoading, refetch } = useMyTimesheets(
    filters.status === 'all' ? undefined : { status: filters.status as any }
  );
  
  const { mutate: createTimesheet, isLoading: isCreating } = useCreateTimesheet();
  const { mutate: updateTimesheet, isLoading: isUpdating } = useUpdateTimesheet();
  const { submit, delete: deleteTimesheet, isLoading: isMutating } = useTimesheetMutations();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<TimesheetEntry | null>(null);
  const [entryToDelete, setEntryToDelete] = useState<TimesheetEntry | null>(null);

  // Form State
  const [teamId, setTeamId] = useState('');
  const [clientIds, setClientIds] = useState<string[]>([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  
  const [mode, setMode] = useState<'quick' | 'tasks'>('quick');
  const [totalHours, setTotalHours] = useState<number>(0);
  const [notes, setNotes] = useState('');
  const [tasks, setTasks] = useState<CreateTaskLogPayload[]>([]);

  // Lookups
  const { data: myTeams } = useTeams();
  const { data: teamClients } = useTeamClients(teamId);

  const timesheets = timesheetsData?.data || [];

  // Group entries that share the same date + team + totalHours + notes into one row
  const groupedTimesheets = useMemo<GroupedEntry[]>(() => {
    const map = new Map<string, GroupedEntry>();
    for (const ts of timesheets) {
      const key = `${ts.date}__${ts.teamId}__${ts.totalHours}__${ts.notes ?? ''}`;
      if (map.has(key)) {
        const g = map.get(key)!;
        g.ids.push(ts.id);
        g.clientNames = [g.clientNames, ts.clientName || ts.clientId].filter(Boolean).join(', ');
      } else {
        map.set(key, {
          id: ts.id,
          ids: [ts.id],
          teamId: ts.teamId,
          teamName: ts.teamName,
          clientNames: ts.clientName || ts.clientId,
          date: ts.date,
          totalHours: ts.totalHours,
          notes: ts.notes,
          status: ts.status,
          entry: ts,
        });
      }
    }
    return Array.from(map.values());
  }, [timesheets]);

  const stats = useMemo(() => {
    const totalHours = timesheets.reduce((acc, ts) => acc + (ts.totalHours || 0), 0);
    const submittedCount = timesheets.filter(ts => ts.status === 'submitted').length;
    const draftCount = timesheets.filter(ts => ts.status === 'draft').length;
    return { totalHours, submittedCount, draftCount };
  }, [timesheets]);

  const handleOpenModal = (entry?: TimesheetEntry) => {
    if (entry) {
      if (entry.status !== 'draft') return;
      setEditingEntry(entry);
      setTeamId(entry.teamId || '');
      setClientIds([entry.clientId]);
      setDate(new Date(entry.date).toISOString().split('T')[0]);
      if (entry.tasks && entry.tasks.length > 0) {
        setMode('tasks');
        setTasks(entry.tasks.map(t => ({ title: t.title, durationMinutes: t.durationMinutes })));
      } else {
        setMode('quick');
        setTotalHours(entry.totalHours);
        setNotes(entry.notes || '');
      }
    } else {
      setEditingEntry(null);
      // Auto-select first team if available
      setTeamId(myTeams && myTeams.length > 0 ? myTeams[0].id : '');
      setClientIds([]);
      setDate(new Date().toISOString().split('T')[0]);
      setMode('quick');
      setTotalHours(0);
      setNotes('');
      setTasks([{ title: '', durationMinutes: 60 }]);
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamId || clientIds.length === 0 || !date) return;
    
    // Auto-calculate total hours if in task mode
    let calculatedTotalHours = totalHours;
    if (mode === 'tasks') {
      const totalMins = tasks.reduce((sum, t) => sum + (t.durationMinutes || 0), 0);
      calculatedTotalHours = Number((totalMins / 60).toFixed(2));
    }

    try {
      if (editingEntry) {
        // Edit only supports single client entry updating
        // We still use current clientId for the single update
        const payload: any = {
          teamId,
          clientId: clientIds[0],
          date,
          ...(mode === 'quick' ? { totalHours, notes } : { tasks, totalHours: calculatedTotalHours })
        };
        await updateTimesheet(editingEntry.id, payload);
      } else {
        // Batch create entries for all selected clients in ONE request
        const payload: CreateTimesheetPayload = {
          teamId,
          clientIds,
          date,
          ...(mode === 'quick' ? { totalHours, notes } : { tasks, totalHours: calculatedTotalHours })
        };
        await createTimesheet(payload);
      }
      setIsModalOpen(false);
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const handleTaskChange = (index: number, key: keyof CreateTaskLogPayload, value: string | number) => {
    const newTasks = [...tasks];
    newTasks[index] = { ...newTasks[index], [key]: value };
    setTasks(newTasks);
  };

  const addTask = () => setTasks([...tasks, { title: '', durationMinutes: 60 }]);
  const removeTask = (index: number) => setTasks(tasks.filter((_, i) => i !== index));

  const columns = [
    { header: 'Date', cell: (item: GroupedEntry) => new Date(item.date).toLocaleDateString() },
    { header: 'Team', cell: (item: GroupedEntry) => item.teamName || item.teamId },
    { header: 'Client(s)', cell: (item: GroupedEntry) => item.clientNames },
    { 
      header: 'Notes', 
      cell: (item: GroupedEntry) => item.notes ? (
        <div className="flex justify-center" title={item.notes}>
          <span className="cursor-help text-slate-500 hover:text-indigo-400 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
          </span>
        </div>
      ) : <span className="text-slate-600 text-xs">—</span>
    },
    { header: 'Hours', cell: (item: GroupedEntry) => <span className="font-mono">{item.totalHours.toFixed(1)}</span> },
    { 
      header: 'Status', 
      cell: (item: GroupedEntry) => <Badge className={TIMESHEET_STATUS_COLORS[item.status as keyof typeof TIMESHEET_STATUS_COLORS]}>{item.status.toUpperCase()}</Badge> 
    },
    { 
      header: 'Actions', 
      cell: (item: GroupedEntry) => (
        <div className="flex items-center gap-2">
          {item.status === 'draft' && (
            <>
              <Button variant="ghost" size="sm" onClick={() => handleOpenModal(item.entry)}>Edit</Button>
              <Button variant="success" size="sm" onClick={async () => { 
                await Promise.all(item.ids.map(id => submit(id)));
                refetch(); 
              }} disabled={isMutating}>Submit</Button>
              <Button variant="danger" size="sm" onClick={() => setEntryToDelete(item.entry)}>Delete</Button>
            </>
          )}
          {item.status === 'submitted' && <span className="text-xs text-slate-500 italic">Locked</span>}
        </div>
      )
    }
  ];
  return (
    <DashboardLayout title="My Timesheets">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-end mb-8">
        <PageHeader title="Timesheets" subtitle="Track your daily hours and submit them for review." />
        <Button onClick={() => handleOpenModal()}>New Entry</Button>
      </div>

      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard title="Total Logged" value={stats.totalHours.toFixed(1)} icon={<span className="text-xl">⏱️</span>} />
          <StatCard title="Drafts" value={stats.draftCount} icon={<span className="text-xl">📝</span>} />
          <StatCard title="Submitted" value={stats.submittedCount} icon={<span className="text-xl">✅</span>} />
        </div>

        <div className="bg-slate-925 shadow-card border border-slate-800 rounded-xl p-4">
          <div className="flex gap-4 mb-4">
            <div className="w-48">
              <Select 
                label="Filter Status" 
                value={filters.status} 
                onChange={e => setFilters({ status: e.target.value })}
                options={[{label: 'All Statuses', value: 'all'}, {label: 'Submitted', value: 'submitted'}, {label: 'Draft', value: 'draft'}]}
              />
            </div>
            <div className="flex items-end">
              <Button variant="secondary" onClick={() => refetch()} isLoading={isLoading}>Refresh</Button>
            </div>
          </div>

          <DataTable 
            data={groupedTimesheets} 
            columns={columns} 
            keyExtractor={item => item.id}
            isLoading={isLoading}
            emptyTitle="No timesheets found"
          />
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingEntry ? 'Edit Timesheet' : 'New Timesheet'}>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Select 
              label="Team" 
              required
              placeholder="Select a team"
              disabled={!!editingEntry}
              value={teamId}
              onChange={e => { setTeamId(e.target.value); setClientIds([]); }}
              options={(myTeams || []).map(t => ({ label: t.name, value: t.id }))}
            />
            <MultiSelect 
              label="Clients" 
              disabled={!!editingEntry}
              value={clientIds}
              onChange={setClientIds}
              placeholder={teamId ? "Select clients..." : "Pick a team first"}
              options={(teamClients || []).map(tc => {
                const clientObj = typeof tc.clientId === 'object' ? tc.clientId : null;
                return { 
                  label: clientObj?.name || 'Unknown Client', 
                  value: clientObj?.id || (tc.clientId as string) 
                };
              })}
            />
            <Input 
              label="Date" 
              type="date" 
              required 
              value={date}
              onChange={e => setDate(e.target.value)}
            />
          </div>

          {/* Toggle Mode */}
          <div className="flex bg-slate-900 rounded-lg p-1 border border-slate-800">
            <button
              type="button"
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${mode === 'quick' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'}`}
              onClick={() => setMode('quick')}
            >
              Quick Entry
            </button>
            <button
              type="button"
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${mode === 'tasks' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'}`}
              onClick={() => setMode('tasks')}
            >
              Task Breakdown
            </button>
          </div>

          {mode === 'quick' ? (
            <div className="space-y-4 animate-fade-in">
              <Input 
                label="Total Hours" 
                type="number" 
                step="0.1" 
                min="0"
                max="24"
                required={mode === 'quick'}
                value={totalHours || ''}
                onChange={e => setTotalHours(parseFloat(e.target.value))}
              />
              <Textarea 
                label="Notes (Optional)" 
                value={notes}
                onChange={e => setNotes(e.target.value)}
              />
            </div>
          ) : (
            <div className="space-y-4 animate-fade-in">
              <label className="block text-sm font-medium text-slate-300 font-display">Tasks Logged</label>
              {tasks.map((task, idx) => (
                <div key={idx} className="flex gap-3 items-start bg-slate-900 border border-slate-800 p-3 rounded-lg">
                  <div className="flex-1">
                    <Input 
                      placeholder="What did you work on?" 
                      required={mode === 'tasks'}
                      value={task.title}
                      onChange={e => handleTaskChange(idx, 'title', e.target.value)}
                    />
                  </div>
                  <div className="w-32">
                    <Input 
                      type="number" 
                      placeholder="Minutes"
                      min="1"
                      required={mode === 'tasks'}
                      value={task.durationMinutes || ''}
                      onChange={e => handleTaskChange(idx, 'durationMinutes', parseInt(e.target.value))}
                    />
                  </div>
                  <Button variant="ghost" size="sm" type="button" className="mt-1 text-slate-500 hover:text-rose-400 px-2" onClick={() => removeTask(idx)}>✕</Button>
                </div>
              ))}
              <Button type="button" variant="secondary" size="sm" onClick={addTask} className="w-full">+ Add Another Task</Button>
            </div>
          )}

          <div className="pt-4 flex justify-end gap-2 border-t border-slate-800">
            <Button variant="ghost" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={isCreating || isUpdating} disabled={isMutating}>Save Entry</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!entryToDelete}
        onClose={() => setEntryToDelete(null)}
        onConfirm={async () => {
          if (entryToDelete) {
            await deleteTimesheet(entryToDelete.id);
            setEntryToDelete(null);
            refetch();
          }
        }}
        title="Delete Timesheet"
        message="Are you sure you want to delete this timesheet entry?"
        confirmLabel="Delete"
        isLoading={isMutating}
      />
    </DashboardLayout>
  );
}
