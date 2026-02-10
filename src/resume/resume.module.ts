import { Module } from "@nestjs/common";
import { ResumeController } from "./resume.controller";
import { PdfUploadService } from "./pdf-upload.service";
import { PdfTextExtractionService } from "./pdf-text-extraction.service";
import { AiResumeParserService } from "./ai-resume-parser.servie";
import { OpenAIClientService } from "./openai-client.service";

@Module({
    controllers: [ResumeController],
    providers: [PdfUploadService, PdfTextExtractionService, AiResumeParserService, OpenAIClientService],
})
export class ResumeModule {

}