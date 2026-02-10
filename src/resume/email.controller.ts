import { Controller, Post, Body, BadRequestException } from "@nestjs/common";
import { AiEmailIntentService } from "./ai-email-intent.service";

interface ClassifyEmailIntentDto {
    emailContent: string;
    subject?: string;
    sender?: string;
}

interface EmailIntentResponse {
    success: boolean;
    emailContent: string;
    subject?: string;
    sender?: string;
    intent: string;
    confidence?: number;
}

@Controller('email')
export class EmailController {
    constructor(
        private readonly aiEmailIntentService: AiEmailIntentService,
    ) { }

    @Post('classify-intent')
    async classifyEmailIntent(
        @Body() payload: ClassifyEmailIntentDto,
    ): Promise<EmailIntentResponse> {
        if (!payload.emailContent || payload.emailContent.trim().length === 0) {
            throw new BadRequestException('Email content is required');
        }

        try {
            const result = await this.aiEmailIntentService.classifyEmailIntent(
                payload.emailContent,
            );

            return {
                success: true,
                emailContent: payload.emailContent,
                subject: payload.subject,
                sender: payload.sender,
                intent: result.intent,
            };
        } catch (error) {
            throw new BadRequestException(
                `Failed to classify email intent: ${error instanceof Error ? error.message : 'Unknown error'}`,
            );
        }
    }
}
