import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { distanceCm, deviceId } = body;

        // Use connectOrCreate to bypass the Foreign Key trap!
        const newLog = await prisma.intrusionLog.create({
            data: {
                distanceCm: distanceCm,
                device: {
                    connectOrCreate: {
                        where: { id: deviceId || "node-1" },
                        create: {
                            id: deviceId || "node-1",
                            name: "Main Node",
                            ipAddress: "192.168.x.x"
                        }
                    }
                }
            },
        });

        console.log("✅ Intrusion Logged in DB:", newLog);
        return NextResponse.json({ success: true, log: newLog }, { status: 201 });

    } catch (error) {
        console.error("❌ Database Error:", error);
        return NextResponse.json({ error: "Failed to save log" }, { status: 500 });
    }
}


export async function GET() {
    try {
        const latestLog = await prisma.intrusionLog.findFirst({
            orderBy: { timestamp: 'desc' },
        });

        if (!latestLog) return NextResponse.json({ distance: null, alarm: false });

        const now = new Date();
        const logTime = new Date(latestLog.timestamp);
        const diffInSeconds = (now.getTime() - logTime.getTime()) / 1000;

        // Logic: If the log is older than 10 seconds, don't show the distance
        const isRecent = diffInSeconds < 10;

        return NextResponse.json({
            // Only return the number if it's recent, otherwise null
            distance: isRecent ? latestLog.distanceCm : null,
            alarm: isRecent,
        }, { status: 200 });

    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
    }
}