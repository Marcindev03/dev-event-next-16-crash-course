import { Event } from "@/database/event.model"
import connectDB from "@/lib/mongodb"
import { NextResponse } from "next/server"
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary'

export const POST = async (request: Request) => {
    try {
        await connectDB()

        const formData = await request.formData()

        let event

        try {
            event = Object.fromEntries(formData.entries())
        } catch (error) {
            return NextResponse.json({ message: 'Invalid JSON data format' }, { status: 400 })
        }

        const file = formData.get('image') as File

        if (!file) {
            return NextResponse.json({ message: 'Image file is required' }, { status: 400 })
        }

        const arrayBuffer = await file.arrayBuffer()
        const buffer = Buffer.from(arrayBuffer)

        const uploadResult = await new Promise((resolve, reject) => {
            cloudinary.uploader.upload_stream({ resource_type: 'image', folder: 'devevent' }, (error, result) => {
                if (error) reject(error)
                resolve(result as UploadApiResponse)
            }).end(buffer)
        }) as UploadApiResponse

        event.image = uploadResult.secure_url

        const createdEvent = await Event.create(event)

        return NextResponse.json({ message: 'Event created successfully', event: createdEvent }, { status: 201 });
    } catch (e) {
        console.error(e);
        return NextResponse.json({ message: 'Event Creation Failed', error: e instanceof Error ? e.message : 'Unknown' }, { status: 500 })
    }
}

export const GET = async (request: Request) => {
    try {
        await connectDB()

        const events = await Event.find().sort({ createdAt: -1 })

        return NextResponse.json({ message: 'Events fetched successfully', events }, { status: 200 })
    } catch (error) {
        console.error(error)
        return NextResponse.json({ message: 'Event Fetching Failed', error: error instanceof Error ? error.message : 'Unknown' }, { status: 500 })
    }
}