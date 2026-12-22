import { NextRequest, NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
import { join, resolve, basename } from 'path'
import prisma from '@/lib/prisma'

interface RouteParams {
  params: Promise<{ orderId: string }>
}

const VALID_INVOICES = ['invoice-demo.pdf']

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { orderId } = await params

    if (!orderId || orderId.length > 100) {
      return NextResponse.json(
        { error: 'Invalid order ID' },
        { status: 400 }
      )
    }

    const order = await prisma.order.findUnique({
      where: { number: orderId },
    })

    if (!order || !order.invoiceFilename) {
      return NextResponse.json(
        { error: 'Invoice not found' },
        { status: 404 }
      )
    }

    if (!VALID_INVOICES.includes(order.invoiceFilename)) {
      return NextResponse.json(
        { error: 'Invalid invoice file' },
        { status: 403 }
      )
    }

    const materialsDir = resolve(process.cwd(), '..', 'materials')
    const safeFilename = basename(order.invoiceFilename)
    const pdfPath = join(materialsDir, safeFilename)

    if (!pdfPath.startsWith(materialsDir)) {
      return NextResponse.json(
        { error: 'Invalid file path' },
        { status: 403 }
      )
    }

    const pdfBuffer = await readFile(pdfPath)

    const safeHeaderFilename = safeFilename.replace(/[^a-zA-Z0-9.-]/g, '_')
    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${safeHeaderFilename}"`,
      },
    })
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('Error downloading invoice:', error)
    }
    return NextResponse.json(
      { error: 'Failed to download invoice' },
      { status: 500 }
    )
  }
}
