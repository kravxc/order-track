import { NextRequest, NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
import { join } from 'path'
import prisma from '@/lib/prisma'

interface RouteParams {
  params: Promise<{ orderId: string }>
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { orderId } = await params

    // Verify order exists
    const order = await prisma.order.findUnique({
      where: { number: orderId },
    })

    if (!order || !order.invoiceFilename) {
      return NextResponse.json(
        { error: 'Invoice not found' },
        { status: 404 }
      )
    }

    // Read PDF file from materials directory
    const pdfPath = join(process.cwd(), '..', 'materials', order.invoiceFilename)
    const pdfBuffer = await readFile(pdfPath)

    // Return PDF with proper headers
    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${order.invoiceFilename}"`,
      },
    })
  } catch (error) {
    console.error('Error downloading invoice:', error)
    return NextResponse.json(
      { error: 'Failed to download invoice' },
      { status: 500 }
    )
  }
}
