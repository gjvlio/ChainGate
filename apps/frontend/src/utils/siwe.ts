// SIWE (Sign-In with Ethereum) utilities
import { BrowserProvider } from "ethers"

export const siweUtils = {
  connectWallet: async (): Promise<string> => {
    if (!window.ethereum) {
      throw new Error("Please install MetaMask or another Web3 wallet")
    }

    const provider = new BrowserProvider(window.ethereum)
    const signer = await provider.getSigner()
    return await signer.getAddress()
  },

  signMessage: async (message: string): Promise<string> => {
    if (!window.ethereum) {
      throw new Error("Wallet not available")
    }

    const provider = new BrowserProvider(window.ethereum)
    const signer = await provider.getSigner()
    return await signer.signMessage(message)
  },

  // Helper to create SIWE message (would be created by backend typically)
  createSIWEMessage: (address: string, nonce: string, chainId = 1): string => {
    return `Sign in with Ethereum\n\nWallet address:\n${address}\n\nNonce:\n${nonce}\n\nChain ID:\n${chainId}`
  },
}
