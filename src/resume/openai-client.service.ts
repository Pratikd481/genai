import { Injectable, Logger } from "@nestjs/common";
import OpenAI from "openai";


@Injectable()
export class OpenAIClientService {
    private openai: OpenAI | null = null;
    private logger = new Logger(OpenAIClientService.name);

    constructor() {
        const apiKey = process.env.OPENAI_SECRET_KEY;
        if (!apiKey) {
            this.logger.warn(
                "OpenAI API Key not found. Please set OPENAI_API_KEY or OPENAI_SECRET_KEY environment variable."
            );
        } else {
            this.openai = new OpenAI({ apiKey });
            this.logger.log("OpenAI client initialized successfully");
        }
    }

    get responses() {
        if (!this.openai) {
            throw new Error(
                "OpenAI client not initialized. Please set OPENAI_API_KEY environment variable."
            );
        }
        return this.openai.chat.completions;
    }

    getClient(): OpenAI {
        if (!this.openai) {
            throw new Error(
                "OpenAI client not initialized. Please set OPENAI_API_KEY environment variable."
            );
        }
        return this.openai;
    }
}