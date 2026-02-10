import { Injectable, BadRequestException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class PdfUploadService {
    private readonly uploadDir = 'uploads';
    private readonly allowedMimeTypes = ['application/pdf'];
    private readonly maxFileSize = 10 * 1024 * 1024; // 10MB

    constructor() {
        this.ensureUploadDirExists();
    }

    /**
     * Ensure the upload directory exists
     */
    private ensureUploadDirExists(): void {
        if (!fs.existsSync(this.uploadDir)) {
            fs.mkdirSync(this.uploadDir, { recursive: true });
        }
    }

    /**
     * Upload a PDF file
     * @param file - Express file object from multer
     * @param userId - User ID or email to organize uploads
     * @returns Object with file info and path
     */
    async uploadPdf(file: Express.Multer.File, userId?: string): Promise<{
        filename: string;
        originalName: string;
        path: string;
        size: number;
        mimeType: string;
        uploadedAt: Date;
    }> {
        // Validate file exists
        if (!file) {
            throw new BadRequestException('No file provided');
        }

        // Validate file type
        if (!this.allowedMimeTypes.includes(file.mimetype)) {
            throw new BadRequestException(
                `Invalid file type. Only PDF files are allowed. Received: ${file.mimetype}`,
            );
        }

        // Validate file size
        if (file.size > this.maxFileSize) {
            throw new BadRequestException(
                `File size exceeds maximum allowed size of ${this.maxFileSize / (1024 * 1024)}MB`,
            );
        }

        try {
            // Create user-specific directory if provided
            const userDir = userId
                ? path.join(this.uploadDir, userId)
                : this.uploadDir;

            if (!fs.existsSync(userDir)) {
                fs.mkdirSync(userDir, { recursive: true });
            }

            // Generate unique filename with timestamp
            const timestamp = Date.now();
            const filename = `${timestamp}-${file.originalname}`;
            const filePath = path.join(userDir, filename);

            // Save file to disk
            fs.writeFileSync(filePath, file.buffer);

            return {
                filename,
                originalName: file.originalname,
                path: filePath,
                size: file.size,
                mimeType: file.mimetype,
                uploadedAt: new Date(),
            };
        } catch (error) {
            throw new BadRequestException(
                `Failed to upload file: ${error.message}`,
            );
        }
    }

    /**
     * Get uploaded file by filename
     * @param filename - Name of the file to retrieve
     * @param userId - User ID to locate the file
     * @returns Buffer of the file
     */
    getFile(filename: string, userId?: string): Buffer {
        const userDir = userId
            ? path.join(this.uploadDir, userId)
            : this.uploadDir;
        const filePath = path.join(userDir, filename);

        if (!fs.existsSync(filePath)) {
            throw new BadRequestException('File not found');
        }

        return fs.readFileSync(filePath);
    }

    /**
     * Delete an uploaded file
     * @param filename - Name of the file to delete
     * @param userId - User ID to locate the file
     */
    deleteFile(filename: string, userId?: string): void {
        const userDir = userId
            ? path.join(this.uploadDir, userId)
            : this.uploadDir;
        const filePath = path.join(userDir, filename);

        if (!fs.existsSync(filePath)) {
            throw new BadRequestException('File not found');
        }

        try {
            fs.unlinkSync(filePath);
        } catch (error) {
            throw new BadRequestException(
                `Failed to delete file: ${error.message}`,
            );
        }
    }

    /**
     * List all uploaded files for a user
     * @param userId - User ID to list files for
     * @returns Array of filenames
     */
    listFiles(userId?: string): string[] {
        const userDir = userId
            ? path.join(this.uploadDir, userId)
            : this.uploadDir;

        if (!fs.existsSync(userDir)) {
            return [];
        }

        return fs.readdirSync(userDir);
    }
}
