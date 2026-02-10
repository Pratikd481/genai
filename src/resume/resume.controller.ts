import { Controller, Post, UseInterceptors, UploadedFile, BadRequestException, Get, Param, Query } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { PdfUploadService } from "./pdf-upload.service";
import { PdfTextExtractionService } from "./pdf-text-extraction.service";
import { AiResumeParserService } from "./ai-resume-parser.servie";

@Controller('resume')
export class ResumeController {
    constructor(
        private readonly pdfUploadService: PdfUploadService,
        private readonly pdfTextExtractionService: PdfTextExtractionService,
        private readonly aiResumeParserService: AiResumeParserService,
    ) { }

    @Post('upload')
    @UseInterceptors(FileInterceptor('file'))
    async uploadResume(
        @UploadedFile() file: Express.Multer.File,
        @Query('userId') userId?: string,
    ) {
        if (!file) {
            throw new BadRequestException('No file provided');
        }
        console.log(`Received file upload request: ${file.originalname} from user: ${userId ?? 'unknown'}`);

        // Upload the PDF file to storage
        const uploadResult = await this.pdfUploadService.uploadPdf(file, userId);

        // Extract text from the uploaded PDF using the extraction service
        const extractedData = await this.pdfTextExtractionService.extractTextFromBuffer(file.buffer);

        //use dynamo db store data with unique email id as the primary key and store the resume data in the database
        const parsedResumeData = await this.aiResumeParserService.parseResume(extractedData.text);

        //after storing the data in db call llm to identify the skills and experience of the candidate and store it in the database as well

        return {
            message: 'Resume uploaded and parsed successfully',
            uploadedFile: uploadResult,
            extractedData: {
                text: extractedData.text,
                pageCount: extractedData.pageCount,
                metadata: extractedData.metadata,
            },
            parsedResumeData,
        };
    }

    @Get('files/:userId')
    async listUserFiles(@Param('userId') userId: string) {
        const files = this.pdfUploadService.listFiles(userId);
        return {
            userId,
            files,
            count: files.length,
        };
    }

}