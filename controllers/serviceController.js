import ServiceRequest from "../models/ServiceRequest.js";

export const createServiceRequest = async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title) {
      return res.status(400).json({ message: "Service title is required" });
    }

    const request = await ServiceRequest.create({
      userId: req.user._id,
      title,
      description,
    });

    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyServices = async (req, res) => {
  try {
    const requests = await ServiceRequest.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllServices = async (req, res) => {
  try {
    const requests = await ServiceRequest.find()
      .populate("userId", "name email")
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateServiceRequest = async (req, res) => {
  try {
    const request = await ServiceRequest.findById(req.params.id).populate("userId", "name email");
    if (!request) return res.status(404).json({ message: "Service request not found" });

    const allowed = ["pending", "in_progress", "completed", "cancelled"];
    if (req.body.status && !allowed.includes(req.body.status)) {
      return res.status(400).json({ message: "Invalid service status" });
    }

    if (req.body.status) request.status = req.body.status;
    if (req.body.title !== undefined) request.title = req.body.title;
    if (req.body.description !== undefined) request.description = req.body.description;
    await request.save();

    res.json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteServiceRequest = async (req, res) => {
  try {
    const request = await ServiceRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Service request not found" });

    await request.deleteOne();
    res.json({ message: "Service request deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
