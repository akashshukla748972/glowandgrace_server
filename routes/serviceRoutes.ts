import { Router } from "express";
import {
  getServices,
  createService,
  updateService,
  deleteService,
} from "../controllers/serviceController";
import { protect, restrictTo } from "../middleware/auth";

const router = Router();

// Retrieve services (Public or Admin filtered)
router.get("/", getServices);

// Admin-only operations
router.post("/", protect, restrictTo("admin", "superadmin"), createService);
router.put("/:id", protect, restrictTo("admin", "superadmin"), updateService);
router.delete("/:id", protect, restrictTo("admin", "superadmin"), deleteService);

export default router;
