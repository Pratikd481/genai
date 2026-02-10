import { Injectable, BadRequestException } from '@nestjs/common';
import * as fs from 'fs';
import { PDFParse } from 'pdf-parse';


export interface ExtractedTextResult {
    text: string;
    pageCount: number;
    metadata?: Record<string, any>;
}

@Injectable()
export class PdfTextExtractionService {
    /**
     * Extract text from a PDF file
     * @param filePath - Path to the PDF file
     * @returns Extracted text and metadata
     */
    async extractTextFromFile(filePath: string): Promise<ExtractedTextResult> {
        try {
            if (!fs.existsSync(filePath)) {
                throw new BadRequestException(`File not found: ${filePath}`);
            }

            const buffer = fs.readFileSync(filePath);
            return this.extractTextFromBuffer(buffer);
        } catch (error) {
            throw new BadRequestException(
                `Failed to extract text from PDF: ${error.message}`,
            );
        }
    }

    /**
     * Extract text from a PDF buffer
     * @param buffer - PDF file buffer
     * @returns Extracted text and metadata
     */
    async extractTextFromBuffer(buffer: Buffer): Promise<ExtractedTextResult> {
        try {
            const pdfParser = new PDFParse({ data: buffer });
            const textResult = await pdfParser.getText();
            const infoResult = await pdfParser.getInfo();

            const metadata = {
                title: infoResult.info?.Title,
                author: infoResult.info?.Author,
                subject: infoResult.info?.Subject,
                creator: infoResult.info?.Creator,
                producer: infoResult.info?.Producer,
                creationDate: infoResult.info?.CreationDate,
                modificationDate: infoResult.info?.ModDate,
            };

            await pdfParser.destroy();

            return {
                text: textResult.text || '',
                pageCount: textResult.total || 0,
                metadata,
            };
        } catch (error) {
            throw new BadRequestException(
                `Failed to parse PDF: ${error.message}`,
            );
        }
    }

    /**
     * Extract text and parse resume data into structured object
     * @param buffer - PDF file buffer
     * @returns Structured resume data
     */
    async parseResume(buffer: Buffer): Promise<{
        rawText: string;
        pageCount: number;
        metadata?: Record<string, any>;
    }> {
        const extractedResult = await this.extractTextFromBuffer(buffer);

        return {
            rawText: extractedResult.text,
            pageCount: extractedResult.pageCount,
            metadata: extractedResult.metadata,
        };
    }

}
