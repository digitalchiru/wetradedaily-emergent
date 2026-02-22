import { useState, useEffect } from "react";
import { 
  Shield, CheckCircle2, XCircle, Clock, Search, Filter, RefreshCw,
  User, Mail, Send, Wallet, Eye, ChevronDown, AlertTriangle, FileText,
  Download, MoreVertical, Ban, Menu
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { strategyVaultService, AccessRequest, License, VerificationStatus } from "@/services/strategyVault";
import { cn } from "@/lib/utils";
import TickerBar from "@/components/trade-room/TickerBar";
import { AppSidebar } from "@/components/shared/AppSidebar";

type AdminTab = "requests" | "licenses";

// ─── Request Detail Modal ────────────────────────────────────────────────────

interface RequestDetailModalProps {
  request: AccessRequest | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApprove: (requestId: string, approve: boolean, notes: string) => Promise<void>;
}

const RequestDetailModal = ({ request, open, onOpenChange, onApprove }: RequestDetailModalProps) => {
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [action, setAction] = useState<"approve" | "reject" | null>(null);

  if (!request) return null;

  const handleAction = async (approve: boolean) => {
    setLoading(true);
    setAction(approve ? "approve" : "reject");
    try {
      await onApprove(request.request_id, approve, notes);
      onOpenChange(false);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setAction(null);
    }
  };

  const isPending = request.verification_status === "pending";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] sm:max-w-lg bg-card border-border rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-lg">Access Request Details</DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Review and process this access request.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          {/* Status Badge */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Status</span>
            <StatusBadge status={request.verification_status} />
          </div>

          {/* Request Info Grid */}
          <div className="grid grid-cols-2 gap-3">
            <InfoItem label="Request ID" value={request.request_id} mono />
            <InfoItem label="Strategy" value={request.strategy_name} />
            <InfoItem label="Full Name" value={request.full_name} />
            <InfoItem label="Email" value={request.email} />
            <InfoItem label="Telegram" value={request.telegram_id || "N/A"} />
            <InfoItem label="Broker" value={request.broker} />
            <InfoItem label="Account Type" value={request.account_type} />
            <InfoItem label="Account #" value={request.account_number} mono />
            <InfoItem label="Account Size" value={request.account_size} />
            <InfoItem label="Submitted" value={new Date(request.created_at).toLocaleString()} />
          </div>

          {/* Screenshot */}
          {request.screenshot_url && (
            <div className="p-3 bg-secondary/50 rounded-xl border border-border/50">
              <p className="text-xs text-muted-foreground mb-2">Screenshot Proof</p>
              <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                <Eye className="w-3.5 h-3.5" /> View Screenshot
              </Button>
            </div>
          )}

          {/* Admin Actions (only for pending) */}
          {isPending && (
            <>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Admin Notes</Label>
                <Textarea 
                  placeholder="Add notes about this request..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="min-h-[80px] text-sm"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <Button 
                  onClick={() => handleAction(true)}
                  disabled={loading}
                  className="flex-1 gap-1.5"
                >
                  {loading && action === "approve" ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  Approve & Create License
                </Button>
                <Button 
                  variant="destructive"
                  onClick={() => handleAction(false)}
                  disabled={loading}
                  className="gap-1.5"
                >
                  {loading && action === "reject" ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <XCircle className="w-4 h-4" />
                  )}
                  Reject
                </Button>
              </div>
            </>
          )}

          {/* Show admin notes if already processed */}
          {!isPending && request.admin_notes && (
            <div className="p-3 bg-secondary/50 rounded-xl border border-border/50">
              <p className="text-xs text-muted-foreground mb-1">Admin Notes</p>
              <p className="text-sm text-foreground">{request.admin_notes}</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

const InfoItem = ({ label, value, mono }: { label: string; value: string; mono?: boolean }) => (
  <div className="bg-secondary/40 rounded-lg p-2.5 border border-border/30">
    <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-0.5">{label}</p>
    <p className={cn("text-xs text-foreground truncate", mono && "font-mono")}>{value}</p>
  </div>
);

const StatusBadge = ({ status }: { status: VerificationStatus }) => {
  const styles = {
    pending: "bg-chart-yellow/10 text-chart-yellow border-chart-yellow/20",
    approved: "bg-primary/10 text-primary border-primary/20",
    rejected: "bg-destructive/10 text-destructive border-destructive/20",
  };
  const icons = {
    pending: <Clock className="w-3 h-3" />,
    approved: <CheckCircle2 className="w-3 h-3" />,
    rejected: <XCircle className="w-3 h-3" />,
  };
  
  return (
    <span className={cn(
      "text-[10px] font-semibold px-2.5 py-1 rounded-full border flex items-center gap-1",
      styles[status]
    )}>
      {icons[status]}
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

// ─── Requests Tab ────────────────────────────────────────────────────────────

const RequestsTab = () => {
  const [requests, setRequests] = useState<AccessRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRequest, setSelectedRequest] = useState<AccessRequest | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const status = statusFilter === "all" ? undefined : statusFilter;
      const res = await strategyVaultService.adminGetRequests(status);
      setRequests(res.requests);
    } catch (err) {
      console.error("Failed to fetch requests:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [statusFilter]);

  const handleApprove = async (requestId: string, approve: boolean, notes: string) => {
    await strategyVaultService.adminApproveRequest(requestId, approve, notes);
    fetchRequests();
  };

  const filteredRequests = requests.filter(r => 
    r.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.strategy_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.request_id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pendingCount = requests.filter(r => r.verification_status === "pending").length;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">Access Requests</h2>
          <p className="text-xs text-muted-foreground">
            {pendingCount} pending · {requests.length} total
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search requests..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 text-sm"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-32 h-9 text-xs">
              <Filter className="w-3.5 h-3.5 mr-1.5" />
              <SelectValue placeholder="Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={fetchRequests} className="h-9">
            <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
          </Button>
        </div>
      </div>

      {/* Requests List */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <RefreshCw className="w-8 h-8 text-primary animate-spin" />
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="glass-card rounded-xl p-10 text-center">
          <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-semibold mb-2">No Requests Found</h3>
          <p className="text-sm text-muted-foreground">
            {searchQuery ? "Try a different search term." : "No access requests yet."}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filteredRequests.map((request) => (
            <div 
              key={request.request_id}
              className="glass-card rounded-xl p-4 hover:bg-accent/30 transition-colors cursor-pointer"
              onClick={() => {
                setSelectedRequest(request);
                setModalOpen(true);
              }}
            >
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                  request.verification_status === "pending" ? "bg-chart-yellow/10 border border-chart-yellow/20" :
                  request.verification_status === "approved" ? "bg-primary/10 border border-primary/20" :
                  "bg-destructive/10 border border-destructive/20"
                )}>
                  {request.verification_status === "pending" ? <Clock className="w-5 h-5 text-chart-yellow" /> :
                   request.verification_status === "approved" ? <CheckCircle2 className="w-5 h-5 text-primary" /> :
                   <XCircle className="w-5 h-5 text-destructive" />}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-semibold text-foreground">{request.full_name}</span>
                    <StatusBadge status={request.verification_status} />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="font-mono bg-secondary px-1.5 py-0.5 rounded">{request.request_id}</span>
                    <span>{request.strategy_name}</span>
                    <span>·</span>
                    <span>{request.broker}</span>
                    <span>·</span>
                    <span>{request.account_number}</span>
                  </div>
                </div>
                
                <div className="text-xs text-muted-foreground text-right hidden sm:block">
                  <p>{new Date(request.created_at).toLocaleDateString()}</p>
                  <p>{new Date(request.created_at).toLocaleTimeString()}</p>
                </div>
                
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Request Detail Modal */}
      <RequestDetailModal
        request={selectedRequest}
        open={modalOpen}
        onOpenChange={setModalOpen}
        onApprove={handleApprove}
      />
    </div>
  );
};

// ─── Licenses Tab ────────────────────────────────────────────────────────────

const LicensesAdminTab = () => {
  const [licenses, setLicenses] = useState<License[]>([]);
  const [loading, setLoading] = useState(true);

  // In production, this would fetch all licenses
  // For demo, we'll show mock data
  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setLicenses([
        {
          license_id: "LIC-ABC12345",
          user_id: "user_001",
          user_email: "john@example.com",
          strategy_id: "liquidity-breakout-pro",
          strategy_name: "Liquidity Breakout Pro",
          account_number: "51234567",
          broker: "Exness",
          status: "active",
          activated_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          expires_at: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
          days_remaining: 10,
          download_enabled: true,
          download_count: 2,
          version: "2.1.0"
        },
        {
          license_id: "LIC-DEF67890",
          user_id: "user_002",
          user_email: "jane@example.com",
          strategy_id: "mean-reversion-alpha",
          strategy_name: "Mean Reversion Alpha",
          account_number: "87654321",
          broker: "IC Markets",
          status: "active",
          activated_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          expires_at: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString(),
          days_remaining: 12,
          download_enabled: true,
          download_count: 1,
          version: "1.8.0"
        }
      ]);
      setLoading(false);
    }, 500);
  }, []);

  const handleRevoke = async (licenseId: string) => {
    if (!confirm("Are you sure you want to revoke this license?")) return;
    try {
      await strategyVaultService.adminRevokeLicense(licenseId);
      setLicenses(prev => prev.map(l => 
        l.license_id === licenseId ? { ...l, status: "revoked" as const, download_enabled: false } : l
      ));
    } catch (err) {
      console.error(err);
    }
  };

  const activeCount = licenses.filter(l => l.status === "active").length;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold">Active Licenses</h2>
          <p className="text-xs text-muted-foreground">
            {activeCount} active · {licenses.length} total
          </p>
        </div>
        <Button variant="outline" size="sm" className="h-9">
          <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
        </Button>
      </div>

      {/* Licenses List */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <RefreshCw className="w-8 h-8 text-primary animate-spin" />
        </div>
      ) : (
        <div className="space-y-2">
          {licenses.map((license) => (
            <div key={license.license_id} className="glass-card rounded-xl p-4">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                  license.status === "active" ? "bg-primary/10 border border-primary/20" : "bg-destructive/10 border border-destructive/20"
                )}>
                  {license.status === "active" ? (
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                  ) : (
                    <Ban className="w-5 h-5 text-destructive" />
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-semibold">{license.strategy_name}</span>
                    <span className={cn(
                      "text-[10px] font-semibold px-2 py-0.5 rounded-full border",
                      license.status === "active" 
                        ? "bg-primary/10 text-primary border-primary/20"
                        : "bg-destructive/10 text-destructive border-destructive/20"
                    )}>
                      {license.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="font-mono bg-secondary px-1.5 py-0.5 rounded">{license.license_id}</span>
                    <span>{license.user_email}</span>
                    <span>·</span>
                    <span>{license.broker}</span>
                    <span>·</span>
                    <span>{license.account_number}</span>
                    <span>·</span>
                    <span>{license.days_remaining}d left</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {license.status === "active" && (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleRevoke(license.license_id)}
                      className="h-8 text-xs text-destructive border-destructive/30 hover:bg-destructive/10"
                    >
                      <Ban className="w-3.5 h-3.5 mr-1" /> Revoke
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── Main Admin Panel ────────────────────────────────────────────────────────

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>("requests");
  const [showSidebar, setShowSidebar] = useState(false);

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: "requests", label: "Requests", icon: <FileText className="w-3.5 h-3.5" /> },
    { id: "licenses", label: "Licenses", icon: <Shield className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* Sidebar Navigation */}
      <AppSidebar isOpen={showSidebar} onClose={() => setShowSidebar(false)} />
      
      <TickerBar />

      {/* Header */}
      <div className="border-b border-border/50 bg-card/40 backdrop-blur-sm">
        <div className="container flex items-center gap-1 px-4 py-3">
          {/* Menu Button */}
          <button
            onClick={() => setShowSidebar(true)}
            className="p-2 -ml-2 mr-3 rounded-lg hover:bg-muted/50 transition-colors"
            data-testid="sidebar-toggle"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-2 mr-6">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Shield className="w-4 h-4 text-primary-foreground" />
            </div>
            <div>
              <span className="text-sm font-bold text-foreground">Admin Panel</span>
              <p className="text-[10px] text-muted-foreground">Strategy Vault Management</p>
            </div>
          </div>
          
          <div className="flex items-center gap-1 ml-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-all",
                  activeTab === tab.id
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                )}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="container max-w-5xl py-6 px-4">
          {activeTab === "requests" && <RequestsTab />}
          {activeTab === "licenses" && <LicensesAdminTab />}
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
