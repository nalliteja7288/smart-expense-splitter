import { useEffect, useState } from "react";
import Navbar from "./Navbar";
import api from "../lib/axios";
import { Link } from "react-router-dom";

function Groups() {
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchGroups = async () => {
            try {
                const token = localStorage.getItem("token");
                if (!token) return;

                const res = await api.get("/groups", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                setGroups(res.data);
            } catch (error) {
                console.error("Error fetching groups:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchGroups();
    }, []);

    return (
        <div>
            <Navbar />
            <div className="p-10">
                <h1 className="text-3xl font-bold mb-6">My Groups</h1>
                {loading ? (
                    <div>Loading...</div>
                ) : groups.length === 0 ? (
                    <div>No groups found. Create one from the Home page!</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {groups.map((group) => (
                            <div key={group._id} className="card bg-base-100 shadow-xl border border-gray-200">
                                <div className="card-body">
                                    <h2 className="card-title justify-between">
                                        {group.name}
                                        {group.isSettled ? (
                                            <div className="badge badge-success gap-2">
                                                Settled
                                            </div>
                                        ) : (
                                            <div className="badge badge-warning gap-2">
                                                Unsettled
                                            </div>
                                        )}
                                    </h2>
                                    <p>Currency: {group.currency}</p>
                                    <p>Members: {group.members.length}</p>
                                    <div className="card-actions justify-end">
                                        <Link to={`/groups/${group._id}`} className="btn btn-primary">View Details</Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Groups;
