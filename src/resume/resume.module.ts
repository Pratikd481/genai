import { Module } from "@nestjs/common";
import { ResumeController } from "./resume.controller";
import { EmailController } from "./email.controller";
import { PdfUploadService } from "./pdf-upload.service";
import { PdfTextExtractionService } from "./pdf-text-extraction.service";
import { AiResumeParserService } from "./ai-resume-parser.servie";
import { OpenAIClientService } from "./openai-client.service";
import { AiEmailIntentService } from "./ai-email-intent.service";

@Module({
    controllers: [ResumeController, EmailController],
    providers: [PdfUploadService, PdfTextExtractionService, AiResumeParserService, OpenAIClientService, AiEmailIntentService],
})
export class ResumeModule {

}