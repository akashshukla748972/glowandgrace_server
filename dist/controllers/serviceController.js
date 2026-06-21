"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteService = exports.updateService = exports.createService = exports.getServices = void 0;
const Service_1 = require("../models/Service");
const getServices = async (req, res) => {
    try {
        const query = req.user && ["admin", "superadmin"].includes(req.user.role)
            ? {}
            : { isActive: true };
        const services = await Service_1.Service.find(query);
        res.status(200).json({ success: true, services });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getServices = getServices;
const createService = async (req, res) => {
    try {
        const { name, price, duration, category, description, image } = req.body;
        const serviceExists = await Service_1.Service.findOne({ name });
        if (serviceExists) {
            res.status(400).json({ success: false, message: "Service name already exists." });
            return;
        }
        const service = await Service_1.Service.create({
            name,
            price,
            duration,
            category,
            description: description || "",
            image,
            isActive: true,
        });
        res.status(201).json({ success: true, service });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.createService = createService;
const updateService = async (req, res) => {
    try {
        const { id } = req.params;
        const service = await Service_1.Service.findByIdAndUpdate(id, req.body, { new: true });
        if (!service) {
            res.status(404).json({ success: false, message: "Service not found." });
            return;
        }
        res.status(200).json({ success: true, service });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.updateService = updateService;
const deleteService = async (req, res) => {
    try {
        const { id } = req.params;
        const service = await Service_1.Service.findByIdAndDelete(id);
        if (!service) {
            res.status(404).json({ success: false, message: "Service not found." });
            return;
        }
        res.status(200).json({ success: true, message: "Service deleted successfully." });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.deleteService = deleteService;
