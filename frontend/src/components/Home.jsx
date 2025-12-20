import Navbar from "./Navbar";
import { useState, useEffect } from "react";
import api from "../lib/axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

function Home() {
  const [groupName, setGroupName] = useState("");
  const [currency, setCurrency] = useState("INR");
  const [members, setMembers] = useState([{ name: "", email: "" }]);
  const [userName, setUserName] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user && user.name) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setUserName(user.name);
    }
  }, []);

  const handleAddMember = () => {
    setMembers([...members, { name: "", email: "" }]);
  };

  const handleMemberChange = (index, field, value) => {
    const newMembers = [...members];
    newMembers[index][field] = value;
    setMembers(newMembers);
  };

  const handleRemoveMember = (index) => {
    const newMembers = members.filter((_, i) => i !== index);
    setMembers(newMembers);
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast.error("You must be logged in to create a group.");
        return;
      }

      const user = JSON.parse(localStorage.getItem("user"));
      const userEmail = user?.email;

      const validMembers = members.filter(m => {
        const email = m.email.trim();
        const isSelf = userEmail && email.toLowerCase() === userEmail.toLowerCase();
        return email !== "" && !isSelf;
      });

      const res = await api.post("/groups", {
        name: groupName,
        currency: currency,
        members: validMembers
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      toast.success("Group Created Successfully!");
      setGroupName("");
      setMembers([{ name: "", email: "" }]);
      document.getElementById('create_group_modal').close();
      navigate(`/groups/${res.data._id}`);
    } catch (error) {
      console.error(error);
      toast.error("Failed to create group. Please try again.");
    }
  };

  return (
    <div>
      <Navbar />
      <div className="hero min-h-[calc(100vh-64px)] bg-base-200">
        <div className="hero-content text-center">
          <div className="max-w-md">
            <h1 className="text-5xl font-bold">Hi {userName}, Welcome to Smart Expense Splitter</h1>
            <p className="py-6">
              Easily split expenses with friends and family. Track balances, settle debts, and manage your groups efficiently.
            </p>
            <button className="btn btn-primary" onClick={() => document.getElementById('create_group_modal').showModal()}>Create New Group</button>
          </div>
        </div>
      </div>


      <dialog id="create_group_modal" className="modal">
        <div className="modal-box">
          <h3 className="font-bold text-lg">Create a New Group</h3>
          <form onSubmit={handleCreateGroup} className="py-4 flex flex-col gap-4">
            <div className="form-control">
              <label className="label">
                <span className="label-text">Group Name</span>
              </label>
              <input
                type="text"
                placeholder="Group Name"
                className="input input-bordered w-full"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                required
              />
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Currency</span>
              </label>
              <select
                className="select select-bordered w-full"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
              >
                <option value="INR">INR</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
              </select>
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Add Members (Name & Email)</span>
              </label>
              {members.map((member, index) => (
                <div key={index} className="flex gap-2 mb-2">
                  <input
                    type="text"
                    placeholder="Member Name"
                    className="input input-bordered w-1/2"
                    value={member.name}
                    onChange={(e) => handleMemberChange(index, 'name', e.target.value)}
                  />
                  <input
                    type="email"
                    placeholder="Member Email"
                    className="input input-bordered w-1/2"
                    value={member.email}
                    onChange={(e) => handleMemberChange(index, 'email', e.target.value)}
                  />
                  {members.length > 1 && (
                    <button type="button" className="btn btn-square btn-outline btn-error" onClick={() => handleRemoveMember(index)}>
                      X
                    </button>
                  )}
                </div>
              ))}
              <button type="button" className="btn btn-sm btn-ghost self-start" onClick={handleAddMember}>+ Add Member</button>
            </div>


            <div className="modal-action">
              <button type="submit" className="btn btn-primary">Create</button>
              <button type="button" className="btn" onClick={() => document.getElementById('create_group_modal').close()}>Cancel</button>
            </div>
          </form>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button>close</button>
        </form>
      </dialog>
    </div>
  );
}

export default Home;
