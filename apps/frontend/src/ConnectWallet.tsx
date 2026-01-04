import { useState } from 'react';
import { BrowserProvider } from 'ethers';
import type { NonceResponse } from '@chaingate/shared';

export function ConnectWallet() {
	const [address, setAddress] = useState<string>('');
	const [loading, setLoading] = useState(false);

	const handleLogin = async () => {
		if (!window.ethereum) {
			alert("Please install MetaMask!");
			return;
		}

		setLoading(true);

		try {
			// 1. Connect to MetaMask
			const provider = new BrowserProvider(window.ethereum);
			const signer = await provider.getSigner();
			const userAddress = await signer.getAddress();

			console.log("Wallet Connected:", userAddress);

			// 2. Get Nonce from Backend (Testing the Proxy & API)
			const res = await fetch('/api/auth/nonce');
			const data: NonceResponse = await res.json();

			console.log("Nonce received from Backend:", data.nonce);

			// 3. (Optional for now) Sign the message
			// We will implement the full SIWE verification in the next step,
			// but getting the nonce proves your backend connection works!

			setAddress(userAddress);
			alert(`Success! Backend sent nonce: ${data.nonce}`);

		} catch (error) {
			console.error("Login failed:", error);
			alert("Something went wrong. Check console.");
		} finally {
			setLoading(false);
		}
	};

	return (
		<div style={{ padding: '20px', border: '1px solid #333', borderRadius: '8px' }}>
			<h2>ChainGate Demo</h2>
			{address ? (
				<p>✅ Connected: <strong>{address}</strong></p>
			) : (
				<button onClick={handleLogin} disabled={loading}>
					{loading ? "Connecting..." : "Connect Wallet"}
				</button>
			)}
		</div>
	);
}
