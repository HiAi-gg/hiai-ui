/**
 * Shared floating window types for FeedbackWindow and AiAssistantWindow.
 */
export type WindowPresentationMode = 'popover' | 'modal' | 'fullscreen';

export interface FeedbackCategory {
	id: string;
	label: string;
}

export interface FeedbackPayload {
	name: string;
	email: string;
	category: string;
	rating: number | null;
	message: string;
}

export interface AiCitation {
	label: string;
	href?: string;
}

export interface AiMessage {
	id: string;
	role: 'assistant' | 'user';
	content: string;
	time: string;
	thinking?: string;
	citations?: ReadonlyArray<AiCitation>;
	suggestions?: ReadonlyArray<string>;
	feedback?: 'up' | 'down' | null;
	status?: 'streaming' | 'done' | 'error';
}

export type AiAssistantReply =
	| string
	| {
			content: string;
			thinking?: string;
			citations?: ReadonlyArray<AiCitation>;
			suggestions?: ReadonlyArray<string>;
	  };
