
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import Maintenance from "@/models/Maintenance";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const records = await Maintenance.find({
      userId: user.userId,
    }).sort({ dueDate: 1 });

    return NextResponse.json({ records });
  } catch (error) {
    console.error("Maintenance GET error:", error);
    return NextResponse.json(
      { message: "Failed to load maintenance records" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!mongoose.Types.ObjectId.isValid(user.userId)) {
      return NextResponse.json({ message: "Invalid user" }, { status: 401 });
    }

    const body = await request.json();

    const { vehicle, type, title, lastDate, dueDate, notes } = body;

    if (
      typeof vehicle !== "string" ||
      !vehicle.trim() ||
      typeof title !== "string" ||
      !title.trim() ||
      !["service", "revenue_license", "insurance", "emission_test"].includes(type) ||
      !dueDate ||
      Number.isNaN(Date.parse(dueDate)) ||
      (lastDate && Number.isNaN(Date.parse(lastDate)))
    ) {
      return NextResponse.json(
        { message: "Invalid maintenance details" },
        { status: 400 }
      );
    }

    if (notes !== undefined && typeof notes !== "string") {
      return NextResponse.json({ message: "Invalid notes" }, { status: 400 });
    }

    await connectDB();

    const record = await Maintenance.create({
      userId: new mongoose.Types.ObjectId(user.userId),
      vehicle: vehicle.trim(),
      type,
      title: title.trim(),
      lastDate: lastDate ? new Date(lastDate) : undefined,
      dueDate: new Date(dueDate),
      notes: notes?.trim() || "",
    });

    return NextResponse.json({ record }, { status: 201 });
  } catch (error) {
    console.error("Maintenance POST error:", error);
    return NextResponse.json(
      { message: "Failed to save maintenance record" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { id, vehicle, type, title, lastDate, dueDate, notes } = body;

    if (
      typeof id !== "string" ||
      !mongoose.Types.ObjectId.isValid(id) ||
      typeof vehicle !== "string" ||
      !vehicle.trim() ||
      typeof title !== "string" ||
      !title.trim() ||
      !["service", "revenue_license", "insurance", "emission_test"].includes(type) ||
      !dueDate ||
      Number.isNaN(Date.parse(dueDate)) ||
      (lastDate && Number.isNaN(Date.parse(lastDate))) ||
      (notes !== undefined && typeof notes !== "string")
    ) {
      return NextResponse.json(
        { message: "Invalid maintenance details" },
        { status: 400 }
      );
    }

    await connectDB();

    const record = await Maintenance.findOneAndUpdate(
      { _id: id, userId: user.userId },
      {
        vehicle: vehicle.trim(),
        type,
        title: title.trim(),
        lastDate: lastDate ? new Date(lastDate) : undefined,
        dueDate: new Date(dueDate),
        notes: notes?.trim() || "",
      },
      { new: true, runValidators: true }
    );

    if (!record) {
      return NextResponse.json({ message: "Record not found" }, { status: 404 });
    }

    return NextResponse.json({ record });
  } catch (error) {
    console.error("Maintenance PATCH error:", error);
    return NextResponse.json(
      { message: "Failed to update maintenance record" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await request.json();

    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid record ID" }, { status: 400 });
    }

    await connectDB();

    const record = await Maintenance.findOneAndDelete({
      _id: id,
      userId: user.userId,
    });

    if (!record) {
      return NextResponse.json({ message: "Record not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Record deleted successfully" });
  } catch (error) {
    console.error("Maintenance DELETE error:", error);
    return NextResponse.json(
      { message: "Failed to delete maintenance record" },
      { status: 500 }
    );
  }
}
