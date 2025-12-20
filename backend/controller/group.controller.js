import Group from "../model/group.model.js";
import User from "../model/user.model.js";
import Expense from "../model/expense.model.js";
import bcryptjs from "bcryptjs";


export const createGroup = async (req, res, next) => {
  try {
    const { name, currency, members = [] } = req.body;

    const memberIds = [];
    for (const member of members) {
      if (member.email) {
        let user = await User.findOne({ email: member.email });
        if (!user) {
          // creating unregistered user
          const salt = await bcryptjs.genSalt(10);
          const hashedPassword = await bcryptjs.hash("123456", salt);
          user = await User.create({
            name: member.name || member.email.split("@")[0],
            email: member.email,
            password: hashedPassword,
            isRegistered: false
          });
        }
        memberIds.push(user._id);
      }
    }

    const group = await Group.create({
      name,
      currency,
      createdBy: req.user,
      members: [...new Set([...memberIds, req.user])]
    });

    res.status(201).json(group);
  } catch (error) {
    next(error);
  }
};

export const getUserGroups = async (req, res, next) => {
  try {
    const groups = await Group.find({
      members: req.user
    }).populate("createdBy", "name email");

    const groupsWithStatus = await Promise.all(groups.map(async (group) => {
      const expenses = await Expense.find({ groupId: group._id });

      if (expenses.length === 0) return { ...group.toObject(), isSettled: true };

      const balances = {};
      expenses.forEach(exp => {
        const paidBy = exp.paidBy.toString();
        balances[paidBy] = (balances[paidBy] || 0) + exp.amount;

        exp.splitBetween.forEach(split => {
          const owedBy = split.user.toString();
          balances[owedBy] = (balances[owedBy] || 0) - split.share;
        });
      });

      const isSettled = Object.values(balances).every(bal => Math.abs(bal) < 0.01);

      return { ...group.toObject(), isSettled };
    }));

    res.json(groupsWithStatus);
  } catch (error) {
    next(error);
  }
};

export const getGroupById = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate("members", "name email")
      .populate("createdBy", "name email");

    if (!group) return res.status(404).json({ message: "Group not found" });

    res.json(group);
  } catch (error) {
    next(error);
  }
};

export const addMember = async (req, res, next) => {
  try {
    const { id: groupId } = req.params;
    const { email, name } = req.body;

    let user = await User.findOne({ email });

    // If user doesn't exist, create them as unregistered
    if (!user) {
      const salt = await bcryptjs.genSalt(10);
      const hashedPassword = await bcryptjs.hash("123456", salt);

      user = await User.create({
        name: name || email.split("@")[0],
        email,
        password: hashedPassword,
        isRegistered: false
      });
    }

    const group = await Group.findByIdAndUpdate(
      groupId,
      { $addToSet: { members: user._id } },
      { new: true }
    ).populate("members", "name email");

    if (!group) return res.status(404).json({ message: "Group not found" });

    res.json(group);
  } catch (error) {
    next(error);
  }
};

export const deleteGroup = async (req, res, next) => {
  try {
    const { groupId } = req.params;

    const group = await Group.findById(groupId);

    if (!group) {
      console.log("Group not found");
      return res.status(404).json({ message: "Group not found" });
    }

    if (group.createdBy.toString() !== req.user.toString()) {
      console.log("Unauthorized deletion attempt");
      return res.status(403).json({ message: "Not authorized to delete this group" });
    }

    await Expense.deleteMany({ groupId: groupId });
    await Group.findByIdAndDelete(groupId);

    res.json({ message: "Group deleted successfully" });
  } catch (error) {
    next(error);
  }
};

export const removeMember = async (req, res, next) => {
  try {
    const { groupId, userId } = req.params;

    const group = await Group.findById(groupId);
    if (!group) return res.status(404).json({ message: "Group not found" });

    if (group.createdBy.toString() !== req.user.toString()) {
      return res.status(403).json({ message: "Not authorized to remove members" });
    }
    if (group.createdBy.toString() === userId) {
      return res.status(400).json({ message: "Cannot remove the group creator" });
    }

    const expenses = await Expense.find({ groupId });
    let balance = 0;

    expenses.forEach(exp => {
      if (exp.paidBy.toString() === userId) {
        balance += exp.amount;
      }
      exp.splitBetween.forEach(split => {
        if (split.user.toString() === userId) {
          balance -= split.share;
        }
      });
    });

    if (Math.abs(balance) > 0.01) {
      return res.status(400).json({ message: "Cannot remove member with outstanding balance. Please settle up first." });
    }

    const updatedGroup = await Group.findByIdAndUpdate(
      groupId,
      { $pull: { members: userId } },
      { new: true }
    ).populate("members", "name email");

    res.json(updatedGroup);

  } catch (error) {
    next(error);
  }
};
