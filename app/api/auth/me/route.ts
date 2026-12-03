
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";



export async function GET() {
  try {
    const session = await getCurrentUser();

    if (!session) {
      return NextResponse.json(
        { user: null },
        { status: 401 }
      );
    }

    await connectDB();

    const user = await User.findById(session.userId).select("name email createdAt");

    if (!user) {
      return NextResponse.json(
        { user: null },
        { status: 401 }
      );
    }

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Current user error:", error);

    return NextResponse.json(
      { error: "Unable to check login status." },
      { status: 500 }
    );
  }
}
