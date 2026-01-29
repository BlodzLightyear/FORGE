import daisyui from 'daisyui';

/** @type {import('tailwindcss').Config} */
export default {
	content: ['./src/**/*.{html,js,svelte,ts}'],
	theme: {
		extend: {
			colors: {
				// Gym-themed accent colors
				'gym-primary': '#ff6b35',
				'gym-secondary': '#004e89',
				'gym-accent': '#f77f00',
				'gym-success': '#06d6a0',
				'gym-warning': '#ffd23f',
				'gym-error': '#ef476f'
			},
			spacing: {
				'18': '4.5rem',
				'88': '22rem',
				'128': '32rem'
			},
			borderRadius: {
				'4xl': '2rem'
			},
			boxShadow: {
				'glow': '0 0 20px rgba(255, 107, 53, 0.4)',
				'glow-lg': '0 0 30px rgba(255, 107, 53, 0.6)',
				'card': '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.2)',
				'card-hover': '0 10px 15px -3px rgba(0, 0, 0, 0.4), 0 4px 6px -2px rgba(0, 0, 0, 0.3)'
			},
			animation: {
				'slide-up': 'slideUp 0.3s ease-out',
				'slide-down': 'slideDown 0.3s ease-out',
				'fade-in': 'fadeIn 0.2s ease-in',
				'scale-in': 'scaleIn 0.2s ease-out',
				'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
				'bounce-slow': 'bounce 2s infinite'
			},
			keyframes: {
				slideUp: {
					'0%': { transform: 'translateY(10px)', opacity: 0 },
					'100%': { transform: 'translateY(0)', opacity: 1 }
				},
				slideDown: {
					'0%': { transform: 'translateY(-10px)', opacity: 0 },
					'100%': { transform: 'translateY(0)', opacity: 1 }
				},
				fadeIn: {
					'0%': { opacity: 0 },
					'100%': { opacity: 1 }
				},
				scaleIn: {
					'0%': { transform: 'scale(0.95)', opacity: 0 },
					'100%': { transform: 'scale(1)', opacity: 1 }
				}
			},
			transitionDuration: {
				'400': '400ms'
			}
		}
	},
	plugins: [daisyui],
	daisyui: {
		themes: [
			{
				dark: {
					'primary': '#ff6b35',
					'secondary': '#004e89',
					'accent': '#f77f00',
					'neutral': '#1f2937',
					'base-100': '#0f1419',
					'base-200': '#1a1f2e',
					'base-300': '#2d3748',
					'info': '#3abff8',
					'success': '#06d6a0',
					'warning': '#ffd23f',
					'error': '#ef476f'
				}
			}
		],
		darkTheme: 'dark',
		base: true,
		styled: true,
		utils: true,
		prefix: '',
		logs: false,
		themeRoot: ':root'
	}
};
