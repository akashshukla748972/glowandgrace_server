import { Response } from "express";
import { Service } from "../models/Service";
import { AuthenticatedRequest } from "../middleware/auth";

export const getServices = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const query = req.user && ["admin", "superadmin"].includes(req.user.role)
      ? {}
      : { isActive: true };

    const services = await Service.find(query);
    res.status(200).json({ success: true, services });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createService = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { name, price, duration, category, description, image } = req.body;

    const serviceExists = await Service.findOne({ name });
    if (serviceExists) {
      res.status(400).json({ success: false, message: "Service name already exists." });
      return;
    }

    const service = await Service.create({
      name,
      price,
      duration,
      category,
      description: description || "",
      image,
      isActive: true,
    });

    res.status(201).json({ success: true, service });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateService = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const service = await Service.findByIdAndUpdate(id, req.body, { new: true });

    if (!service) {
      res.status(404).json({ success: false, message: "Service not found." });
      return;
    }

    res.status(200).json({ success: true, service });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteService = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const service = await Service.findByIdAndDelete(id);

    if (!service) {
      res.status(404).json({ success: false, message: "Service not found." });
      return;
    }

    res.status(200).json({ success: true, message: "Service deleted successfully." });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
