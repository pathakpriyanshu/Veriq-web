// Site-wide settings.

// Contact and newsletter forms are delivered by Web3Forms (https://web3forms.com).
// The key lives in .env (not committed to git) as VITE_WEB3FORMS_ACCESS_KEY.
// On Vercel, add the same variable under Project Settings -> Environment Variables.
// Note: Vite bakes VITE_ variables into the built JavaScript, so the key is still
// visible in the browser. That is expected for Web3Forms; .env only keeps it out of the repo.
export const WEB3FORMS_ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || '';
