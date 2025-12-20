import PropTypes from 'prop-types';
import api from '../lib/axios';
import { toast } from 'react-hot-toast';

import { useState } from 'react';

const SettlementList = ({ debts, groupId, onSettled, currentUserId }) => {
    const [settledItems, setSettledItems] = useState([]);

    const handleSettle = async (debt) => {
        if (!window.confirm(`Mark debt of ${debt.amount} from ${debt.fromName} to ${debt.toName} as settled?`)) return;

        try {
            const token = localStorage.getItem("token");


            await api.post("/expenses", {
                groupId,
                title: "Settlement",
                amount: debt.amount,
                paidBy: debt.from,
                participants: [debt.to],
                splitType: "equal",
                type: "settlement"
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });


            toast.success("Settled!");
            setSettledItems(prev => [...prev, `${debt.from}-${debt.to}-${debt.amount}`]);
            if (onSettled) onSettled();

        } catch (error) {
            console.error("Error settling debt:", error);
            toast.error("Failed to settle debt.");
        }
    };

    if (!debts || debts.length === 0) return null;

    return (
        <div className="card bg-base-100 shadow-md border border-base-300 mb-6">
            <div className="card-body">
                <h2 className="card-title text-xl mb-4 text-primary">Settlement Plan</h2>
                <div className="flex flex-col gap-2">
                    {debts.map((debt, index) => {
                        const isInvolved = currentUserId === debt.from || currentUserId === debt.to;
                        return (
                            <div key={index} className="flex justify-between items-center bg-base-200 p-3 rounded-lg">
                                <div className="flex flex-col">
                                    <span className="font-semibold text-gray-700">
                                        {debt.fromName} <span className="text-gray-500 font-normal">owes</span> {debt.toName}
                                    </span>
                                    <span className="font-bold text-lg">{debt.amount.toFixed(2)}</span>
                                </div>
                                {isInvolved && (
                                    settledItems.includes(`${debt.from}-${debt.to}-${debt.amount}`) ? (
                                        <span className="text-success font-bold px-4">Settled</span>
                                    ) : (
                                        <button
                                            className="btn btn-sm btn-outline btn-success"
                                            onClick={() => handleSettle(debt)}
                                        >
                                            Mark as Settled
                                        </button>
                                    )
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

SettlementList.propTypes = {
    debts: PropTypes.array.isRequired,
    groupId: PropTypes.string.isRequired,
    onSettled: PropTypes.func,
    currentUserId: PropTypes.string
};

export default SettlementList;
