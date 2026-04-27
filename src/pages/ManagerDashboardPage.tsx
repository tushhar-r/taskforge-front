import { useState, useMemo } from 'react';
import { useTeams, useTeamMembers, useTeamClients } from '@/hooks/useTeams';
import { useTeamTimesheets, useTimesheetMutations } from '@/hooks/useTimesheet';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader, StatCard, Select, DataTable, Button, Badge } from '@/components/ui';
import { TIMESHEET_STATUS_COLORS } from '@/constants';
import type { TimesheetEntry } from '@/types';

export default function ManagerDashboardPage() {
  
  // 1. Fetch all teams (for demo, we fetch all. In a real app we'd fetch teams this manager belongs to)
  const { data: allTeams } = useTeams();
  
  // 2. Select first team by default, or let them pick
  const [selectedTeamId, setSelectedTeamId] = useState<string>('');
  
  // Update selected team if not set and teams load
  if (!selectedTeamId && allTeams && allTeams.length > 0) {
    setSelectedTeamId(allTeams[0].id);
  }

  // 3. Manager state for this team
  const { data: teamMembers } = useTeamMembers(selectedTeamId);
  const { data: teamClients } = useTeamClients(selectedTeamId);
  
  // Extra filters
  const [clientId, setClientId] = useState<string>('');
  const [status, setStatus] = useState<string>('all');

  const { data: timesheetsData, isLoading, refetch } = useTeamTimesheets(
    selectedTeamId, 
    { clientId: clientId || undefined, status: status === 'all' ? undefined : status as any }
  );

  const { exportTeamEntries, isLoading: isExporting } = useTimesheetMutations();

  const handleExport = async () => {
    if (!selectedTeamId) return;
    try {
      await exportTeamEntries(selectedTeamId, { clientId: clientId || undefined, status: status === 'all' ? undefined : status as any });
    } catch (err) {
      alert('Export failed');
    }
  };

  const timesheets = timesheetsData?.data || [];

  const stats = useMemo(() => {
    const totalHours = timesheets.reduce((acc, ts) => acc + (ts.totalHours || 0), 0);
    const submittedCount = timesheets.filter(ts => ts.status === 'submitted').length;
    const draftCount = timesheets.filter(ts => ts.status === 'draft').length;
    return { totalHours, submittedCount, draftCount };
  }, [timesheets]);

  const columns = [
    { header: 'Employee', cell: (item: TimesheetEntry) => <span className="font-medium text-slate-200">{item.employeeName}</span> },
    { header: 'Client', cell: (item: TimesheetEntry) => item.clientName },
    { header: 'Date', cell: (item: TimesheetEntry) => new Date(item.date).toLocaleDateString() },
    { header: 'Hours', cell: (item: TimesheetEntry) => <span className="font-mono">{item.totalHours.toFixed(1)}</span> },
    { 
      header: 'Status', 
      cell: (item: TimesheetEntry) => (
        <Badge className={TIMESHEET_STATUS_COLORS[item.status]}>
          {item.status.toUpperCase()}
        </Badge>
      ) 
    },
  ];

  return (
    <DashboardLayout title="Team Dashboard">
      <div className="flex flex-col md:flex-row justify-between gap-4 mb-8">
        <PageHeader 
          title="Overview" 
          subtitle="View and export timesheets for your team."
        />
        <div className="w-64 pt-2">
          {allTeams.length > 0 ? (
            <Select 
              value={selectedTeamId}
              onChange={(e) => setSelectedTeamId(e.target.value)}
              options={allTeams.map(t => ({ label: t.name, value: t.id }))}
              label="Select Team"
            />
          ) : (
            <div className="text-sm text-slate-500">You do not belong to any teams.</div>
          )}
        </div>
      </div>

      {selectedTeamId ? (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <StatCard 
              title="Team Members" 
              value={teamMembers.length} 
              icon={(<svg className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" /></svg>)} 
            />
            <StatCard 
              title="Total Hours" 
              value={stats.totalHours.toFixed(1)} 
              icon={(<svg className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" /></svg>)} 
            />
            <StatCard 
              title="Submitted" 
              value={stats.submittedCount} 
              icon={(<svg className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>)} 
            />
            <StatCard 
              title="Drafts" 
              value={stats.draftCount} 
              icon={(<svg className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" /></svg>)} 
            />
          </div>

          <div className="bg-slate-925 shadow-card border border-slate-800 rounded-xl p-4">
            <div className="flex flex-col md:flex-row gap-4 justify-between items-end mb-4">
              <div className="flex gap-4">
                <div className="w-48">
                  <Select 
                    label="Filter by Client" 
                    value={clientId} 
                    onChange={e => setClientId(e.target.value)}
                    options={[
                      {label: 'All Clients', value: ''}, 
                      ...(teamClients || []).map(tc => {
                        const clientObj = typeof tc.clientId === 'object' ? tc.clientId : null;
                        return { 
                          label: clientObj?.name || 'Unknown Client', 
                          value: clientObj?.id || (tc.clientId as string) 
                        };
                      })
                    ]}
                  />
                </div>
                <div className="w-48">
                  <Select 
                    label="Status" 
                    value={status} 
                    onChange={e => setStatus(e.target.value)}
                    options={[{label: 'All Statuses', value: 'all'}, {label: 'Submitted', value: 'submitted'}, {label: 'Draft', value: 'draft'}]}
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => refetch()}>Refresh View</Button>
                <Button onClick={handleExport} isLoading={isExporting} disabled={timesheets.length === 0}>
                  Export CSV
                </Button>
              </div>
            </div>

            <DataTable 
              data={timesheets} 
              columns={columns} 
              keyExtractor={item => item.id}
              isLoading={isLoading}
              emptyTitle="No timesheets found"
              emptyDescription="Adjust your filters or select a different team."
            />
          </div>

        </div>
      ) : null}
    </DashboardLayout>
  );
}
