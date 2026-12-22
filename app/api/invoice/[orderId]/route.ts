import { NextRequest, NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
import { join, resolve, basename } from 'path'
import prisma from '@/lib/prisma'

interface RouteParams {
  params: Promise<{ orderId: string }>
}

// Allowlist of valid invoice filenames
const VALID_INVOICES = ['invoice-demo.pdf']

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { orderId } = await params

    // Validate orderId length to prevent DoS
    if (!orderId || orderId.length > 100) {
      return NextResponse.json(
        { error: 'Invalid order ID' },
        { status: 400 }
      )
    }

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

    // Security: Validate filename against allowlist to prevent path traversal
    if (!VALID_INVOICES.includes(order.invoiceFilename)) {
      return NextResponse.json(
        { error: 'Invalid invoice file' },
        { status: 403 }
      )
    }

    // Read PDF file from materials directory with path sanitization
    const materialsDir = resolve(process.cwd(), '..', 'materials')
    const safeFilename = basename(order.invoiceFilename)
    const pdfPath = join(materialsDir, safeFilename)

    // Double-check resolved path is within materials directory
    if (!pdfPath.startsWith(materialsDir)) {
      return NextResponse.json(
        { error: 'Invalid file path' },
        { status: 403 }
      )
    }

    const pdfBuffer = await readFile(pdfPath)

    // Return PDF with proper headers (sanitize filename in header)
    const safeHeaderFilename = safeFilename.replace(/[^a-zA-Z0-9.-]/g, '_')
    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${safeHeaderFilename}"`,
      },
    })
  } catch (error) {
    // Don't expose internal paths in production
    if (process.env.NODE_ENV === 'development') {
      console.error('Error downloading invoice:', error)
    }
    return NextResponse.json(
      { error: 'Failed to download invoice' },
      { status: 500 }
    )
  }
}
