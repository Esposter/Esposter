import type { VoiceRequest } from "#src/models/VoiceRequest";

// One request as the line the voice server reads: its JSON, closed by the newline that ends the line
export const encodeVoiceRequest = (request: VoiceRequest): string => `${JSON.stringify(request)}\n`;
