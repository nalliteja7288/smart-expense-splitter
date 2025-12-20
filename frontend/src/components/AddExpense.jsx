import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../lib/axios";
import Navbar from "./Navbar";
import { toast } from "react-hot-toast";

const AddExpense = () => {
    const { groupId } = useParams();
    const navigate = useNavigate();

    const [title, setTitle] = useState("");
    const [amount, setAmount] = useState("");
    const [paidBy, setPaidBy] = useState("");
    const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

    const [groupMembers, setGroupMembers] = useState([]);
    const [currentUser, setCurrentUser] = useState(null);
    const [participants, setParticipants] = useState([]);

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem("user"));
        setCurrentUser(user);
        if (user) setPaidBy(user._id); // Default payer is me

        const fetchGroup = async () => {
            try {
                const token = localStorage.getItem("token");
                const res = await api.get(`/groups/${groupId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setGroupMembers(res.data.members);
                setParticipants(res.data.members.map(m => m._id));
            } catch (error) {
                console.error(error);
            }
        };
        fetchGroup();
    }, [groupId]);

    const handleParticipantToggle = (userId) => {
        if (participants.includes(userId)) {
            setParticipants(participants.filter(id => id !== userId));
        } else {
            setParticipants([...participants, userId]);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem("token");
            await api.post("/expenses", {
                groupId,
                title,
                amount: parseFloat(amount),
                paidBy,
                participants,
                splitType: "equal"
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Expense Added Successfully!");
            navigate(`/groups/${groupId}`);
        } catch (error) {
            console.error("Error creating expense:", error);
            toast.error("Failed to add expense");
        }
    };

    return (
        <div>
            <Navbar />
            <div className="max-w-md mx-auto p-6 bg-base-100 mt-10 shadow-xl rounded-xl relative">
                <button
                    onClick={() => navigate(`/groups/${groupId}`)}
                    className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2"
                >
                    ✕
                </button>
                <h2 className="text-2xl font-bold mb-6 text-center">Add Expense</h2>
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">

                    <div className="form-control">
                        <label className="label">
                            <span className="label-text">Who paid?</span>
                        </label>
                        <select
                            className="select select-bordered w-full"
                            value={paidBy}
                            onChange={(e) => setPaidBy(e.target.value)}
                        >
                            {groupMembers.map(member => (
                                <option key={member._id} value={member._id}>
                                    {member._id === currentUser?._id ? "Me" : member.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-control">
                        <label className="label">
                            <span className="label-text">What for?</span>
                        </label>
                        <input
                            type="text"
                            placeholder="e.g. Dinner, Taxi"
                            className="input input-bordered w-full"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-control">
                        <label className="label">
                            <span className="label-text">How much?</span>
                        </label>
                        <input
                            type="number"
                            placeholder="0.00"
                            step="0.01"
                            className="input input-bordered w-full text-lg"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-control">
                        <label className="label cursor-pointer justify-start gap-2">
                            <span className="label-text font-bold">For whom?</span>
                        </label>
                        <div className="flex flex-col gap-2 p-2 border border-base-300 rounded-lg max-h-40 overflow-y-auto">
                            {groupMembers.map(member => (
                                <label key={member._id} className="cursor-pointer label justify-start gap-3">
                                    <input
                                        type="checkbox"
                                        className="checkbox checkbox-primary checkbox-sm"
                                        checked={participants.includes(member._id)}
                                        onChange={() => handleParticipantToggle(member._id)}
                                    />
                                    <span className="label-text">
                                        {member._id === currentUser?._id ? "Me" : member.name}
                                    </span>
                                </label>
                            ))}
                        </div>
                        <label className="label">
                            <span className="label-text-alt text-gray-500">Selected: {participants.length} people (Split equally)</span>
                        </label>
                    </div>

                    <div className="mt-4">
                        <button type="submit" className="btn btn-primary w-full text-lg">Add Expense</button>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default AddExpense;
