import Navbar from "./Navbar";
import { useEffect, useState } from "react";
import api from "../lib/axios";

function Profile() {
    const [user, setUser] = useState(null);
    const [groupCount, setGroupCount] = useState(0);

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            try {
                setUser(JSON.parse(storedUser));
            } catch (error) {
                console.error("Invalid user data in localStorage:", error);
                localStorage.removeItem("user");
            }
        }

        const fetchGroupCount = async () => {
            try {
                const token = localStorage.getItem("token");
                if (!token) return;

                const res = await api.get("/groups", {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setGroupCount(res.data.length);
            } catch (error) {
                console.error("Error fetching groups for profile:", error);
            }
        }
        fetchGroupCount();
    }, []);

    if (!user) {
        return (
            <div>
                <Navbar />
                <div className="p-10">Please log in to view your profile.</div>
            </div>
        );
    }

    return (
        <div>
            <Navbar />
            <div className="hero min-h-[calc(100vh-64px)] bg-base-200">
                <div className="hero-content flex-col lg:flex-row-reverse">
                    <div className="card shrink-0 w-full max-w-sm shadow-2xl bg-base-100">
                        <div className="card-body">
                            <h2 className="card-title text-2xl font-bold mb-4">My Profile</h2>
                            <div className="form-control">
                                <label className="label">
                                    <span className="label-text">Name</span>
                                </label>
                                <input type="text" value={user?.name || ''} readOnly className="input input-bordered" />
                            </div>
                            <div className="form-control">
                                <label className="label">
                                    <span className="label-text">Email</span>
                                </label>
                                <input type="text" value={user?.email || ''} readOnly className="input input-bordered" />
                            </div>
                            <div className="form-control">
                                <label className="label">
                                    <span className="label-text">Groups Created/Joined</span>
                                </label>
                                <input type="text" value={groupCount} readOnly className="input input-bordered" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Profile;
