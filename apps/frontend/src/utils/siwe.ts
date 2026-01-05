// SIWE (Sign-In with Ethereum) utilities
import { BrowserProvider } from "ethers"
import { SiweMessage } from "siwe"   // ✅ add this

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

  // ✅ Use official SIWE format compatible with backend
  createSIWEMessage: (address: string, nonce: string, chainId = 1): string => {
    const domain = window.location.host
    const origin = window.location.origin

    const siwe = new SiweMessage({
      domain,
      address,
      statement: "Sign in with Ethereum to ChainGate.",
      uri: origin,
      version: "1",
      chainId,
      nonce,
    })

    return siwe.prepareMessage()
  },
}