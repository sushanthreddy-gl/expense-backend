import Group from "../models/Group.js";

export default async function isGroupCreator(req, res, next) {
  try {
    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    if (String(group.createdBy) !== String(req.user._id)) {
      return res.status(403).json({ message: "Only the group creator can perform this action" });
    }

    req.group = group;   // store for controller usage
    next();

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
}
