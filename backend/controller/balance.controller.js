import Expense from "../model/expense.model.js";
import Group from "../model/group.model.js";

export async function getGroupBalance(req, res, next) {
    try {
        const { groupId } = req.params;
        const userId = req.user;

        const expenses = await Expense.find({ groupId })
            .populate("paidBy", "name")
            .populate("splitBetween.user", "name");

        const group = await Group.findById(groupId).populate("members", "name");
        if (!group) return res.status(404).json({ message: "Group not found" });

        let totalGroupSpend = 0;
        let totalPaidByUser = 0;
        let userShare = 0;

        const balances = {};

        group.members.forEach(member => {
            balances[member._id.toString()] = 0;
        });

        expenses.forEach(expense => {
            const amount = expense.amount;
            if (expense.type !== 'settlement') {
                totalGroupSpend += amount;
            }

            if (expense.paidBy && (expense.paidBy._id.toString() === userId || expense.paidBy._id.toString() === userId.toString())) {
                totalPaidByUser += amount;
            }

            if (expense.paidBy && balances[expense.paidBy._id.toString()] !== undefined) {
                balances[expense.paidBy._id.toString()] += amount;
            }

            expense.splitBetween.forEach(split => {
                if (!split.user) return;
                const splitUserId = split.user._id ? split.user._id.toString() : split.user.toString();

                if (splitUserId === userId || splitUserId === userId.toString()) {
                    userShare += split.share;
                }
                if (balances[splitUserId] !== undefined) {
                    balances[splitUserId] -= split.share;
                }
            });
        });

        const userNetBalance = totalPaidByUser - userShare;

        const debtors = [];
        const creditors = [];

        for (const [memberId, balance] of Object.entries(balances)) {
            if (balance < -0.01) debtors.push({ id: memberId, amount: balance });
            if (balance > 0.01) creditors.push({ id: memberId, amount: balance });
        }

        debtors.sort((a, b) => a.amount - b.amount);
        creditors.sort((a, b) => b.amount - a.amount);

        const debts = [];
        let i = 0; // debtors index
        let j = 0; // creditors index

        while (i < debtors.length && j < creditors.length) {
            const debtor = debtors[i];
            const creditor = creditors[j];

            const amount = Math.min(Math.abs(debtor.amount), creditor.amount);

            const debtorName = group.members.find(m => m._id.toString() === debtor.id)?.name || "Unknown";
            const creditorName = group.members.find(m => m._id.toString() === creditor.id)?.name || "Unknown";

            debts.push({
                from: debtor.id,
                fromName: debtorName,
                to: creditor.id,
                toName: creditorName,
                amount: parseFloat(amount.toFixed(2))
            });

            debtor.amount += amount;
            creditor.amount -= amount;

            if (Math.abs(debtor.amount) < 0.01) i++;
            if (creditor.amount < 0.01) j++;
        }

        res.json({
            totalGroupSpend,
            totalPaidByUser,
            userShare,
            userNetBalance,
            debts
        });

    } catch (error) {
        next(error);
    }
}
