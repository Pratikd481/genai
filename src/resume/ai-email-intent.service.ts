import { Injectable, Logger } from "@nestjs/common";
import { OpenAIClientService } from "./openai-client.service";

interface EmailIntentClassificationResult {
    intent: string;
    confidence?: number;
}

@Injectable()
export class AiEmailIntentService {
    private logger = new Logger(AiEmailIntentService.name);

    constructor(private readonly openAIClient: OpenAIClientService) {
    }

    async classifyEmailIntent(emailText: string): Promise<EmailIntentClassificationResult> {
        const systemPrompt = `
        You are an intent classification engine for professional emails.
        Return ONLY valid JSON in the format:
        {"intent":"<INTENT_NAME>", "confidence":<0-1>}
        
        Confidence should be a decimal between 0 and 1 indicating how certain you are of the classification.
        No explanations.
        `;

        const userPrompt = `
        Classify the intent of the email into one of the following:
        - JOB_APPLICATION
        - INTERVIEW_SCHEDULING
        - SALARY_NEGOTIATION
        - GENERAL_QUERY
        - SPAM
        - UNKNOWN

        Examples:

        Email:
        "Hi, I am applying for the backend developer role. Please find my resume attached."
        Intent:
        {"intent":"JOB_APPLICATION", "confidence":0.95}

        Email:
        "Can we reschedule the interview to next Monday at 3 PM?"
        Intent:
        {"intent":"INTERVIEW_SCHEDULING", "confidence":0.98}

        Email:
        "I was hoping we could discuss a better compensation package."
        Intent:
        {"intent":"SALARY_NEGOTIATION", "confidence":0.92}

        Email:
        "Hello, I wanted to know more about your company culture."
        Intent:
        {"intent":"GENERAL_QUERY", "confidence":0.85}

        Email:
        "Congratulations! You have won a free iPhone. Click now."
        Intent:
        {"intent":"SPAM", "confidence":0.99}

        Now classify this email:

        Email:
        "${emailText}"

        Intent:
        `;

        /**
         * 
       

         */
        try {
            const response = await this.openAIClient.responses.create({
                model: "gpt-4o-mini",
                messages: [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: userPrompt }
                ],
                max_tokens: 100
            });

            const raw = response.choices?.[0]?.message?.content ?? "{}";
            this.logger.debug(`Raw OpenAI response: ${raw}`);

            const parsed = JSON.parse(raw);
            
            return {
                intent: parsed.intent || "UNKNOWN",
                confidence: parsed.confidence || undefined
            };
        } catch (error) {
            this.logger.error(`Error classifying email intent: ${error instanceof Error ? error.message : 'Unknown error'}`);
            return { intent: "UNKNOWN", confidence: 0 };
        }
    }
}