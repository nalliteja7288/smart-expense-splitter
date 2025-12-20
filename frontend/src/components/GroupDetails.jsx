import { useEffect, useState, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api from "../lib/axios";
import Navbar from "./Navbar";
import { toast } from "react-hot-toast";
import ExpenseCard from "./ExpenseCard";
import OverviewCard from "./OverviewCard";
import SettlementList from "./SettlementList";

const GroupDetails = () => {
    const { groupId } = useParams();
    const navigate = useNavigate();
    const [expenses, setExpenses] = useState([]);
    const [group, setGroup] = useState(null);
    const [balanceData, setBalanceData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState(null);

    const fetchDetails = useCallback(async () => {
        try {
            const token = localStorage.getItem("token");
            if (!token) return;

            // For Fetching Expenses
            const expRes = await api.get(`/expenses/${groupId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setExpenses(expRes.data);

            // For Fetching Group Details
            const groupRes = await api.get(`/groups/${groupId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setGroup(groupRes.data);

            // For Fetching Balance
            const balanceRes = await api.get(`/expenses/${groupId}/balance`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setBalanceData(balanceRes.data);

        } catch (error) {
            console.error("Error fetching group details:", error);
        } finally {
            setLoading(false);
        }
    }, [groupId]);

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem("user"));
        setCurrentUser(user);
        if (groupId) {
            fetchDetails();
        }
    }, [groupId, fetchDetails]);

    const handleDeleteGroup = async () => {
        if (!window.confirm("Are you sure you want to delete this group? This action cannot be undone and will delete all expenses.")) return;
        try {
            const token = localStorage.getItem("token");
            await api.delete(`/groups/${groupId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Group deleted successfully");
            navigate("/groups");
        } catch (error) {
            console.error("Error deleting group:", error);
            toast.error("Failed to delete group");
        }
    };

    const handleDeleteExpense = async (expenseId) => {
        if (!window.confirm("Are you sure you want to delete this expense?")) return;
        try {
            const token = localStorage.getItem("token");
            await api.delete(`/expenses/${expenseId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Expense deleted successfully");
            fetchDetails();
        } catch (error) {
            console.error("Error deleting expense:", error);
            toast.error("Failed to delete expense");
        }
    };

    const handleAddMember = async (email, name) => {
        try {
            const token = localStorage.getItem("token");
            await api.post(`/groups/${groupId}/members`, { email, name }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Member added successfully");
            fetchDetails();
            document.getElementById('new_member_name').value = '';
            document.getElementById('new_member_email').value = '';
        } catch (error) {
            console.error("Error adding member:", error);
            toast.error("Failed to add member: " + (error.response?.data?.message || error.message));
        }
    };

    const handleRemoveMember = async (memberId) => {
        if (!window.confirm("Are you sure you want to remove this member?")) return;
        try {
            const token = localStorage.getItem("token");
            await api.delete(`/groups/${groupId}/members/${memberId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Member removed successfully");
            fetchDetails();
        } catch (error) {
            console.error("Error removing member:", error);
            toast.error("Failed to remove member: " + (error.response?.data?.message || error.message));
        }
    };

    const handleExportCSV = () => {
        if (!expenses || expenses.length === 0) {
            toast.error("No expenses to export.");
            return;
        }

        const headers = ["Date", "Title", "Amount", "Category", "Paid By"];
        const rows = expenses.map(exp => [
            new Date(exp.createdAt).toLocaleDateString(),
            `"${exp.title}"`, // Escape quotes
            exp.amount,
            exp.category,
            exp.paidBy?.name || "Unknown"
        ]);

        let csvContent = "data:text/csv;charset=utf-8,"
            + headers.join(",") + "\n"
            + rows.map(e => e.join(",")).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `expenses_${group?.name || groupId}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div>
            <Navbar />
            <dialog id="add_member_modal" className="modal">
                <div className="modal-box">
                    <h3 className="font-bold text-lg">Add New Member</h3>
                    <div className="py-4 flex flex-col gap-4">
                        <input
                            type="text"
                            placeholder="Name (Optional)"
                            className="input input-bordered w-full"
                            id="new_member_name"
                        />
                        <input
                            type="email"
                            placeholder="Email Address"
                            className="input input-bordered w-full"
                            id="new_member_email"
                        />
                    </div>
                    <div className="modal-action">
                        <form method="dialog">
                            <button className="btn btn-ghost mr-2">Cancel</button>
                            <button className="btn btn-primary" onClick={() => {
                                const name = document.getElementById("new_member_name").value;
                                const email = document.getElementById("new_member_email").value;
                                if (email) handleAddMember(email, name);
                            }}>Add</button>
                        </form>
                    </div>
                </div>
            </dialog>

            <div className="max-w-2xl mx-auto p-4">
                <Link to="/groups" className="btn btn-ghost mb-4 pl-0">
                    ← Back to Groups
                </Link>
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold">{group?.name}</h1>
                    <div className="flex gap-2">
                        <button onClick={handleExportCSV} className="btn btn-outline btn-info">
                            Export CSV
                        </button>
                        {currentUser && group?.createdBy?._id === currentUser._id && (
                            <button onClick={handleDeleteGroup} className="btn btn-error btn-outline">
                                Delete Group
                            </button>
                        )}
                        <Link to={`/groups/${groupId}/add-expense`} className="btn btn-primary">
                            Add Expense
                        </Link>
                    </div>
                </div>

                <div className="mb-6">
                    <div className="flex justify-between items-center mb-2">
                        <h3 className="text-lg font-semibold">Members</h3>
                        <button className="btn btn-sm btn-ghost text-primary" onClick={() => document.getElementById('add_member_modal').showModal()}>
                            + Add Member
                        </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {group?.members.map(member => (
                            <div key={member._id} className="badge badge-lg badge-neutral p-3 gap-2">
                                {member.name} {group.createdBy?._id === member._id && "(Creator)"}
                                {currentUser && group?.createdBy?._id === currentUser._id && group.createdBy?._id !== member._id && (
                                    <button
                                        onClick={() => handleRemoveMember(member._id)}
                                        className="btn btn-xs btn-circle btn-ghost text-error"
                                        title="Remove Member"
                                    >
                                        ✕
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {balanceData && <OverviewCard metrics={balanceData} />}

                {balanceData && balanceData.debts && balanceData.debts.length > 0 && (
                    <SettlementList
                        debts={balanceData.debts}
                        groupId={groupId}
                        onSettled={fetchDetails}
                        currentUserId={currentUser?._id}
                    />
                )}

                <h3 className="text-xl font-bold mb-4 mt-8">Expenses</h3>
                <div className="flex flex-col gap-2">
                    {expenses.length === 0 ? (
                        <div className="text-center py-10 text-gray-500">
                            No expenses yet. Add one to get started!
                        </div>
                    ) : (
                        expenses.map(exp => (
                            <ExpenseCard
                                key={exp._id}
                                expense={exp}
                                currentUserId={currentUser?._id}
                                onDelete={() => handleDeleteExpense(exp._id)}
                            />
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default GroupDetails;
