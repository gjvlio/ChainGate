import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path' // Standard Node.js path module

// https://vitejs.dev/config/
export default defineConfig({
	plugins: [react()],
	resolve: {
		alias: {
			// 🟢 CRITICAL: Point directly to the source file
			'@chaingate/shared': path.resolve(__dirname, '../../packages/shared/src/index.ts')
		}
	},
	server: {
		proxy: {
			'/api': 'http://localhost:3000',
		}
	},
	// Keep this to prevent caching issues
	optimizeDeps: {
		exclude: ['@chaingate/shared']
	}
})
