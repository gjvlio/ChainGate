// packages/shared/src/api.types.ts

// 1. Response from GET /api/auth/nonce
export interface NonceResponse {
	nonce: string;
	expiresIn?: number; // Optional, in seconds
}

// 2. Payload for POST /api/auth/verify
export interface VerifyRequest {
	message: string;   // The SIWE message
	signature: string; // The cryptographic signature
	address: string;   // The user's wallet address
}

// 3. Response on Successful Login
export interface VerifySuccessResponse {
	token: string;     // JWT Session Token
	user: {
		address: string;
		role: string;    // 'user' | 'admin'
	};
}

// 4. Standard Error Format
export interface ErrorResponse {
	error: string;
	code?: string;
}
