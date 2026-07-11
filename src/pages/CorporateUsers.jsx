import React, { useState, useEffect, useMemo, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import DashboardHeader from "@/components/shared/DashboardHeader";
import AIChat from "@/components/AIChat";
import UserFilterBar from "@/components/corporate/UserFilterBar";
import UserTable from "@/components/corporate/UserTable";
import AddWalletDialog from "@/components/corporate/AddWalletDialog";
import CorporateSidebar from "@/components/corporate/CorporateSidebar";
import { useToast } from "@/components/ui/use-toast";
import moment from "moment";
import { Loader2, Users } from "lucide-react";

const ITEMS_PER_PAGE = 10;

export default function CorporateUsers() {
  const [user, setUser] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchItem, setSearchItem] = useState("city");
  const [searchValue, setSearchValue] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [appliedFilters, setAppliedFilters] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [walletDialog, setWalletDialog] = useState({ open: false, user: null });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => { loadUser(); }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch {
      window.location.href = createPageUrl("UniversalLogin");
    }
  };

  const fetchData = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      const { data } = await base44.functions.invoke("listCorporateUsers", {});
      if (data?.success) {
        setAllUsers(data.users);
        setMembers(data.members);
      }
    } catch (err) {
      toast({ title: "Error", description: "Failed to load users", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [user, toast]);

  useEffect(() => { if (user) fetchData(); }, [user, fetchData]);

  const mergedUsers = useMemo(() => {
    return allUsers.map(u => {
      const member = members.find(m => m.user_email === u.email && m.status !== "removed");
      return { ...u, isMember: !!member, memberRecord: member };
    });
  }, [allUsers, members]);

  const filteredUsers = useMemo(() => {
    let result = mergedUsers;
    const { searchItem: si, searchValue: sv, startDate: sd, endDate: ed } = appliedFilters;

    if (sv) {
      const val = sv.toLowerCase();
      result = result.filter(u => (u[si] || "").toString().toLowerCase().includes(val));
    }
    if (sd) result = result.filter(u => !moment(u.created_date).isBefore(moment(sd), "day"));
    if (ed) result = result.filter(u => !moment(u.created_date).isAfter(moment(ed), "day"));

    return result;
  }, [mergedUsers, appliedFilters]);

  const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);
  const paginatedUsers = filteredUsers.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const handleApplyFilter = () => {
    setAppliedFilters({ searchItem, searchValue, startDate, endDate });
    setCurrentPage(1);
  };

  const handleSendRequest = async (targetUser) => {
    try {
      await base44.entities.CorporateMember.create({
        corporate_email: user.email,
        user_email: targetUser.email,
        status: "pending",
      });
      toast({ title: "Request Sent", description: `Invitation sent to ${targetUser.full_name || targetUser.email}` });
      fetchData();
    } catch (err) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handleRemove = async (targetUser) => {
    if (!window.confirm(`Remove ${targetUser.full_name || targetUser.email} from your corporate account?`)) return;
    try {
      if (targetUser.memberRecord?.id) {
        await base44.entities.CorporateMember.delete(targetUser.memberRecord.id);
      }
      toast({ title: "User Removed", description: `${targetUser.full_name || targetUser.email} has been removed` });
      fetchData();
    } catch (err) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handleAddWallet = async (amount) => {
    try {
      const { data } = await base44.functions.invoke("addCorporateWallet", {
        user_email: walletDialog.user.email,
        amount,
      });
      if (data?.success) {
        toast({ title: "Wallet Updated", description: `$${amount.toFixed(2)} added to ${walletDialog.user.full_name || walletDialog.user.email}'s wallet` });
      }
    } catch (err) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-brand" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <DashboardHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} title="Corporate Users" user={user} />

      <div className="flex-1 flex">
        <CorporateSidebar user={user} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <div className="flex-1 p-6 space-y-4">
        <div>
          <h2 className="text-3xl font-extrabold text-foreground flex items-center gap-2">
            <Users className="w-7 h-7 text-brand" /> Corporate Users
          </h2>
          <p className="text-muted-foreground mt-1">Manage users in your corporate account</p>
        </div>

        <UserFilterBar
          searchItem={searchItem} setSearchItem={setSearchItem}
          searchValue={searchValue} setSearchValue={setSearchValue}
          startDate={startDate} setStartDate={setStartDate}
          endDate={endDate} setEndDate={setEndDate}
          onApply={handleApplyFilter}
        />

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-brand" />
          </div>
        ) : (
          <UserTable
            users={paginatedUsers}
            exportUsers={filteredUsers}
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredUsers.length}
            onPageChange={setCurrentPage}
            onSendRequest={handleSendRequest}
            onRemove={handleRemove}
            onAddWallet={(u) => setWalletDialog({ open: true, user: u })}
          />
        )}
      </div>

      </div>

      <AddWalletDialog
        open={walletDialog.open}
        onClose={() => setWalletDialog({ open: false, user: null })}
        user={walletDialog.user}
        onAdd={handleAddWallet}
      />

      <AIChat role="corporate" />
    </div>
  );
}